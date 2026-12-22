import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), prefetch: vi.fn() }),
}));

import type { ReviewSummary } from "@/lib/contracts/reviews.schema";

import { ReviewsResults } from "./reviews-results";

const LONG_LEGACY_SNIPPET =
  "Sehr kollegiale Atmosphäre auf der Station mit strukturiertem Onboarding, regelmäßigen Fortbildungen und einer verlässlichen Dienstplanung über das ganze Jahr hinweg.";

const reviews: ReviewSummary[] = [
  {
    id: "550e8400-e29b-41d4-a716-446655440001",
    dateTime: "2026-05-07T14:32:11.000Z",
    state: "Bayern",
    city: "München",
    hospital: "Klinikum Mit Kurzfazit",
    specialty: "Innere Medizin",
    totalGrade: 2,
    textReviewSummary: "Tolles Team und sehr gute Anleitung im Alltag.",
    textReviewSnippet: null,
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440002",
    dateTime: "2026-05-06T14:32:11.000Z",
    state: "Berlin",
    city: "Berlin",
    hospital: "Klinikum Legacy Snippet",
    specialty: "Chirurgie",
    totalGrade: 3,
    textReviewSummary: null,
    textReviewSnippet: LONG_LEGACY_SNIPPET,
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
    textReviewSnippet: null,
  },
];

describe("ReviewsResults", () => {
  it("shows textReviewSummary on card, falls back to word-boundary truncated textReviewSnippet when textReviewSummary is null, and omits line when both are null", () => {
    render(<ReviewsResults data={reviews} />);

    // Mobile cards are rendered as anchor links with href `/app/review/:id`
    const cardWithSummary = screen
      .getAllByRole("link")
      .find((el) => el.getAttribute("href") === `/app/review/${reviews[0].id}`);
    expect(cardWithSummary).toBeDefined();
    expect(
      within(cardWithSummary!).getByText("Tolles Team und sehr gute Anleitung im Alltag."),
    ).toBeInTheDocument();

    const cardWithLegacySnippet = screen
      .getAllByRole("link")
      .find((el) => el.getAttribute("href") === `/app/review/${reviews[1].id}`);
    expect(cardWithLegacySnippet).toBeDefined();
    const expectedTruncated =
      "Sehr kollegiale Atmosphäre auf der Station mit strukturiertem Onboarding, regelmäßigen Fortbildungen und einer verlässlichen Dienstplanung…";
    expect(within(cardWithLegacySnippet!).getByText(expectedTruncated)).toBeInTheDocument();
    expect(Array.from(expectedTruncated).length).toBeLessThanOrEqual(140);

    const cardWithoutText = screen
      .getAllByRole("link")
      .find((el) => el.getAttribute("href") === `/app/review/${reviews[2].id}`);
    expect(cardWithoutText).toBeDefined();
    expect(cardWithoutText!.querySelector("p")).toBeNull();

    // Desktop table rows also display the preview cleanly
    expect(
      screen.getAllByText("Tolles Team und sehr gute Anleitung im Alltag."),
    ).toHaveLength(2);
    expect(screen.getAllByText(expectedTruncated)).toHaveLength(2);
  });
});
