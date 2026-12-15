import { Suspense } from "react";

import { AdminReviewRequestsTable } from "@/components/domains/admin/review-requests/admin-review-requests-table";
import { CenteredSpinner } from "@/components/ui/spinner";
import {
  reviewRequestsResponseSchema,
  verificationEmailIssueListResponseSchema,
} from "@/lib/contracts/admin.schema";
import { serverGet } from "@/lib/api/server";
import { loadAdminReviewRequestList } from "@/lib/domains/admin/review-requests/load-admin-review-requests";
import { parseAdminReviewRequestsSearchParams } from "@/lib/domains/admin/review-requests/review-requests-url";

type AdminReviewRequestsPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

async function fetchOpenReviewRequestsPage(page: number, pageSize: number) {
  const query = new URLSearchParams({
    status: "open",
    page: String(page),
    page_size: String(pageSize),
  });
  return serverGet(`/admin/review-requests?${query.toString()}`, {
    responseSchema: reviewRequestsResponseSchema,
  });
}

async function AdminReviewRequestsContent({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const urlParams = parseAdminReviewRequestsSearchParams(searchParams);
  const view = await loadAdminReviewRequestList({
    urlParams,
    fetchPage: fetchOpenReviewRequestsPage,
    fetchIssues: async () => {
      const issues = await serverGet("/admin/verification-email-issues", {
        responseSchema: verificationEmailIssueListResponseSchema,
      });
      return issues.data;
    },
  });

  return (
    <AdminReviewRequestsTable
      rows={view.rows}
      pagination={view.pagination}
      urlParams={urlParams}
      allCount={view.allCount}
      missingEmailIssueCount={view.missingEmailIssueCount}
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
