import { MISSING_EMAIL_UNLOCK_MS } from "./constants";
import type { SuccessSession } from "./session";

export type SuccessView =
  | { kind: "anonymous" }
  | { kind: "sent"; remainingSec: number }
  | { kind: "check-address"; email: string }
  | { kind: "wrong-address"; email: string }
  | { kind: "support-notified" };

export function remainingUnlockSeconds(timerStartedAt: number, now: number): number {
  return Math.max(0, Math.ceil((timerStartedAt + MISSING_EMAIL_UNLOCK_MS - now) / 1000));
}

export function deriveSuccessView(session: SuccessSession | null, now: number): SuccessView {
  if (!session) return { kind: "anonymous" };

  switch (session.step) {
    case "sent":
      return {
        kind: "sent",
        remainingSec: remainingUnlockSeconds(session.timerStartedAt, now),
      };
    case "check-address":
      return { kind: "check-address", email: session.email };
    case "wrong-address":
      return { kind: "wrong-address", email: session.email };
    case "support-notified":
      return { kind: "support-notified" };
    default: {
      const _exhaustive: never = session.step;
      return _exhaustive;
    }
  }
}

export function formatUnlockCountdown(remainingSec: number): string {
  if (remainingSec === 1) return "Verfügbar in 1 Sekunde";
  return `Verfügbar in ${remainingSec} Sekunden`;
}
