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

  it("uses the summary as the headline above the expandable report", () => {
    render(
      <ReviewDetailView
        review={makeReview({
          textReviewSummary: "Gute Lehre.",
          textReviewTraining: "Die Visiten waren sehr lehrreich.",
        })}
      />,
    );
    const headline = screen.getByRole("heading", {
      name: "Gute Lehre.",
      level: 3,
    });
    expect(headline.nextElementSibling).toHaveTextContent(
      "Die Visiten waren sehr lehrreich.",
    );
    expect(screen.queryByText("Kurzfazit")).not.toBeInTheDocument();
  });

  it.each(["", "   "])(
    "shows a compact Kurzfazit when the report is %j",
    (textReviewTraining) => {
      render(<ReviewDetailView review={makeReview({ textReviewTraining })} />);
      expect(
        screen.getByRole("heading", { name: "Kurzfazit" }),
      ).toBeInTheDocument();
      expect(
        screen.getByText(
          "Super Team, strukturierte Weiterbildung und faire Dienste.",
        ),
      ).toBeInTheDocument();
      expect(screen.queryByText("Erfahrungsbericht")).not.toBeInTheDocument();
      expect(screen.queryByText("Weiterlesen")).not.toBeInTheDocument();
    },
  );

  it("omits the card when both texts are blank", () => {
    render(
      <ReviewDetailView
        review={makeReview({ textReviewSummary: " ", textReviewTraining: " " })}
      />,
    );
    expect(screen.queryByText("Kurzfazit")).not.toBeInTheDocument();
    expect(screen.queryByText("Erfahrungsbericht")).not.toBeInTheDocument();
  });

  it("shows a legacy report without a summary", () => {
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
      screen.queryByRole("heading", { name: "Kurzfazit" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Erfahrungsbericht" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Ausführlicher Erfahrungsbericht über die Rotation."),
    ).toBeInTheDocument();
  });
});
