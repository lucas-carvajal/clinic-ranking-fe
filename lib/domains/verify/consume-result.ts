import { ApiError } from "@/lib/api/errors";

export type ConsumeVerificationResult =
  | { kind: "success" }
  | { kind: "dead_link" }
  | { kind: "failed"; message: string };

const FAILED_FALLBACK = "Die Bestätigung hat nicht geklappt. Versuch es später noch einmal.";
const DEAD_LINK_CODES = new Set(["invalid", "expired", "wrong_status"]);

function isAlreadyUsed(value: string): boolean {
  return value === "already_used";
}

function isDeadLinkCode(value: string): boolean {
  return DEAD_LINK_CODES.has(value);
}

export function consumeVerificationResultFromError(error: unknown): ConsumeVerificationResult {
  if (error instanceof ApiError) {
    const { code, message } = error.normalized;
    if (isAlreadyUsed(code) || isAlreadyUsed(message)) {
      return { kind: "success" };
    }
    if (isDeadLinkCode(code) || isDeadLinkCode(message)) {
      return { kind: "dead_link" };
    }
    return { kind: "failed", message: message || FAILED_FALLBACK };
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return { kind: "failed", message: error.message };
  }

  return { kind: "failed", message: FAILED_FALLBACK };
}
