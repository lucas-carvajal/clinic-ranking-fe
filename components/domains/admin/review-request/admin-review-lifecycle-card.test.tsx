import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import type { ReviewRequest } from "@/lib/contracts/admin.schema";
import type { ReviewRequestStatus } from "@/lib/contracts/submit.schema";

import { AdminReviewLifecycleCard } from "./admin-review-lifecycle-card";

const REQUEST_ID = "550e8400-e29b-41d4-a716-446655440010";

function request(overrides: Partial<ReviewRequest> = {}): ReviewRequest {
  return {
    id: REQUEST_ID,
    createdAt: "2026-12-16T21:44:00.000Z",
    updatedAt: "2026-12-16T21:44:00.000Z",
    requestStatus: "SUBMITTED",
    state: "Bayern",
    city: "München",
    hospital: "Klinikum Innenstadt",
    specialty: "Innere Medizin",
    isCustomState: false,
    isCustomCity: false,
    isCustomHospital: false,
    isCustomSpecialty: false,
    yearOfTraining: 3,
    yearAtHospital: 2,
    homeUniversity: "LMU",
    trainingHospitalChanged: false,
    rotations: ["generalWard"],
    otherRotations: "",
    surgeryRoles: ["firstAssist"],
    surgeryComplexProcedures: false,
    surgeryTimePercentage: 20,
    ownDiagnosticsExecution: true,
    diagnosticsTimePercentage: 25,
    trainingQuality: ["structuredOnboarding"],
    workStructure: ["structuredTrainingProgram"],
    averageTrainingTimeYears: 6,
    workAtmosphere: ["niceColleagues"],
    weeklyHours: 50,
    contractualHours: 42,
    overtimeCompensationType: null,
    correctOvertimeLogging: true,
    onCallShiftsPerMonth: 3,
    gradeTheoreticalKnowledge: 2,
    gradePracticalKnowledge: 2,
    gradeAtmosphere: 3,
    gradeFacilities: 2,
    gradeWorkingConditions: 3,
    gradeFamilyFriendliness: 4,
    totalGrade: 3,
    wouldRecommendHospital: true,
    textReviewTraining: "Solide Weiterbildung.",
    textReviewApplication: "Online-Bewerbung.",
    publishAtDate: null,
    email: "user@example.com",
    verificationEmailIssue: null,
    ...overrides,
  };
}

function currentStep() {
  return document.querySelector('[aria-current="step"]');
}

