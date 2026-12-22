import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/components/domains/admin/review-request/copy-verification-link-button", () => ({
  CopyVerificationLinkButton: () => null,
}));

import type { AdminReviewRequestRow } from "@/lib/domains/admin/review-requests/table/row";

import { AdminReviewRequestsTable } from "./admin-review-requests-table";

const rows: AdminReviewRequestRow[] = [
  {
    id: "550e8400-e29b-41d4-a716-446655440010",
    requestStatus: "SUBMITTED",
    dateTime: "2026-05-07T14:32:11.000Z",
    state: "Bayern",
    city: "München",
    hospital: "Klinikum Mit Kurzfazit",
    specialty: "Innere Medizin",
    totalGrade: 2,
    textReviewSummary: "Gute Lehre und freundliche Kollegen.",
    hasOpenMissingEmailIssue: false,
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440011",
    requestStatus: "EMAIL_VERIFIED",
    dateTime: "2026-05-06T14:32:11.000Z",
    state: "Berlin",
    city: "Berlin",
    hospital: "Klinikum Legacy",
    specialty: "Chirurgie",
    totalGrade: 3,
    textReviewSummary: null,
    hasOpenMissingEmailIssue: false,
  },
];

describe("AdminReviewRequestsTable", () => {
  it("displays textReviewSummary in the admin review-requests list and handles null cleanly", () => {
    render(
      <AdminReviewRequestsTable
        rows={rows}
        pagination={{
          page: 1,
          pageSize: 20,
          totalItems: 2,
          totalPages: 1,
          hasNext: false,
          hasPrev: false,
        }}
        urlParams={{ page: 1, pageSize: 20, missingEmail: false }}
        allCount={2}
        missingEmailIssueCount={0}
      />,
    );

    expect(screen.getByText("Klinikum Mit Kurzfazit")).toBeInTheDocument();
    expect(screen.getByText("Gute Lehre und freundliche Kollegen.")).toBeInTheDocument();
    expect(screen.getByText("Klinikum Legacy")).toBeInTheDocument();
  });
});
