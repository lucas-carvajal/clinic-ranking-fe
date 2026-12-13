"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { post } from "@/lib/api/client";
import {
  reviewSubmitResponseSchema,
  type ReviewSubmitResponse,
} from "@/lib/contracts/reviews.schema";
import { reviewSubmitSchema } from "@/lib/contracts/submit.schema";
import { toReviewApiPayload } from "./mappers";
import { resetDraft } from "./persistence";
import type { ReviewFormState } from "./schema";
import { saveSuccessSession } from "./success/session";

function persistCreatedReview(response: ReviewSubmitResponse, formEmail: string): void {
  saveSuccessSession({
    id: response.id,
    email: response.email ?? formEmail,
    verificationEmail: response.verificationEmail,
    submittedAt: response.submittedAt ?? response.createdAt ?? new Date().toISOString(),
    step: "sent",
    timerStartedAt: Date.now(),
  });
}

export function useSubmitReview() {
  const router = useRouter();
  return useMutation({
    mutationFn: (values: ReviewFormState) => {
      const payload = toReviewApiPayload(values);
      return post("/reviews", payload, {
        requestSchema: reviewSubmitSchema,
        responseSchema: reviewSubmitResponseSchema,
      }).then((created) => ({ created, formEmail: values.email }));
    },
    onSuccess: ({ created, formEmail }) => {
      persistCreatedReview(created, formEmail);
      resetDraft();
      router.push("/app/submit/success");
    },
  });
}