describe("AdminReviewLifecycleCard", () => {
  it("renders SUBMITTED as step 1 of 4 with waiting copy and no actions", () => {
    render(<AdminReviewLifecycleCard request={request()} />);

    expect(
      screen.getByRole("heading", { name: "Verlauf" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Schritt 1 von 4")).toBeInTheDocument();
    expect(
      screen.getByText("Wartet auf E-Mail-Bestätigung des Nutzers"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Kein Klick? Link erzeugen und per Hand schicken"),
    ).toBeInTheDocument();
    expect(screen.getByText("Aktuell")).toBeInTheDocument();
    expect(screen.getByText("16.12.2026 um 22:44")).toBeInTheDocument();
    expect(currentStep()).toHaveTextContent("Eingereicht");
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("note")).toBeNull();
  });

  it("shows the open missing-email chip on SUBMITTED", () => {
    render(
      <AdminReviewLifecycleCard
        request={request({
          verificationEmailIssue: {
            id: "550e8400-e29b-41d4-a716-446655440020",
            reviewRequestId: REQUEST_ID,
            reportedAt: "2026-12-16T21:50:00.000Z",
            resolvedAt: null,
            resolvedBy: null,
          },
        })}
      />,
    );

    const note = screen.getByRole("note");
    expect(note).toHaveTextContent(
      "E-Mail fehlt · gemeldet am 16.12.2026 um 22:50",
    );
    expect(note).toHaveClass("inline-flex", "w-fit", "max-w-full");
    expect(
      screen.getByText("Du bist dran: Link per Hand an den Nutzer schicken"),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Kein Klick? Link erzeugen und per Hand schicken"),
    ).toBeNull();
    expect(screen.getByText("Schritt 1 von 4")).toBeInTheDocument();
  });

  it("shows a quiet follow-up line after a manual resolve while still SUBMITTED", () => {
    render(
      <AdminReviewLifecycleCard
        request={request({
          updatedAt: "2026-12-16T22:06:00.000Z",
          verificationEmailIssue: {
            id: "550e8400-e29b-41d4-a716-446655440020",
            reviewRequestId: REQUEST_ID,
            reportedAt: "2026-12-16T21:50:00.000Z",
            resolvedAt: "2026-12-16T22:10:00.000Z",
            resolvedBy: "verify-admin",
          },
        })}
      />,
    );

    expect(
      screen.getByText("Nachgefasst · von verify-admin am 16.12.2026 um 23:10"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Wartet auf E-Mail-Bestätigung des Nutzers"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Kein Klick? Link erzeugen und per Hand schicken"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Aktualisiert 16.12.2026 um 23:06"),
    ).toBeInTheDocument();
    expect(screen.queryByRole("note")).toBeNull();
    expect(screen.queryByText("E-Mail fehlt · erledigt")).toBeNull();
  });

  it("discloses missing-email history on a later step", async () => {
    const user = userEvent.setup();
    render(
      <AdminReviewLifecycleCard
        request={request({
          requestStatus: "EMAIL_VERIFIED",
          updatedAt: "2026-12-16T22:06:00.000Z",
          verificationEmailIssue: {
            id: "550e8400-e29b-41d4-a716-446655440020",
            reviewRequestId: REQUEST_ID,
            reportedAt: "2026-12-16T21:50:00.000Z",
            resolvedAt: "2026-12-16T22:10:00.000Z",
            resolvedBy: "verify-admin",
          },
        })}
      />,
    );

    expect(screen.getByText("Schritt 2 von 4")).toBeInTheDocument();
    expect(
      screen.getByText("Du bist dran: Zugehörigkeit prüfen"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Nachweis per E-Mail anfordern"),
    ).toBeInTheDocument();
    expect(currentStep()).toHaveTextContent("E-Mail verifiziert");

    const details = screen
      .getByText("E-Mail fehlt · erledigt")
      .closest("details");
    expect(details).not.toBeNull();
    expect(details).toHaveClass("group");
    expect(details).not.toHaveAttribute("open");
    const chevron = details!.querySelector("svg:last-of-type");
    expect(chevron).toHaveClass("group-open:rotate-180");
    await user.click(screen.getByText("E-Mail fehlt · erledigt"));
    expect(details).toHaveAttribute("open");
    expect(
      screen.getByText("Gemeldet am 16.12.2026 um 22:50"),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "von verify-admin am 16.12.2026 um 23:10 als erledigt markiert",
      ),
    ).toBeInTheDocument();
  });

  it("shows AFFILIATION_VERIFIED as the decide step", () => {
    render(
      <AdminReviewLifecycleCard
        request={request({ requestStatus: "AFFILIATION_VERIFIED" })}
      />,
    );

    expect(screen.getByText("Schritt 3 von 4")).toBeInTheDocument();
    expect(
      screen.getByText("Du bist dran: freigeben oder ablehnen"),
    ).toBeInTheDocument();
    expect(screen.queryByText("Freigegeben")).toBeNull();
    expect(currentStep()).toHaveTextContent("Zugehörigkeit geprüft");
  });

  it("shows APPROVED as five steps with optional publish date", () => {
    render(
      <AdminReviewLifecycleCard
        request={request({
          requestStatus: "APPROVED",
          publishAtDate: "2027-01-15T00:00:00.000Z",
        })}
      />,
    );

    expect(screen.getByText("Schritt 4 von 5")).toBeInTheDocument();
    expect(screen.getByText("Freigegeben")).toBeInTheDocument();
    expect(screen.getByText("optional")).toBeInTheDocument();
    expect(
      screen.getByText("Wartet auf den Veröffentlichungstermin"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Veröffentlichung am 15.01.2027"),
    ).toBeInTheDocument();
    expect(currentStep()).toHaveTextContent("Freigegeben");
  });

  it("marks PUBLISHED complete on the last of four steps", () => {
    render(
      <AdminReviewLifecycleCard
        request={request({ requestStatus: "PUBLISHED" })}
      />,
    );

    expect(screen.getByText("Schritt 4 von 4")).toBeInTheDocument();
    expect(
      screen.getByText("Abgeschlossen · Die Bewertung ist veröffentlicht"),
    ).toBeInTheDocument();
    expect(screen.queryByText("Aktuell")).toBeNull();
    expect(screen.queryByText("Freigegeben")).toBeNull();
    expect(currentStep()).toHaveTextContent("Veröffentlicht");
  });

  it("replaces the last step with Abgelehnt on REJECTED", () => {
    render(
      <AdminReviewLifecycleCard
        request={request({ requestStatus: "REJECTED" })}
      />,
    );

    expect(screen.getByText("Schritt 4 von 4")).toBeInTheDocument();
    expect(screen.getByText("Abgelehnt")).toBeInTheDocument();
    expect(
      screen.getByText("Abgeschlossen · Die Bewertung wurde abgelehnt"),
    ).toBeInTheDocument();
    expect(screen.queryByText("Veröffentlicht")).toBeNull();
    expect(currentStep()).toHaveTextContent("Abgelehnt");
  });

  it("hides the card for an unknown status", () => {
    const { container } = render(
      <AdminReviewLifecycleCard
        request={request({ requestStatus: "NOPE" as ReviewRequestStatus })}
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
