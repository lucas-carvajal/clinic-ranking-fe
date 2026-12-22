import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), prefetch: vi.fn() }),
}));

import type { ReviewSummary } from "@/lib/contracts/reviews.schema";

import { ReviewsResults } from "./reviews-results";

const reviews: ReviewSummary[] = [
  {
    id: "550e8400-e29b-41d4-a716-446655440001",
    dateTime: "2026-05-07T14:32:11.000Z",
    state: "Bayern",
    city: "München",
    hospital: "Klinikum Mit Kurzfazit",
    specialty: "Innere Medizin",
    totalGrade: 2,
    textReviewSummary: "  Tolles Team und sehr gute Anleitung im Alltag.  ",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440002",
    dateTime: "2026-05-06T14:32:11.000Z",
    state: "Berlin",
    city: "Berlin",
    hospital: "Klinikum Leerzeichen",
    specialty: "Chirurgie",
    totalGrade: 3,
    textReviewSummary: "   ",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440003",
    dateTime: "2026-05-05T14:32:11.000Z",
    state: "Hamburg",
    city: "Hamburg",
    hospital: "Klinikum Ohne Text",
    specialty: "Pädiatrie",
    totalGrade: 2,
    textReviewSummary: null,
  },
];

describe("ReviewsResults", () => {
  it("renders trimmed textReviewSummary verbatim on cards and table rows, and omits the line when null or whitespace-only", () => {
    render(<ReviewsResults data={reviews} />);

    // Mobile cards are rendered as anchor links with href `/app/review/:id`
    const cardWithSummary = screen
      .getAllByRole("link")
      .find((el) => el.getAttribute("href") === `/app/review/${reviews[0].id}`);
    expect(cardWithSummary).toBeDefined();
    expect(
      within(cardWithSummary!).getByText("Tolles Team und sehr gute Anleitung im Alltag."),
    ).toBeInTheDocument();
    expect(cardWithSummary!.querySelector("p")?.textContent).toBe(
      "Tolles Team und sehr gute Anleitung im Alltag.",
    );

    const cardWithWhitespace = screen
      .getAllByRole("link")
      .find((el) => el.getAttribute("href") === `/app/review/${reviews[1].id}`);
    expect(cardWithWhitespace).toBeDefined();
    expect(cardWithWhitespace!.querySelector("p")).toBeNull();

    const cardWithoutText = screen
      .getAllByRole("link")
      .find((el) => el.getAttribute("href") === `/app/review/${reviews[2].id}`);
    expect(cardWithoutText).toBeDefined();
    expect(cardWithoutText!.querySelector("p")).toBeNull();

    // Desktop table rows render the summary verbatim and omit it when null or whitespace-only
    const rowWithSummary = screen.getByRole("link", {
      name: `Bewertung ${reviews[0].hospital}: Details anzeigen`,
    });
    expect(rowWithSummary.querySelector("p")?.textContent).toBe(
      "Tolles Team und sehr gute Anleitung im Alltag.",
    );

    const rowWithWhitespace = screen.getByRole("link", {
      name: `Bewertung ${reviews[1].hospital}: Details anzeigen`,
    });
    expect(rowWithWhitespace.querySelector("p")).toBeNull();

    const rowWithoutText = screen.getByRole("link", {
      name: `Bewertung ${reviews[2].hospital}: Details anzeigen`,
    });
    expect(rowWithoutText.querySelector("p")).toBeNull();
  });
});
