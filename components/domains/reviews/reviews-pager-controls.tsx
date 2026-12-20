"use client";

import { useState } from "react";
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

const neutral = {
  fill: "var(--foreground)",
  shadow: "#565656",
  surface: "var(--surface-lifted)",
};

const previews = [
  { name: "Graphit", fill: "#393a40", shadow: "#222329", surface: "#f0f0f2" },
  { name: "Espresso", fill: "#503c32", shadow: "#32241d", surface: "#fbf3e7" },
  { name: "Petrol", fill: "#176861", shadow: "#0d4541", surface: "#eaf6f3" },
];

export function ReviewsPagerControls(props: ReviewsPagerControlsProps) {
  if (props.visitedPages <= 1 && !props.hasNext) return null;

  return (
    <div className="mt-8">
      <nav aria-label="Seitennavigation">
        <PagerRow {...props} palette={neutral} />
      </nav>
      {process.env.NODE_ENV === "development" && (
        <div className="mt-8 flex flex-wrap justify-center gap-8">
          {previews.map((palette) => (
            <PagerPreview key={palette.name} palette={palette} />
          ))}
        </div>
      )}
    </div>
  );
}

function PagerPreview({ palette }: { palette: (typeof previews)[number] }) {
  const [page, setPage] = useState(1);
  return (
    <div role="group" aria-label={palette.name}>
      <PagerRow
        palette={palette}
        currentPage={page}
        visitedPages={2}
        hasNext={page === 1}
        isFetching={false}
        onGoToPage={setPage}
        onPrev={() => setPage(1)}
        onNext={() => setPage(2)}
      />
      <p className="mt-3 text-center text-sm text-muted-foreground">
        {palette.name}
      </p>
    </div>
  );
}

function PagerRow({
  palette,
  currentPage,
  visitedPages,
  hasNext,
  isFetching,
  onGoToPage,
  onNext,
  onPrev,
}: ReviewsPagerControlsProps & { palette: typeof neutral }) {
  const items = computeItems({ currentPage, visitedPages, hasNext });

  const base =
    "h-12 min-w-12 px-3 text-base sm:h-12 sm:min-w-12 sm:px-3 sm:text-base";
  const inactive = `${base} text-[color:var(--pager-ink)] active:text-white`;
  const arrow = {
    fillColor: palette.surface,
    shadowColor: palette.shadow,
    className: `${inactive} text-lg sm:text-lg`,
  };

  return (
    <div
      className="flex flex-wrap items-center justify-center gap-2"
      style={{ "--pager-ink": palette.fill } as React.CSSProperties}
    >
      <PressButton
        {...arrow}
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
            fillColor={
              item.page === currentPage ? palette.fill : palette.surface
            }
            shadowColor={palette.shadow}
            className={item.page === currentPage ? base : inactive}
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
        {...arrow}
        onClick={onNext}
        disabled={!hasNext || isFetching}
        aria-label="Nächste Seite"
      >
        →
      </PressButton>
    </div>
  );
}
