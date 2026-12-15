import { z } from "zod";

import { verificationEmailStatusSchema } from "@/lib/contracts/reviews.schema";

import { SUCCESS_SESSION_KEY } from "./constants";

export const successStepSchema = z.enum([
  "sent",
  "check-address",
  "wrong-address",
  "support-notified",
]);

export const successSessionSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  verificationEmail: verificationEmailStatusSchema.optional(),
  submittedAt: z.string().optional(),
  step: successStepSchema,
  timerStartedAt: z.number().int().nonnegative(),
});

export type SuccessStep = z.infer<typeof successStepSchema>;
export type SuccessSession = z.infer<typeof successSessionSchema>;

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedSession: SuccessSession | null = null;

function emit(): void {
  cachedRaw = undefined;
  for (const listener of listeners) listener();
}

export function subscribeSuccessSession(onStoreChange: () => void): () => void {
  listeners.add(onStoreChange);
  return () => {
    listeners.delete(onStoreChange);
  };
}

export function loadSuccessSession(): SuccessSession | null {
  try {
    const raw = sessionStorage.getItem(SUCCESS_SESSION_KEY);
    if (!raw) return null;
    const parsed = successSessionSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function getSuccessSessionSnapshot(): SuccessSession | null {
  try {
    const raw = sessionStorage.getItem(SUCCESS_SESSION_KEY);
    if (raw === cachedRaw) return cachedSession;
    cachedRaw = raw;
    if (!raw) {
      cachedSession = null;
      return null;
    }
    const parsed = successSessionSchema.safeParse(JSON.parse(raw));
    cachedSession = parsed.success ? parsed.data : null;
    return cachedSession;
  } catch {
    cachedRaw = null;
    cachedSession = null;
    return null;
  }
}

export function getSuccessSessionServerSnapshot(): SuccessSession | null {
  return null;
}

export function saveSuccessSession(session: SuccessSession): void {
  try {
    sessionStorage.setItem(SUCCESS_SESSION_KEY, JSON.stringify(session));
    emit();
  } catch {
    return;
  }
}

export function patchSuccessSession(patch: Partial<SuccessSession>): SuccessSession | null {
  const current = loadSuccessSession();
  if (!current) return null;
  const next = { ...current, ...patch };
  const parsed = successSessionSchema.safeParse(next);
  if (!parsed.success) return current;
  saveSuccessSession(parsed.data);
  return parsed.data;
}
