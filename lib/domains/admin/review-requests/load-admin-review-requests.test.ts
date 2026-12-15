import { describe, expect, it, vi } from "vitest";

import type { ReviewRequestSummary, ReviewRequestsResponse, VerificationEmailIssue } from "@/lib/contracts/admin.schema";

import {
  MISSING_EMAIL_FETCH_PAGE_SIZE,
  collectAllReviewRequestPages,
  loadAdminReviewRequestList,
  offsetPaginationFromTotal,
  slicePage,
} from "./load-admin-review-requests";

const PAGE_ONE_SIZE = 20;

function uuid(n: number): string {
  return `550e8400-e29b-41d4-a716-44665544${String(n).padStart(4, "0")}`;
}

function row(id: string, hospital: string): ReviewRequestSummary {
  return {
    id,
    requestStatus: "SUBMITTED",
    dateTime: "2026-05-07T14:32:11.000Z",
    state: "Bayern",
    city: "Muenchen",
    hospital,
    specialty: "Innere Medizin",
    totalGrade: 3,
  };
}

const reportedId = uuid(21);
const allRows: ReviewRequestSummary[] = [
  ...Array.from({ length: PAGE_ONE_SIZE }, (_, i) => row(uuid(i + 1), `Fuellklinik ${i + 1}`)),
  row(reportedId, "Klinikum Innenstadt"),
];

const openIssue: VerificationEmailIssue = {
  id: uuid(900),
  reviewRequestId: reportedId,
  reportedAt: "2026-12-13T11:16:22Z",
  resolvedAt: null,
  resolvedBy: null,
};

function paginate(page: number, pageSize: number): ReviewRequestsResponse {
  const start = (page - 1) * pageSize;
  const totalItems = allRows.length;
  const totalPages = Math.ceil(totalItems / pageSize);
  return {
    data: allRows.slice(start, start + pageSize),
    pagination: {
      page,
      pageSize,
      totalItems,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  };
}

describe("offsetPaginationFromTotal", () => {
  it("builds pager fields from the filtered total", () => {
    expect(offsetPaginationFromTotal(1, 20, 21)).toEqual({
      page: 1,
      pageSize: 20,
      totalItems: 21,
      totalPages: 2,
      hasNext: true,
      hasPrev: false,
    });
  });

  it("is empty when the filtered set is empty", () => {
    expect(offsetPaginationFromTotal(1, 20, 0).totalPages).toBe(0);
    expect(offsetPaginationFromTotal(1, 20, 0).hasNext).toBe(false);
  });
});

describe("slicePage", () => {
  it("returns the requested window", () => {
    expect(slicePage(["a", "b", "c"], 2, 2)).toEqual(["c"]);
  });
});

describe("collectAllReviewRequestPages", () => {
  it("walks every page at page_size 100", async () => {
    const fetchPage = vi.fn(async (page: number, pageSize: number) => paginate(page, pageSize));
    const collected = await collectAllReviewRequestPages(fetchPage, 10);
    expect(fetchPage).toHaveBeenCalledTimes(3);
    expect(collected.items).toHaveLength(21);
    expect(collected.totalItems).toBe(21);
  });
});

describe("loadAdminReviewRequestList", () => {
  it("does not include a reported review that lives on page 2 of the unfiltered list", async () => {
    const fetchPage = vi.fn(async (page: number, pageSize: number) => paginate(page, pageSize));
    const view = await loadAdminReviewRequestList({
      urlParams: { page: 1, pageSize: PAGE_ONE_SIZE, missingEmail: false },
      fetchPage,
      fetchIssues: async () => [openIssue],
    });

    expect(fetchPage).toHaveBeenCalledWith(1, PAGE_ONE_SIZE);
    expect(view.rows).toHaveLength(PAGE_ONE_SIZE);
    expect(view.rows.some((item) => item.id === reportedId)).toBe(false);
    expect(view.rows.every((item) => !item.hasOpenMissingEmailIssue)).toBe(true);
    expect(view.missingEmailIssueCount).toBe(1);
    expect(view.allCount).toBe(21);
  });

  it("surfaces a reported review from page 2+ when missing_email=1", async () => {
    const fetchPage = vi.fn(async (page: number, pageSize: number) => paginate(page, pageSize));
    const view = await loadAdminReviewRequestList({
      urlParams: { page: 1, pageSize: PAGE_ONE_SIZE, missingEmail: true },
      fetchPage,
      fetchIssues: async () => [openIssue],
    });

    expect(fetchPage.mock.calls.every((call) => call[1] === MISSING_EMAIL_FETCH_PAGE_SIZE)).toBe(
      true,
    );
    expect(view.rows).toHaveLength(1);
    expect(view.rows[0]?.id).toBe(reportedId);
    expect(view.rows[0]?.hasOpenMissingEmailIssue).toBe(true);
    expect(view.pagination).toEqual({
      page: 1,
      pageSize: PAGE_ONE_SIZE,
      totalItems: 1,
      totalPages: 1,
      hasNext: false,
      hasPrev: false,
    });
    expect(view.allCount).toBe(21);
    expect(view.missingEmailIssueCount).toBe(1);
  });

  it("paginates the filtered set, not the unfiltered backend page", async () => {
    const extraReported = Array.from({ length: 21 }, (_, i) => {
      const id = uuid(100 + i);
      return {
        row: row(id, `Gemeldet ${i + 1}`),
        issue: {
          ...openIssue,
          id: uuid(800 + i),
          reviewRequestId: id,
        } satisfies VerificationEmailIssue,
      };
    });
    const fetchPage = vi.fn(async () => ({
      data: extraReported.map((item) => item.row),
      pagination: {
        page: 1,
        pageSize: MISSING_EMAIL_FETCH_PAGE_SIZE,
        totalItems: extraReported.length,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
      },
    }));

    const view = await loadAdminReviewRequestList({
      urlParams: { page: 2, pageSize: PAGE_ONE_SIZE, missingEmail: true },
      fetchPage,
      fetchIssues: async () => extraReported.map((item) => item.issue),
    });

    expect(view.rows).toHaveLength(1);
    expect(view.rows[0]?.hospital).toBe("Gemeldet 21");
    expect(view.pagination.totalItems).toBe(21);
    expect(view.pagination.totalPages).toBe(2);
    expect(view.pagination.hasPrev).toBe(true);
    expect(view.pagination.hasNext).toBe(false);
    expect(view.missingEmailIssueCount).toBe(21);
  });
});
