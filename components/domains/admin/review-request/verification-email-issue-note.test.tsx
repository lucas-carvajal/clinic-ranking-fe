import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

vi.mock(
  "@/app/(admin)/admin/(protected)/review-request/[id]/verification-email-issue-actions",
  () => ({
    resolveVerificationEmailIssue: vi.fn(),
  }),
);

import { resolveVerificationEmailIssue } from "@/app/(admin)/admin/(protected)/review-request/[id]/verification-email-issue-actions";
import type { VerificationEmailIssue } from "@/lib/contracts/admin.schema";

import { VerificationEmailIssueNote } from "./verification-email-issue-note";

const REQUEST_ID = "550e8400-e29b-41d4-a716-446655440011";

const openIssue: VerificationEmailIssue = {
  id: "550e8400-e29b-41d4-a716-446655440020",
  reviewRequestId: REQUEST_ID,
  reportedAt: "2026-12-13T11:16:00.000Z",
  resolvedAt: null,
  resolvedBy: null,
};

const doneIssue: VerificationEmailIssue = {
  ...openIssue,
  resolvedAt: "2026-12-13T12:00:00.000Z",
  resolvedBy: "verify-admin",
};

describe("VerificationEmailIssueNote", () => {
  it("shows the open report and marks it done", async () => {
    const user = userEvent.setup();
    vi.mocked(resolveVerificationEmailIssue).mockResolvedValue({ kind: "ok" });

    render(<VerificationEmailIssueNote reviewRequestId={REQUEST_ID} issue={openIssue} />);

    expect(screen.getByText(/E-Mail fehlt/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Als erledigt markieren/ }));
    expect(resolveVerificationEmailIssue).toHaveBeenCalledWith(REQUEST_ID, openIssue.id);
  });

  it("shows a resolved report with no undo control", () => {
    render(<VerificationEmailIssueNote reviewRequestId={REQUEST_ID} issue={doneIssue} />);

    expect(screen.getByText(/Erledigt/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Rückgängig machen" })).toBeNull();
    expect(screen.queryByRole("button", { name: /Als erledigt markieren/ })).toBeNull();
  });
});
