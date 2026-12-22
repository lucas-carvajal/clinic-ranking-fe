import { z } from "zod";

import { cursorPaginationSchema } from "@/lib/contracts/pagination.schema";
import { reviewSubmitSchema } from "@/lib/contracts/submit.schema";

/** Go emits RFC 3339 with numeric offsets (e.g. +01:00); Zod's default datetime only allows Z. */
const reviewApiDateTimeSchema = z.string().datetime({ offset: true });

export const reviewSummarySchema = z.object({
  id: z.string().uuid(),
  dateTime: reviewApiDateTimeSchema,
  state: z.string(),
  city: z.string(),
  hospital: z.string(),
  specialty: z.string(),
  totalGrade: z.number(),
  /** On GET /reviews the backend falls back to a truncated excerpt of the full review for older reviews. */
  textReviewSummary: z.string().nullable().optional(),
});

const reviewDetailBaseSchema = reviewSubmitSchema.omit({
  isCustomState: true,
  isCustomCity: true,
  isCustomHospital: true,
  isCustomSpecialty: true,
  publishAtDate: true,
  email: true,
  textReviewSummary: true,
  textReviewTraining: true,
});

export const reviewDetailSchema = z.object({
  id: z.string().uuid(),
  dateTime: reviewApiDateTimeSchema,
  ...reviewDetailBaseSchema.shape,
  textReviewSummary: z.string().nullable().optional(),
  textReviewTraining: z.string().default(""),
});

export const reviewsListResponseSchema = z.object({
  data: z.array(reviewSummarySchema),
  pagination: cursorPaginationSchema,
});

export const verificationEmailStatusSchema = z.enum(["sent", "failed", "off", "skipped"]);

export const reviewSubmitResponseSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email().optional(),
  verificationEmail: verificationEmailStatusSchema.optional(),
  submittedAt: reviewApiDateTimeSchema.optional(),
  createdAt: reviewApiDateTimeSchema.optional(),
});

export type ReviewSummary = z.infer<typeof reviewSummarySchema>;
export type ReviewDetail = z.infer<typeof reviewDetailSchema>;
export type VerificationEmailStatus = z.infer<typeof verificationEmailStatusSchema>;
export type ReviewSubmitResponse = z.infer<typeof reviewSubmitResponseSchema>;
