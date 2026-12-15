import { post } from "@/lib/api/client";

export function reportMissingVerificationEmail(reviewRequestId: string): Promise<unknown> {
  return post(`/review-requests/${reviewRequestId}/verification-email-issues`);
}
