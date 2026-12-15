import type { ReviewRequestSummary } from "@/lib/contracts/admin.schema";

export type AdminReviewRequestRow = ReviewRequestSummary & {
  hasOpenMissingEmailIssue: boolean;
};
