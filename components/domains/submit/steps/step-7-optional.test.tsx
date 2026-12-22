import { fireEvent, render, screen } from "@testing-library/react";
import { useForm } from "react-hook-form";
import { describe, expect, it } from "vitest";

import { defaultFormState, type ReviewFormState } from "@/lib/domains/submit/schema";

import { Step7Optional } from "./step-7-optional";

function Step7Harness() {
  const form = useForm<ReviewFormState>({ defaultValues: defaultFormState() });
  return <Step7Optional form={form} />;
}

describe("Step7Optional", () => {
  it("keeps the hospital email label exactly", () => {
    render(<Step7Harness />);
    expect(
      screen.getByRole("heading", { name: /Krankenhaus-E-Mail zur Verifikation/ }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /^E-Mail$/ })).not.toBeInTheDocument();
  });

  it("renders required Kurzfazit input with live 0 / 140 counter and optional long review label", () => {
    render(<Step7Harness />);

    const summaryInput = screen.getByLabelText(/Kurzfazit/);
    expect(summaryInput).toHaveAttribute("placeholder", "Deine Erfahrung in einem Satz");
    expect(summaryInput).toHaveAttribute("aria-required", "true");
    expect(screen.getByText("0 / 140")).toBeInTheDocument();

    const longReviewInput = screen.getByLabelText(/Ausführliche Bewertung \(optional\)/);
    expect(longReviewInput).toBeInTheDocument();
  });

  it("updates the live counter in Unicode codepoints and shows visual feedback near and over 140", () => {
    render(<Step7Harness />);
    const summaryInput = screen.getByLabelText(/Kurzfazit/);

    fireEvent.change(summaryInput, { target: { value: "ä".repeat(120) } });
    const approachingCounter = screen.getByText("120 / 140");
    expect(approachingCounter).toHaveClass("text-amber-700");

    fireEvent.change(summaryInput, { target: { value: "ö".repeat(140) } });
    expect(screen.getByText("140 / 140")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    fireEvent.change(summaryInput, { target: { value: "ü".repeat(141) } });
    const overCounter = screen.getByText("141 / 140");
    expect(overCounter).toHaveClass("text-destructive");
    expect(summaryInput).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("140 Zeichen");
  });
});
