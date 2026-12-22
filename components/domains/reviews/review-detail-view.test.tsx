import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { ReviewDetail } from "@/lib/contracts/reviews.schema";

import { ReviewDetailView } from "./review-detail-view";

function makeReview(overrides: Partial<ReviewDetail> = {}): ReviewDetail {
  return {
    id: "550e8400-e29b-41d4-a716-446655440001",
    dateTime: "2026-05-07T14:32:11.000Z",
    state: "Bayern",
    city: "München",
    hospital: "Klinikum Musterstadt",
    specialty: "Innere Medizin",
    yearOfTraining: 2,
    yearAtHospital: 1,
    homeUniversity: "LMU",
    trainingHospitalChanged: false,
    rotations: ["generalWard"],
    otherRotations: "",
    surgeryRoles: [],
    surgeryComplexProcedures: false,
    surgeryTimePercentage: -1,
    ownDiagnosticsExecution: false,
    diagnosticsTimePercentage: -1,
    trainingQuality: ["structuredOnboarding"],
    workStructure: ["structuredTrainingProgram"],
    averageTrainingTimeYears: 5,
    workAtmosphere: ["niceColleagues"],
    weeklyHours: 48,
    contractualHours: 40,
    overtimeCompensationType: "freizeitausgleich",
    correctOvertimeLogging: true,
    onCallShiftsPerMonth: 3,
    gradeTheoreticalKnowledge: 2,
    gradePracticalKnowledge: 2,
    gradeAtmosphere: 2,
    gradeFacilities: 2,
    gradeWorkingConditions: 2,
    gradeFamilyFriendliness: 3,
    totalGrade: 2,
    wouldRecommendHospital: true,
    textReviewSummary: "Super Team, strukturierte Weiterbildung und faire Dienste.",
    textReviewTraining: "",
    textReviewApplication: "",
    ...overrides,
  };
}

describe("ReviewDetailView", () => {
  it("displays textReviewSummary prominently near the top and omits the full-review box when textReviewTraining is empty", () => {
    render(<ReviewDetailView review={makeReview({ textReviewTraining: "" })} />);

    const summaryRegion = screen.getByRole("region", { name: "Kurzfazit" });
    expect(summaryRegion).toHaveTextContent(
      "Super Team, strukturierte Weiterbildung und faire Dienste.",
    );

    const heading = screen.getByRole("heading", { name: "Klinikum Musterstadt" });
    const overviewHeading = screen.getByRole("heading", { name: "Überblick" });
    expect(
      heading.compareDocumentPosition(summaryRegion) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      summaryRegion.compareDocumentPosition(overviewHeading) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    expect(
      screen.queryByRole("heading", { name: "Bewertung der Weiterbildung" }),
    ).not.toBeInTheDocument();
  });

  it("omits the full-review section when textReviewTraining is whitespace-only", () => {
    render(<ReviewDetailView review={makeReview({ textReviewTraining: "   \n\t  " })} />);

    expect(
      screen.queryByRole("heading", { name: "Bewertung der Weiterbildung" }),
    ).not.toBeInTheDocument();
  });

  it("renders the full-review section when textReviewTraining is provided and omits Kurzfazit when textReviewSummary is null", () => {
    render(
      <ReviewDetailView
        review={makeReview({
          textReviewSummary: null,
          textReviewTraining: "Ausführlicher Erfahrungsbericht über die Rotation.",
        })}
      />,
    );

    expect(screen.queryByRole("region", { name: "Kurzfazit" })).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Bewertung der Weiterbildung" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Ausführlicher Erfahrungsbericht über die Rotation."),
    ).toBeInTheDocument();
  });
});
