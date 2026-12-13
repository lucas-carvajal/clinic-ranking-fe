import { Suspense } from "react";

import { AdminReviewRequestsTable } from "@/components/domains/admin/review-requests/admin-review-requests-table";
import { CenteredSpinner } from "@/components/ui/spinner";
import {
  reviewRequestsResponseSchema,
  verificationEmailIssueListResponseSchema,
  type ReviewRequestsResponse,
  type VerificationEmailIssueListResponse,
} from "@/lib/contracts/admin.schema";
import { serverGet } from "@/lib/api/server";
import {
  joinMissingEmailIssues,
  openIssueIdsByReviewRequest,
} from "@/lib/domains/admin/review-requests/join-missing-email-issues";
import { parseAdminReviewRequestsSearchParams } from "@/lib/domains/admin/review-requests/review-requests-url";

type AdminReviewRequestsPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

async function AdminReviewRequestsContent({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const urlParams = parseAdminReviewRequestsSearchParams(searchParams);
  const query = new URLSearchParams({
    status: "open",
    page: String(urlParams.page),
    page_size: String(urlParams.pageSize),
  });

  const [data, issues]: [ReviewRequestsResponse, VerificationEmailIssueListResponse] =
    await Promise.all([
      serverGet(`/admin/review-requests?${query.toString()}`, {
        responseSchema: reviewRequestsResponseSchema,
      }),
      serverGet("/admin/verification-email-issues", {
        responseSchema: verificationEmailIssueListResponseSchema,
      }),
    ]);

  const openIssueReviewIds = openIssueIdsByReviewRequest(issues.data);
  const joined = joinMissingEmailIssues(data.data, openIssueReviewIds);
  const rows = urlParams.missingEmail
    ? joined.filter((row) => row.hasOpenMissingEmailIssue)
    : joined;

  return (
    <AdminReviewRequestsTable
      rows={rows}
      pagination={data.pagination}
      urlParams={urlParams}
      missingEmailIssueCount={openIssueReviewIds.size}
    />
  );
}

export default async function AdminReviewRequestsPage({
  searchParams,
}: AdminReviewRequestsPageProps) {
  const sp = searchParams ? await searchParams : {};

  return (
    <Suspense fallback={<CenteredSpinner label="Lade Bewertungsanfragen…" />}>
      <AdminReviewRequestsContent searchParams={sp} />
    </Suspense>
  );
}
