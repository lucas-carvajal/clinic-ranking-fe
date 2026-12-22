import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mutate = vi.fn();

vi.mock("@/lib/domains/submit/use-submit-review", () => ({
  useSubmitReview: () => ({
    mutate,
    isPending: false,
    isError: false,
  }),
}));

vi.mock("@/lib/domains/options/hooks", () => ({
  useStates: () => ({ data: { data: [] } }),
  useCities: () => ({ data: { data: [] } }),
  useHospitals: () => ({ data: { data: [] } }),
  useSpecialties: () => ({ data: { data: [] } }),
}));

import { saveCurrentStep, saveDraft } from "@/lib/domains/submit/persistence";
import { defaultFormState, type ReviewFormState } from "@/lib/domains/submit/schema";

import { SubmitForm } from "./submit-form";

function renderSubmitForm() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <SubmitForm />
    </QueryClientProvider>,
  );
}

function seedReadyStep7Draft(overrides: Partial<ReviewFormState> = {}) {
  saveDraft({
    ...defaultFormState(),
    state: "Bayern",
    city: "München",
    hospital: "Klinikum A",
    specialty: "Innere Medizin",
    gradeTheoreticalKnowledge: 2,
    gradePracticalKnowledge: 2,
    gradeAtmosphere: 2,
    gradeFacilities: 2,
    gradeWorkingConditions: 2,
    gradeFamilyFriendliness: 2,
    totalGrade: 2,
    email: "nutzer@example.com",
    acceptedTerms: true,
    textReviewSummary: "",
    textReviewTraining: "",
    ...overrides,
  });
  saveCurrentStep(7);
}

describe("SubmitForm — Kurzfazit & optional Ausführliche Bewertung", () => {
  beforeEach(() => {
    localStorage.clear();
    mutate.mockReset();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it("shows required Kurzfazit with live 0 / 140 counter and rejects empty or whitespace-only input", async () => {
    const user = userEvent.setup();
    seedReadyStep7Draft();

    renderSubmitForm();

    const summaryInput = screen.getByLabelText(/Kurzfazit/);
    expect(summaryInput).toHaveAttribute("placeholder", "Deine Erfahrung in einem Satz");
    expect(screen.getByText("0 / 140")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Abschicken" }));
    expect(mutate).not.toHaveBeenCalled();
    expect(screen.getByText("Bitte gib ein Kurzfazit ein.")).toBeInTheDocument();

    fireEvent.change(summaryInput, { target: { value: "     " } });
    expect(screen.getByText("5 / 140")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Abschicken" }));
    expect(mutate).not.toHaveBeenCalled();
    expect(screen.getByText("Bitte gib ein Kurzfazit ein.")).toBeInTheDocument();
  });

  it("rejects Kurzfazit longer than 140 characters", async () => {
    const user = userEvent.setup();
    seedReadyStep7Draft();

    renderSubmitForm();

    const summaryInput = screen.getByLabelText(/Kurzfazit/);
    fireEvent.change(summaryInput, { target: { value: "ä".repeat(141) } });
    expect(screen.getByText("141 / 140")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Abschicken" }));
    expect(mutate).not.toHaveBeenCalled();
    expect(
      screen.getByText("Das Kurzfazit darf maximal 140 Zeichen lang sein."),
    ).toBeInTheDocument();
  });

  it("accepts 140 German umlaut characters with empty Ausführliche Bewertung (optional)", async () => {
    const user = userEvent.setup();
    seedReadyStep7Draft();

    renderSubmitForm();

    const umlaut140 = "äöüßÄÖÜ".repeat(20);
    expect(Array.from(umlaut140).length).toBe(140);

    const summaryInput = screen.getByLabelText(/Kurzfazit/);
    const longReviewInput = screen.getByLabelText(/Ausführliche Bewertung \(optional\)/);
    expect(longReviewInput).toHaveValue("");

    fireEvent.change(summaryInput, { target: { value: umlaut140 } });
    expect(screen.getByText("140 / 140")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Abschicken" }));

    expect(mutate).toHaveBeenCalledTimes(1);
    expect(mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        textReviewSummary: umlaut140,
        textReviewTraining: "",
      }),
    );
  });
});
