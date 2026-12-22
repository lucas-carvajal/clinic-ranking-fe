import { describe, expect, it } from "vitest";

import {
  getReviewPreviewText,
  truncateAtWordBoundary,
} from "@/lib/domains/reviews/review-preview-text";

describe("truncateAtWordBoundary", () => {
  it("returns short strings normalized without ellipsis", () => {
    expect(truncateAtWordBoundary("  Gute   Weiterbildung\nim Team.  ", 140)).toBe(
      "Gute Weiterbildung im Team.",
    );
  });

  it("truncates long text at a word boundary with a single ellipsis within maxChars", () => {
    const longSnippet =
      "Sehr kollegiale Atmosphäre auf der Station mit strukturiertem Onboarding, regelmäßigen Fortbildungen und einer verlässlichen Dienstplanung über das ganze Jahr hinweg.";
    const result = truncateAtWordBoundary(longSnippet, 140);

    expect(Array.from(result).length).toBeLessThanOrEqual(140);
    expect(result.endsWith("…")).toBe(true);
    // Must not cut in the middle of a word
    expect(result).toBe(
      "Sehr kollegiale Atmosphäre auf der Station mit strukturiertem Onboarding, regelmäßigen Fortbildungen und einer verlässlichen Dienstplanung…",
    );
  });

  it("handles a single long token without spaces", () => {
    const token = "ä".repeat(160);
    const result = truncateAtWordBoundary(token, 140);
    expect(Array.from(result).length).toBe(140);
    expect(result.endsWith("…")).toBe(true);
  });
});

describe("getReviewPreviewText", () => {
  it("prefers non-empty textReviewSummary over textReviewSnippet", () => {
    expect(
      getReviewPreviewText({
        textReviewSummary: "  Klare Einarbeitung und gutes Team. ",
        textReviewSnippet: "Sollte nicht verwendet werden.",
      }),
    ).toBe("Klare Einarbeitung und gutes Team.");
  });

  it("falls back to truncated textReviewSnippet when textReviewSummary is null or whitespace", () => {
    const snippet =
      "Sehr gute Weiterbildung mit vielen praktischen Eingriffen, hilfsbereiten Oberärzten, wöchentlichen Fallbesprechungen und einer insgesamt wirklich angenehmen Stimmung im Haus.";
    const preview = getReviewPreviewText({
      textReviewSummary: null,
      textReviewSnippet: snippet,
    });

    expect(preview).not.toBeNull();
    expect(preview?.endsWith("…")).toBe(true);
    expect(Array.from(preview ?? "").length).toBeLessThanOrEqual(140);

    expect(
      getReviewPreviewText({
        textReviewSummary: "   ",
        textReviewSnippet: "Kurzer Legacy-Text",
      }),
    ).toBe("Kurzer Legacy-Text");
  });

  it("returns null when both textReviewSummary and textReviewSnippet are null or empty", () => {
    expect(
      getReviewPreviewText({ textReviewSummary: null, textReviewSnippet: null }),
    ).toBeNull();
    expect(
      getReviewPreviewText({ textReviewSummary: "", textReviewSnippet: "   " }),
    ).toBeNull();
    expect(getReviewPreviewText({})).toBeNull();
  });
});
