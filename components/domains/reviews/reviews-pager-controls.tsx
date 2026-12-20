"use client";

import { PressButton } from "@/components/ui/press-button";
import { computeItems } from "@/lib/domains/reviews/pager/compute-items";

type ReviewsPagerControlsProps = {
  currentPage: number;
  visitedPages: number;
  hasNext: boolean;
  isFetching: boolean;
  onGoToPage: (page: number) => void;
  onNext: () => void;
  onPrev: () => void;
};

const pageButtonClass =
  "h-12 min-w-12 px-3 text-base sm:h-12 sm:min-w-12 sm:px-3 sm:text-base";
const arrowButtonClass = `${pageButtonClass} text-lg sm:text-lg`;

export function ReviewsPagerControls({
  currentPage,
  visitedPages,
  hasNext,
  isFetching,
  onGoToPage,
  onNext,
  onPrev,
}: ReviewsPagerControlsProps) {
  if (visitedPages <= 1 && !hasNext) return null;

  const items = computeItems({ currentPage, visitedPages, hasNext });

  return (
    <nav
      aria-label="Seitennavigation"
      className="mt-8 flex flex-wrap items-center justify-center gap-2"
    >
      <PressButton
        tone="surface"
        className={arrowButtonClass}
        onClick={onPrev}
        disabled={currentPage === 1 || isFetching}
        aria-label="Vorherige Seite"
      >
        ←
      </PressButton>

      {items.map((item, i) =>
        item === "ellipsis" ? (
          <span
            key={`e-${i}`}
            className="text-muted-foreground select-none px-1"
            aria-hidden
          >
            …
          </span>
        ) : (
          <PressButton
            key={`p-${item.page}`}
            tone={item.page === currentPage ? "neutral" : "surface"}
            className={pageButtonClass}
            onClick={() => onGoToPage(item.page)}
            disabled={isFetching && item.page !== currentPage}
            aria-current={item.page === currentPage ? "page" : undefined}
            aria-label={`Seite ${item.page}`}
          >
            {item.page}
          </PressButton>
        ),
      )}

      <PressButton
        tone="surface"
        className={arrowButtonClass}
        onClick={onNext}
        disabled={!hasNext || isFetching}
        aria-label="Nächste Seite"
      >
        →
      </PressButton>
    </nav>
  );
}
