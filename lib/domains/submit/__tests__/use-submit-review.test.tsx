import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  STORAGE_KEYS,
  loadCurrentStep,
  loadDraft,
  saveCurrentStep,
  saveDraft,
} from "../persistence";
import { defaultFormState, type ReviewFormState } from "../schema";
import { SUCCESS_SESSION_KEY } from "../success/constants";
import { loadSuccessSession } from "../success/session";

const { push } = vi.hoisted(() => ({
  push: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

vi.mock("@/lib/api/client", () => ({
  post: vi.fn(),
}));

import { post } from "@/lib/api/client";

import { useSubmitReview } from "../use-submit-review";

const CREATED_ID = "550e8400-e29b-41d4-a716-446655440099";

function validFormState(): ReviewFormState {
  return {
    ...defaultFormState(),
    state: "Bayern",
    city: "München",
    hospital: "Klinikum A",
    specialty: "Innere Medizin",
    gradeTheoreticalKnowledge: 2,
    gradePracticalKnowledge: 3,
    gradeAtmosphere: 4,
    gradeFacilities: 2,
    gradeWorkingConditions: 3,
    gradeFamilyFriendliness: 5,
    totalGrade: 3,
    textReviewSummary: "Tolles Team, gute Einarbeitung.",
    email: "user@example.com",
    acceptedTerms: true,
  };
}

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });

  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  push.mockReset();
  vi.mocked(post).mockReset();
});

describe("useSubmitReview", () => {
  it("posts to /reviews, stores the created review, then navigates", async () => {
    vi.mocked(post).mockResolvedValue({
      id: CREATED_ID,
      email: "user@example.com",
      verificationEmail: "skipped",
      submittedAt: "2026-12-13T11:00:00.000Z",
    });

    saveDraft(validFormState());
    saveCurrentStep(4);

    const { result } = renderHook(() => useSubmitReview(), {
      wrapper: createWrapper(),
    });

    result.current.mutate(validFormState());

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(post).toHaveBeenCalledWith(
      "/reviews",
      expect.objectContaining({
        email: "user@example.com",
        textReviewSummary: "Tolles Team, gute Einarbeitung.",
      }),
      expect.objectContaining({
        requestSchema: expect.anything(),
        responseSchema: expect.anything(),
      }),
    );
    expect(push).toHaveBeenCalledWith("/app/submit/success");
    expect(loadDraft()).toBeNull();
    expect(loadCurrentStep()).toBeNull();

    const stored = loadSuccessSession();
    expect(stored).toMatchObject({
      id: CREATED_ID,
      email: "user@example.com",
      verificationEmail: "skipped",
      step: "sent",
    });
    expect(sessionStorage.getItem(SUCCESS_SESSION_KEY)).not.toBeNull();
    expect(loadDraft()).toBeNull();
    expect(localStorage.getItem(STORAGE_KEYS.draft)).toBeNull();
  });
});
