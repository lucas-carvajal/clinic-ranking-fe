import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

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
    textReviewSummary:
      "Super Team, strukturierte Weiterbildung und faire Dienste.",
    textReviewTraining: "",
    textReviewApplication: "",
    ...overrides,
  };
}

describe("ReviewDetailView", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        disconnect() {}
      },
    );
  });
  afterEach(() => vi.unstubAllGlobals());

  it("keeps the summary visible alongside the independent report", () => {
    render(
      <ReviewDetailView
        review={makeReview({
          textReviewSummary: "Gute Lehre.",
          textReviewTraining: "Die Visiten waren sehr lehrreich.",
        })}
      />,
    );
    expect(screen.getByRole("region", { name: "Kurzfazit" })).toHaveTextContent(
      "Gute Lehre.",
    );
    expect(
      screen.getByText("Die Visiten waren sehr lehrreich."),
    ).toBeInTheDocument();
  });

  it("displays textReviewSummary prominently near the top and omits the full-review box when textReviewTraining is empty", () => {
    render(
      <ReviewDetailView review={makeReview({ textReviewTraining: "" })} />,
    );

    const summaryRegion = screen.getByRole("region", { name: "Kurzfazit" });
    expect(summaryRegion).toHaveTextContent(
      "Super Team, strukturierte Weiterbildung und faire Dienste.",
    );

    const heading = screen.getByRole("heading", {
      name: "Klinikum Musterstadt",
    });
    const overviewRegion = screen.getByRole("region", { name: "Überblick" });
    expect(
      heading.compareDocumentPosition(summaryRegion) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      summaryRegion.compareDocumentPosition(overviewRegion) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    expect(
      screen.queryByRole("heading", { name: "Erfahrungsbericht" }),
    ).not.toBeInTheDocument();
  });

  it("omits the full-review section when textReviewTraining is whitespace-only", () => {
    render(
      <ReviewDetailView
        review={makeReview({ textReviewTraining: "   \n\t  " })}
      />,
    );

    expect(
      screen.queryByRole("heading", { name: "Erfahrungsbericht" }),
    ).not.toBeInTheDocument();
  });

  it("renders the full-review section when textReviewTraining is provided and omits Kurzfazit when textReviewSummary is null", () => {
    render(
      <ReviewDetailView
        review={makeReview({
          textReviewSummary: null,
          textReviewTraining:
            "Ausführlicher Erfahrungsbericht über die Rotation.",
        })}
      />,
    );

    expect(
      screen.queryByRole("region", { name: "Kurzfazit" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Erfahrungsbericht" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Ausführlicher Erfahrungsbericht über die Rotation."),
    ).toBeInTheDocument();
  });
});
