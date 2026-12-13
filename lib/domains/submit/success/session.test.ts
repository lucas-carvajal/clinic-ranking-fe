import { afterEach, describe, expect, it } from "vitest";

import { SUCCESS_SESSION_KEY } from "./constants";
import { loadSuccessSession, patchSuccessSession, saveSuccessSession } from "./session";

const valid = {
  id: "550e8400-e29b-41d4-a716-446655440099",
  email: "doctor@example.com",
  verificationEmail: "sent" as const,
  submittedAt: "2026-12-13T11:00:00.000Z",
  step: "sent" as const,
  timerStartedAt: 1_700_000_000_000,
};

afterEach(() => {
  sessionStorage.clear();
});

describe("success session storage", () => {
  it("round-trips a valid session", () => {
    saveSuccessSession(valid);
    expect(loadSuccessSession()).toEqual(valid);
  });

  it("returns null for missing or corrupt data", () => {
    expect(loadSuccessSession()).toBeNull();
    sessionStorage.setItem(SUCCESS_SESSION_KEY, "{");
    expect(loadSuccessSession()).toBeNull();
    sessionStorage.setItem(SUCCESS_SESSION_KEY, JSON.stringify({ id: "not-a-uuid" }));
    expect(loadSuccessSession()).toBeNull();
  });

  it("patches the stored step", () => {
    saveSuccessSession(valid);
    expect(patchSuccessSession({ step: "support-notified" })?.step).toBe("support-notified");
    expect(loadSuccessSession()?.step).toBe("support-notified");
  });
});
