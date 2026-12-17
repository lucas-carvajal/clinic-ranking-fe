import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

vi.mock("@/app/(admin)/admin/(protected)/review-request/[id]/actions", () => ({
  runReviewRequestModerationAction: vi.fn(),
}));

vi.mock(
  "@/app/(admin)/admin/(protected)/review-request/[id]/verification-email-issue-actions",
  () => ({
    resolveVerificationEmailIssue: vi.fn(),
  }),
);

vi.mock("@/components/domains/admin/review-request/copy-verification-link-button", () => ({
  CopyVerificationLinkButton: () => null,
}));

vi.mock("@/components/domains/reviews/review-detail-view", () => ({
  ReviewDetailView: () => null,
}));

import { runReviewRequestModerationAction } from "@/app/(admin)/admin/(protected)/review-request/[id]/actions";
import type { ReviewRequest } from "@/lib/contracts/admin.schema";

import { AdminReviewRequestDetailClient } from "./admin-review-request-detail-client";

const baseRequest: ReviewRequest = {
  id: "550e8400-e29b-41d4-a716-446655440030",
  createdAt: "2026-12-13T11:16:00.000Z",
  updatedAt: "2026-12-13T11:16:00.000Z",
  requestStatus: "SUBMITTED",
  state: "Berlin",
  city: "Berlin",
  hospital: "Charité",
  specialty: "Innere Medizin",
  isCustomState: false,
  isCustomCity: false,
  isCustomHospital: false,
  isCustomSpecialty: false,
  yearOfTraining: 2,
  yearAtHospital: 2,
  homeUniversity: "",
  trainingHospitalChanged: false,
  rotations: [],
  otherRotations: "",
  surgeryRoles: [],
  surgeryComplexProcedures: false,
  surgeryTimePercentage: 0,
  ownDiagnosticsExecution: false,
  diagnosticsTimePercentage: 0,
  trainingQuality: [],
  workStructure: [],
  averageTrainingTimeYears: 5,
  workAtmosphere: [],
  weeklyHours: 48,
  contractualHours: 40,
  correctOvertimeLogging: true,
  onCallShiftsPerMonth: 4,
  gradeTheoreticalKnowledge: 2,
  gradePracticalKnowledge: 2,
  gradeAtmosphere: 2,
  gradeFacilities: 2,
  gradeWorkingConditions: 2,
  gradeFamilyFriendliness: 2,
  totalGrade: 2,
  textReviewTraining: "",
  textReviewApplication: "",
  email: "user@example.com",
};

function submittedIntents() {
  return vi
    .mocked(runReviewRequestModerationAction)
    .mock.calls.map(([, fd]) => (fd as FormData).get("intent"));
}

describe("AdminReviewRequestDetailClient", () => {
  beforeEach(() => {
    vi.mocked(runReviewRequestModerationAction).mockReset();
    vi.mocked(runReviewRequestModerationAction).mockResolvedValue({});
  });

  it("asks for confirmation before verifying the email", async () => {
    const user = userEvent.setup();
    render(<AdminReviewRequestDetailClient request={baseRequest} />);

    await user.click(screen.getByRole("button", { name: "E-Mail verifizieren" }));

    const dialog = await screen.findByRole("dialog");
    expect(dialog).toHaveTextContent("E-Mail verifizieren?");
    expect(dialog).toHaveTextContent("„E-Mail verifiziert“");
    expect(runReviewRequestModerationAction).not.toHaveBeenCalled();
  });

  it("closes the popup on cancel without verifying the email", async () => {
    const user = userEvent.setup();
    render(<AdminReviewRequestDetailClient request={baseRequest} />);

    await user.click(screen.getByRole("button", { name: "E-Mail verifizieren" }));
    await user.click(await screen.findByRole("button", { name: "Abbrechen" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(runReviewRequestModerationAction).not.toHaveBeenCalled();
  });

  it("verifies the email after confirming", async () => {
    const user = userEvent.setup();
    render(<AdminReviewRequestDetailClient request={baseRequest} />);

    await user.click(screen.getByRole("button", { name: "E-Mail verifizieren" }));
    await user.click(await screen.findByRole("button", { name: "Verifizieren" }));

    await waitFor(() => expect(runReviewRequestModerationAction).toHaveBeenCalledTimes(1));
    expect(submittedIntents()).toEqual(["verify-email"]);
  });

  it("still confirms affiliation verification", async () => {
    const user = userEvent.setup();
    render(
      <AdminReviewRequestDetailClient
        request={{ ...baseRequest, requestStatus: "EMAIL_VERIFIED" }}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Zugehörigkeit verifizieren" }));
    expect(await screen.findByRole("dialog")).toHaveTextContent("Zugehörigkeit verifizieren?");
    expect(runReviewRequestModerationAction).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Verifizieren" }));

    await waitFor(() => expect(runReviewRequestModerationAction).toHaveBeenCalledTimes(1));
    expect(submittedIntents()).toEqual(["verify-affiliation"]);
  });
});
