import { REVIEW_SUMMARY_MAX_LENGTH, countUnicodeChars } from "@/lib/contracts/submit.schema";

/**
 * Truncates text to at most `maxChars` Unicode codepoints, cutting cleanly at
 * a word boundary when possible and appending a single ellipsis (`…`).
 * Whitespace is normalized so multi-line legacy snippets read cleanly as a preview.
 */
export function truncateAtWordBoundary(
  value: string,
  maxChars: number = REVIEW_SUMMARY_MAX_LENGTH,
): string {
  const normalized = value.trim().replace(/\s+/g, " ");
  if (normalized === "") return "";

  const chars = Array.from(normalized);
  if (chars.length <= maxChars) {
    return normalized;
  }

  // Reserve 1 codepoint for the trailing ellipsis so the visible result stays within maxChars.
  const budget = Math.max(1, maxChars - 1);
  const candidate = chars.slice(0, budget).join("");
  const lastSpace = candidate.lastIndexOf(" ");

  const cut = lastSpace > 0 ? candidate.slice(0, lastSpace) : candidate;
  const cleaned = cut.replace(/[,;:\-–—….\s]+$/, "");
  return `${cleaned || candidate}…`;
}

/**
 * Resolves the preview line shown on public review list cards and rows:
 * 1. Prefer `textReviewSummary` when present and non-empty.
 * 2. Fall back to `textReviewSnippet` for legacy reviews, truncated at a word boundary
 *    to ~140 characters with an ellipsis (`…`) if longer.
 * 3. Return `null` when neither is present so the line is omitted cleanly.
 */
export function getReviewPreviewText(review: {
  textReviewSummary?: string | null;
  textReviewSnippet?: string | null;
}): string | null {
  const summary = review.textReviewSummary?.trim();
  if (summary && countUnicodeChars(summary) > 0) {
    return summary;
  }

  const snippet = review.textReviewSnippet?.trim();
  if (snippet && countUnicodeChars(snippet) > 0) {
    return truncateAtWordBoundary(snippet, REVIEW_SUMMARY_MAX_LENGTH);
  }

  return null;
}
