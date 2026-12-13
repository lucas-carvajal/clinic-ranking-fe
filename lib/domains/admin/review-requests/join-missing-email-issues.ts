import type { ReviewRequestSummary, VerificationEmailIssue } from "@/lib/contracts/admin.schema";

import type { AdminReviewRequestRow } from "./table/row";

export function openIssueIdsByReviewRequest(
  issues: VerificationEmailIssue[],
): ReadonlySet<string> {
  const ids = new Set<string>();
  for (const issue of issues) {
    if (issue.resolvedAt !== null) continue;
    if (issue.reviewRequestId) ids.add(issue.reviewRequestId);
  }
  return ids;
}

export function joinMissingEmailIssues(
  rows: ReviewRequestSummary[],
  openIssueReviewIds: ReadonlySet<string>,
): AdminReviewRequestRow[] {
  return rows.map((row) => ({
    ...row,
    hasOpenMissingEmailIssue: openIssueReviewIds.has(row.id),
  }));
}
