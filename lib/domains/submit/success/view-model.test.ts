import { describe, expect, it } from "vitest";

import { MISSING_EMAIL_UNLOCK_MS } from "./constants";
import type { SuccessSession } from "./session";
import { deriveSuccessView, formatUnlockCountdown, remainingUnlockSeconds } from "./view-model";

const session: SuccessSession = {
  id: "550e8400-e29b-41d4-a716-446655440099",
  email: "doctor@example.com",
  verificationEmail: "failed",
  step: "sent",
  timerStartedAt: 1_000,
};

describe("deriveSuccessView", () => {
  it("is anonymous without a session", () => {
    expect(deriveSuccessView(null, 0)).toEqual({ kind: "anonymous" });
  });

  it("keeps the sent step even when verificationEmail is not sent", () => {
    expect(deriveSuccessView(session, session.timerStartedAt)).toEqual({
      kind: "sent",
      remainingSec: 30,
    });
  });

  it("unlocks after 30 seconds without restarting the clock", () => {
    expect(
      deriveSuccessView(session, session.timerStartedAt + MISSING_EMAIL_UNLOCK_MS),
    ).toEqual({ kind: "sent", remainingSec: 0 });
  });

  it("returns later steps from the stored step", () => {
    expect(deriveSuccessView({ ...session, step: "check-address" }, 0)).toEqual({
      kind: "check-address",
      email: "doctor@example.com",
    });
    expect(deriveSuccessView({ ...session, step: "wrong-address" }, 0)).toEqual({
      kind: "wrong-address",
      email: "doctor@example.com",
    });
    expect(deriveSuccessView({ ...session, step: "support-notified" }, 0)).toEqual({
      kind: "support-notified",
    });
  });
});

describe("remainingUnlockSeconds", () => {
  it("ceils partial seconds and never goes below zero", () => {
    expect(remainingUnlockSeconds(0, 500)).toBe(30);
    expect(remainingUnlockSeconds(0, 29_001)).toBe(1);
    expect(remainingUnlockSeconds(0, 40_000)).toBe(0);
  });
});

describe("formatUnlockCountdown", () => {
  it("uses singular for one second", () => {
    expect(formatUnlockCountdown(1)).toBe("Verfügbar in 1 Sekunde");
    expect(formatUnlockCountdown(24)).toBe("Verfügbar in 24 Sekunden");
  });
});
