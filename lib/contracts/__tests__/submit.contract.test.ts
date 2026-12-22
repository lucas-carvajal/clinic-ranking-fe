import { describe, expect, it } from "vitest";

import { reviewSubmitSchema } from "@/lib/contracts/submit.schema";

const validSubmit = {
  state: "Bayern",
  city: "Muenchen",
  hospital: "Klinikum A",
  specialty: "Innere Medizin",
  isCustomState: false,
  isCustomCity: false,
  isCustomHospital: false,
  isCustomSpecialty: false,
  yearOfTraining: 2,
  yearAtHospital: 1,
  homeUniversity: "LMU",
  trainingHospitalChanged: false,
  rotations: ["generalWard", "icu"],
  otherRotations: "",
  surgeryRoles: ["firstAssist"],
  surgeryComplexProcedures: false,
  surgeryTimePercentage: 30,
  ownDiagnosticsExecution: true,
  diagnosticsTimePercentage: 40,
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
  textReviewSummary: "Tolles Team und strukturierte Einarbeitung auf Station.",
  textReviewTraining: "Gut",
  textReviewApplication: "Schnell",
  publishAtDate: null,
  email: "user@example.com",
};

describe("submit contracts", () => {
  it("parses valid review submit payload", () => {
    expect(reviewSubmitSchema.parse(validSubmit).email).toBe(
      "user@example.com",
    );
  });

  it("fails when required fields are missing", () => {
    const invalid = { ...validSubmit };
    // @ts-expect-error test case
    delete invalid.state;
    expect(() => reviewSubmitSchema.parse(invalid)).toThrow();
  });

  it("fails for invalid grades", () => {
    expect(() =>
      reviewSubmitSchema.parse({
        ...validSubmit,
        gradeFacilities: 8,
      }),
    ).toThrow();
  });

  it.each(["freizeitausgleich", "auszahlung", "flexibel", "keine"])(
    "accepts overtimeCompensationType %s",
    (value) => {
      expect(
        reviewSubmitSchema.parse({
          ...validSubmit,
          overtimeCompensationType: value,
        }).overtimeCompensationType,
      ).toBe(value);
    },
  );

  it("rejects an unknown overtimeCompensationType", () => {
    expect(() =>
      reviewSubmitSchema.parse({
        ...validSubmit,
        overtimeCompensationType: "freeTimeCompensation",
      }),
    ).toThrow();
  });

  it("allows unknown fields without failing", () => {
    expect(
      reviewSubmitSchema.parse({
        ...validSubmit,
        backendAddedField: "ignored",
      }).state,
    ).toBe("Bayern");
  });

  it("trims textReviewSummary and enforces non-empty max 140 Unicode codepoints", () => {
    expect(
      reviewSubmitSchema.parse({
        ...validSubmit,
        textReviewSummary: "  Gute Weiterbildung mit klaren Strukturen.  ",
      }).textReviewSummary,
    ).toBe("Gute Weiterbildung mit klaren Strukturen.");

    expect(
      reviewSubmitSchema.parse({
        ...validSubmit,
        textReviewSummary: "ä".repeat(140),
      }).textReviewSummary,
    ).toBe("ä".repeat(140));

    expect(() =>
      reviewSubmitSchema.parse({
        ...validSubmit,
        textReviewSummary: "   ",
      }),
    ).toThrow();

    expect(() =>
      reviewSubmitSchema.parse({
        ...validSubmit,
        textReviewSummary: "ä".repeat(141),
      }),
    ).toThrow();
  });

  it("accepts empty or omitted textReviewTraining", () => {
    expect(
      reviewSubmitSchema.parse({
        ...validSubmit,
        textReviewTraining: "",
      }).textReviewTraining,
    ).toBe("");

    const { textReviewTraining: _omitted, ...withoutTraining } = validSubmit;
    void _omitted;
    expect(reviewSubmitSchema.parse(withoutTraining).textReviewTraining).toBeUndefined();
  });
});
