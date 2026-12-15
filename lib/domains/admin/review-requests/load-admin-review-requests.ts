import type { ReviewRequestSummary, ReviewRequestsResponse, VerificationEmailIssue } from "@/lib/contracts/admin.schema";
import type { OffsetPagination } from "@/lib/contracts/pagination.schema";

import { joinMissingEmailIssues, openIssueIdsByReviewRequest } from "./join-missing-email-issues";
import type { AdminReviewRequestsUrlParams } from "./review-requests-url";
import type { AdminReviewRequestRow } from "./table/row";

export const MISSING_EMAIL_FETCH_PAGE_SIZE = 100;
const MAX_FETCH_PAGES = 100;

export type ReviewRequestsPageFetcher = (
  page: number,
  pageSize: number,
) => Promise<ReviewRequestsResponse>;

export type AdminReviewRequestListView = {
  rows: AdminReviewRequestRow[];
  pagination: OffsetPagination;
  allCount: number;
  missingEmailIssueCount: number;
};

export function offsetPaginationFromTotal(
  page: number,
  pageSize: number,
  totalItems: number,
): OffsetPagination {
  const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / pageSize);
  return {
    page,
    pageSize,
    totalItems,
    totalPages,
    hasNext: totalPages > 0 && page < totalPages,
    hasPrev: page > 1,
  };
}

export function slicePage<T>(rows: T[], page: number, pageSize: number): T[] {
  const start = Math.max(0, (page - 1) * pageSize);
  return rows.slice(start, start + pageSize);
}

export async function collectAllReviewRequestPages(
  fetchPage: ReviewRequestsPageFetcher,
  pageSize = MISSING_EMAIL_FETCH_PAGE_SIZE,
): Promise<{ items: ReviewRequestSummary[]; totalItems: number }> {
  const items: ReviewRequestSummary[] = [];
  let page = 1;
  let totalItems = 0;

  for (;;) {
    const response = await fetchPage(page, pageSize);
    items.push(...response.data);
    totalItems = response.pagination.totalItems;
    const totalPages = Math.max(response.pagination.totalPages, 1);
    const exhausted =
      !response.pagination.hasNext ||
      response.data.length === 0 ||
      page >= totalPages ||
      page >= MAX_FETCH_PAGES;
    if (exhausted) break;
    page += 1;
  }

  return { items, totalItems };
}

export async function loadAdminReviewRequestList(input: {
  urlParams: AdminReviewRequestsUrlParams;
  fetchPage: ReviewRequestsPageFetcher;
  fetchIssues: () => Promise<VerificationEmailIssue[]>;
}): Promise<AdminReviewRequestListView> {
  const { urlParams, fetchPage, fetchIssues } = input;

  if (!urlParams.missingEmail) {
    const [data, issues] = await Promise.all([
      fetchPage(urlParams.page, urlParams.pageSize),
      fetchIssues(),
    ]);
    const openIds = openIssueIdsByReviewRequest(issues);
    return {
      rows: joinMissingEmailIssues(data.data, openIds),
      pagination: data.pagination,
      allCount: data.pagination.totalItems,
      missingEmailIssueCount: openIds.size,
    };
  }

  const [all, issues] = await Promise.all([collectAllReviewRequestPages(fetchPage), fetchIssues()]);
  const openIds = openIssueIdsByReviewRequest(issues);
  const filtered = joinMissingEmailIssues(all.items, openIds).filter(
    (row) => row.hasOpenMissingEmailIssue,
  );
  const pagination = offsetPaginationFromTotal(
    urlParams.page,
    urlParams.pageSize,
    filtered.length,
  );

  return {
    rows: slicePage(filtered, urlParams.page, urlParams.pageSize),
    pagination,
    allCount: all.totalItems,
    missingEmailIssueCount: filtered.length,
  };
}
