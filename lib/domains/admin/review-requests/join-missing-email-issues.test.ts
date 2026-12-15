import { describe, expect, it } from "vitest";

import type { ReviewRequestSummary, VerificationEmailIssue } from "@/lib/contracts/admin.schema";

import { joinMissingEmailIssues, openIssueIdsByReviewRequest } from "./join-missing-email-issues";

const row = (id: string): ReviewRequestSummary => ({
  id,
  requestStatus: "SUBMITTED",
  dateTime: "2026-05-07T14:32:11.000Z",
  state: "Bayern",
  city: "Muenchen",
  hospital: "Klinikum A",
  specialty: "Innere Medizin",
  totalGrade: 3,
});

const issue = (
  reviewRequestId: string,
  resolvedAt: string | null,
): VerificationEmailIssue => ({
  id: "550e8400-e29b-41d4-a716-446655440020",
  reviewRequestId,
  reportedAt: "2026-12-13T11:16:22Z",
  resolvedAt,
  resolvedBy: resolvedAt ? "admin" : null,
});

describe("openIssueIdsByReviewRequest", () => {
  it("keeps only unresolved issues with a reviewRequestId", () => {
    const ids = openIssueIdsByReviewRequest([
      issue("550e8400-e29b-41d4-a716-446655440001", null),
      issue("550e8400-e29b-41d4-a716-446655440002", "2026-12-13T12:00:00Z"),
      {
        id: "550e8400-e29b-41d4-a716-446655440021",
        reportedAt: "2026-12-13T11:16:22Z",
        resolvedAt: null,
        resolvedBy: null,
      },
    ]);
    expect([...ids]).toEqual(["550e8400-e29b-41d4-a716-446655440001"]);
  });
});

describe("joinMissingEmailIssues", () => {
  it("flags matching rows", () => {
    const a = "550e8400-e29b-41d4-a716-446655440001";
    const b = "550e8400-e29b-41d4-a716-446655440002";
    const joined = joinMissingEmailIssues([row(a), row(b)], new Set([a]));
    expect(joined[0].hasOpenMissingEmailIssue).toBe(true);
    expect(joined[1].hasOpenMissingEmailIssue).toBe(false);
  });
});
