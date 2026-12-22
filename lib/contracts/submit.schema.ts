import { z } from "zod";

export const reviewRequestStatusSchema = z.enum([
  "SUBMITTED",
  "EMAIL_VERIFIED",
  "AFFILIATION_VERIFIED",
  "APPROVED",
  "PUBLISHED",
  "REJECTED",
]);

export const rotationsSchema = z.enum([
  "generalWard",
  "intermediateCare",
  "icu",
  "emergencyRoom",
  "ambulatoryCare",
  "functionaldiagnostics",
  "surgery",
  "preClinic",
  "consultations",
  "studyNurse",
  "misc",
]);

export const surgeryRolesSchema = z.enum([
  "mainSurgeon",
  "firstAssist",
  "secondAssist",
  "retractorHolder",
  "anesthesiologist",
]);

export const trainingQualitySchema = z.enum([
  "structuredOnboarding",
  "mentor",
  "seniorDoctorTeaching",
  "internalTraining",
  "externalTrainingSupported",
  "skillsLabs",
]);

export const workStructureSchema = z.enum([
  "structuredTrainingProgram",
  "specialistInRegularTime",
  "internationalRotation",
  "researchExpected",
]);

export const workAtmosphereSchema = z.enum([
  "niceColleagues",
  "goodCoffee",
  "flatHierarchies",
  "relaxedAtmosphere",
  "stressFreeWork",
  "understaffed",
  "valuedWork",
]);

// Must match the backend's ValidOvertimeCompensationTypes and its DB CHECK
// constraint; any other value is rejected with 400.
export const overtimeCompensationTypeSchema = z.enum([
  "freizeitausgleich",
  "auszahlung",
  "flexibel",
  "keine",
]);

const gradeSchema = z.number().int().min(1).max(6);

export const REVIEW_SUMMARY_MAX_LENGTH = 140;

/** Counts Unicode codepoints (not UTF-16 code units) so umlauts and emoji match backend UTF-8 counting. */
export function countUnicodeChars(value: string): number {
  return Array.from(value).length;
}

export const requiredReviewSummarySchema = z
  .string()
  .trim()
  .refine((value) => countUnicodeChars(value) > 0, {
    message: "Bitte gib ein Kurzfazit ein.",
  })
  .refine((value) => countUnicodeChars(value) <= REVIEW_SUMMARY_MAX_LENGTH, {
    message: `Das Kurzfazit darf maximal ${REVIEW_SUMMARY_MAX_LENGTH} Zeichen lang sein.`,
  });

export const reviewSubmitSchema = z.object({
  state: z.string(),
  city: z.string(),
  hospital: z.string(),
  specialty: z.string(),
  isCustomState: z.boolean(),
  isCustomCity: z.boolean(),
  isCustomHospital: z.boolean(),
  isCustomSpecialty: z.boolean(),
  yearOfTraining: z.number().int(),
  yearAtHospital: z.number().int(),
  homeUniversity: z.string(),
  trainingHospitalChanged: z.boolean(),
  rotations: z.array(rotationsSchema),
  otherRotations: z.string(),
  surgeryRoles: z.array(surgeryRolesSchema),
  surgeryComplexProcedures: z.boolean(),
  surgeryTimePercentage: z.number().int(),
  ownDiagnosticsExecution: z.boolean(),
  diagnosticsTimePercentage: z.number().int(),
  trainingQuality: z.array(trainingQualitySchema),
  workStructure: z.array(workStructureSchema),
  averageTrainingTimeYears: z.number().int(),
  workAtmosphere: z.array(workAtmosphereSchema),
  weeklyHours: z.number().int(),
  contractualHours: z.number().int(),
  // Backend omits overtimeCompensationType when null (`omitempty`).
  overtimeCompensationType: overtimeCompensationTypeSchema
    .nullable()
    .optional(),
  correctOvertimeLogging: z.boolean(),
  onCallShiftsPerMonth: z.number().int(),
  gradeTheoreticalKnowledge: gradeSchema,
  gradePracticalKnowledge: gradeSchema,
  gradeAtmosphere: gradeSchema,
  gradeFacilities: gradeSchema,
  gradeWorkingConditions: gradeSchema,
  gradeFamilyFriendliness: gradeSchema,
  totalGrade: gradeSchema,
  // Backend omits wouldRecommendHospital when null (`omitempty`).
  wouldRecommendHospital: z.boolean().nullable().optional(),
  textReviewSummary: requiredReviewSummarySchema,
  textReviewTraining: z.string().optional(),
  textReviewApplication: z.string(),
  // Go emits RFC3339 timestamps; backend omits publishAtDate when null (`omitempty`).
  publishAtDate: z.string().datetime({ offset: true }).nullable().optional(),
  email: z.string().email(),
});

export type ReviewRequestStatus = z.infer<typeof reviewRequestStatusSchema>;
export type OvertimeCompensationType = z.infer<
  typeof overtimeCompensationTypeSchema
>;
export type ReviewSubmit = z.infer<typeof reviewSubmitSchema>;
