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
import { resolveVerificationEmailIssue } from "@/app/(admin)/admin/(protected)/review-request/[id]/verification-email-issue-actions";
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
  textReviewSummary: "Tolles Team, gute Einarbeitung und faire Dienste.",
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
    vi.mocked(resolveVerificationEmailIssue).mockReset();
    vi.mocked(resolveVerificationEmailIssue).mockResolvedValue({ kind: "ok" });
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

  it("renders the two-band Moderation card without a separate Verlauf card or status pill", () => {
    render(
      <AdminReviewRequestDetailClient
        request={{
          ...baseRequest,
          createdAt: "2026-12-16T21:44:00.000Z",
          updatedAt: "2026-12-16T22:06:00.000Z",
          requestStatus: "EMAIL_VERIFIED",
          publishAtDate: "2026-12-20T09:00:00.000Z",
        }}
      />,
    );

    expect(screen.getByRole("heading", { name: "Moderation" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Verlauf" })).toBeNull();
    expect(
      screen.getByText(/Eingereicht 16\. Dezember 2026 um 22:44/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Aktualisiert 16\. Dezember 2026 um 23:06/),
    ).toBeInTheDocument();

    const confirmed = screen.getByText("Bestätigt (Link geklickt)");
    expect(confirmed).toHaveClass("text-[#195d3a]");
    expect(screen.getByText("20.12.2026")).toBeInTheDocument();

    const actionButton = screen.getByRole("button", {
      name: "Zugehörigkeit verifizieren",
    });
    expect(actionButton).toHaveClass("w-full", "sm:w-auto");
  });

  it("wires the open missing-email resolve button inside the progress sub-branch", async () => {
    const user = userEvent.setup();
    render(
      <AdminReviewRequestDetailClient
        request={{
          ...baseRequest,
          verificationEmailIssue: {
            id: "550e8400-e29b-41d4-a716-446655440099",
            reportedAt: "2026-12-16T21:50:00.000Z",
            resolvedAt: null,
            resolvedBy: null,
          },
        }}
      />,
    );

    expect(screen.queryByText(/Die Person hat/)).toBeNull();
    await user.click(
      screen.getByRole("button", { name: "✓ Als erledigt markieren" }),
    );
    await waitFor(() =>
      expect(resolveVerificationEmailIssue).toHaveBeenCalledWith(
        baseRequest.id,
        "550e8400-e29b-41d4-a716-446655440099",
      ),
    );
  });

  it("handles an unknown status without crashing", () => {
    render(
      <AdminReviewRequestDetailClient
        request={{
          ...baseRequest,
          requestStatus: "UNKNOWN" as ReviewRequest["requestStatus"],
        }}
      />,
    );

    expect(screen.getByRole("heading", { name: "Moderation" })).toBeInTheDocument();
    expect(screen.queryByRole("list", { name: "Fortschritt" })).toBeNull();
    expect(screen.queryByText("Bestätigt (Link geklickt)")).toBeNull();
  });

  it("displays Kurzfazit in the moderation card when textReviewSummary is present", () => {
    render(<AdminReviewRequestDetailClient request={baseRequest} />);

    expect(screen.getByText("Kurzfazit")).toBeInTheDocument();
    expect(
      screen.getByText("Tolles Team, gute Einarbeitung und faire Dienste."),
    ).toBeInTheDocument();
  });

  it("shows a subtle muted note when textReviewSummary is null for legacy requests", () => {
    render(
      <AdminReviewRequestDetailClient
        request={{ ...baseRequest, textReviewSummary: null }}
      />,
    );

    expect(screen.getByText("Kurzfazit")).toBeInTheDocument();
    expect(
      screen.getByText("Kein Kurzfazit vorhanden (ältere Bewertung)"),
    ).toBeInTheDocument();
  });
});
