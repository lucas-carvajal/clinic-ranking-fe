import { Check, ChevronDown, RefreshCw, X } from "lucide-react";

import type { ReviewRequest } from "@/lib/contracts/admin.schema";
import {
  buildReviewLifecycle,
  type EmailDetourView,
  type ReviewLifecycleStep,
} from "@/lib/domains/admin/review-request/build-review-lifecycle";
import { cn } from "@/lib/utils";

export const REVIEW_LIFECYCLE_HEADING_ID = "admin-review-lifecycle-heading";

function marker(step: ReviewLifecycleStep) {
  if (step.visual === "done") {
    return (
      <span
        className="flex size-6 items-center justify-center rounded-full bg-[#151515] text-white"
        aria-hidden
      >
        <Check className="size-3.5 stroke-[2.5]" />
      </span>
    );
  }
  if (step.visual === "rejected") {
    return (
      <span
        className="flex size-6 items-center justify-center rounded-full bg-[#7c4a3a] text-white"
        aria-hidden
      >
        <X className="size-3.5 stroke-[2.5]" />
      </span>
    );
  }
  if (step.visual === "current") {
    return (
      <span
        className="flex size-6 items-center justify-center rounded-full border-[1.5px] border-[#151515] bg-white text-[11px] font-semibold tabular-nums text-[#151515]"
        aria-hidden
      >
        {step.number}
      </span>
    );
  }
  return (
    <span
      className="flex size-6 items-center justify-center rounded-full border-[1.5px] border-[#d9ccb6] bg-transparent text-[11px] font-semibold tabular-nums text-[#6f6659]"
      aria-hidden
    >
      {step.number}
    </span>
  );
}

function connectorColor(
  step: ReviewLifecycleStep,
  next: ReviewLifecycleStep,
): string {
  if (next.visual === "rejected") return "#7c4a3a";
  if (step.visual === "done") return "#151515";
  return "#d9ccb6";
}

function EmailDetour({ detour }: { detour: EmailDetourView }) {
  return (
    <div className="mt-2 flex min-w-0 gap-0">
      <span
        className="mt-1 ml-2 h-3 w-3 shrink-0 rounded-bl-sm border-b-[1.5px] border-l-[1.5px] border-[#d9ccb6]"
        aria-hidden
      />
      <div className="min-w-0 pt-0.5">
        {detour.kind === "open" ? (
          <p
            role="note"
            className="inline-flex w-fit max-w-full items-start gap-1.5 rounded-md border border-[#d9c7a8] bg-[#f7eddc] px-2 py-1.5 text-[12px] leading-snug text-[#5b5147]"
          >
            <RefreshCw className="mt-0.5 size-3 shrink-0" aria-hidden />
            <span>
              <strong className="font-semibold">E-Mail fehlt</strong>
              {" · "}
              {detour.reportedLabel}
            </span>
          </p>
        ) : null}
        {detour.kind === "resolved-submitted" ? (
          <p className="flex items-start gap-1.5 text-[12px] leading-snug text-[#6f6659]">
            <Check className="mt-0.5 size-3 shrink-0" aria-hidden />
            <span>{detour.line}</span>
          </p>
        ) : null}
        {detour.kind === "history" ? (
          <details className="group text-[12px] leading-snug text-[#6f6659]">
            <summary className="flex cursor-pointer list-none items-center gap-1.5 [&::-webkit-details-marker]:hidden">
              <RefreshCw className="size-3 shrink-0" aria-hidden />
              <span>{detour.summary}</span>
              <ChevronDown
                className="size-3 shrink-0 opacity-70 transition-transform motion-reduce:transition-none group-open:rotate-180"
                aria-hidden
              />
            </summary>
            <div className="mt-1.5 space-y-0.5 pl-[18px]">
              <p>{detour.reportedLine}</p>
              <p>{detour.resolutionLine}</p>
            </div>
          </details>
        ) : null}
      </div>
    </div>
  );
}

function StepRow({
  step,
  next,
}: {
  step: ReviewLifecycleStep;
  next: ReviewLifecycleStep | undefined;
}) {
  const labelColor =
    step.visual === "rejected"
      ? "text-[#7c4a3a]"
      : step.visual === "upcoming"
        ? "text-[#6f6659]"
        : "text-[#151515]";
  const descriptionColor =
    step.visual === "rejected"
      ? "text-[#7c4a3a]"
      : step.visual === "current" ||
          (step.visual === "done" && step.ariaCurrent)
        ? "font-semibold text-[#151515]"
        : "text-[#6f6659]";

  return (
    <li
      aria-current={step.ariaCurrent ? "step" : undefined}
      className={cn(
        "relative flex gap-3 rounded-lg px-2 py-2.5",
        step.visual === "current" && "bg-[#f7eddc]",
        step.visual === "rejected" && "bg-[#f3ebe4]",
      )}
    >
      <div className="relative flex w-6 shrink-0 justify-center self-stretch">
        <span className="relative z-10">{marker(step)}</span>
        {next ? (
          <span
            className="absolute top-6 bottom-[-20px] left-1/2 z-0 w-px -translate-x-1/2"
            style={{ backgroundColor: connectorColor(step, next) }}
            aria-hidden
          />
        ) : null}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          <p className={cn("text-sm font-semibold tracking-tight", labelColor)}>
            {step.label}
            <span className="sr-only">, {step.srState}</span>
          </p>
          {step.showAktuell ? (
            <span className="rounded-full bg-[#151515] px-1.5 py-0.5 text-[11px] font-semibold leading-none text-white">
              Aktuell
            </span>
          ) : null}
          {step.showOptional ? (
            <span className="text-[11px] font-medium text-[#6f6659]">
              optional
            </span>
          ) : null}
        </div>
        {step.description ? (
          <p className={cn("mt-1 text-[13px] leading-snug", descriptionColor)}>
            {step.description}
          </p>
        ) : null}
        {step.guidance ? (
          <p className="mt-1 text-[13px] leading-snug text-[#6f6659]">
            {step.guidance}
          </p>
        ) : null}
        {step.publishLine ? (
          <p className="mt-1 text-[12px] tabular-nums text-[#6f6659]">
            {step.publishLine}
          </p>
        ) : null}
        {step.createdLine ? (
          <p className="mt-1 text-[12px] tabular-nums text-[#6f6659]">
            {step.createdLine}
          </p>
        ) : null}
        {step.updatedLine ? (
          <p className="mt-0.5 text-[12px] tabular-nums text-[#6f6659]">
            {step.updatedLine}
          </p>
        ) : null}
        {step.emailDetour ? <EmailDetour detour={step.emailDetour} /> : null}
      </div>
    </li>
  );
}

export function AdminReviewLifecycleCard({
  request,
}: Readonly<{ request: ReviewRequest }>) {
  const view = buildReviewLifecycle(request);
  if (!view) return null;

  return (
    <section
      aria-labelledby={REVIEW_LIFECYCLE_HEADING_ID}
      className="border-border bg-surface-lifted mb-6 rounded-lg border p-5 shadow-sm"
    >
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2
          id={REVIEW_LIFECYCLE_HEADING_ID}
          className="text-lg font-semibold tracking-tight"
        >
          Verlauf
        </h2>
        <p className="whitespace-nowrap text-[13px] tabular-nums text-[#6f6659]">
          Schritt {view.currentStepNumber} von {view.totalSteps}
        </p>
      </div>
      <ol>
        {view.steps.map((step, index) => (
          <StepRow key={step.key} step={step} next={view.steps[index + 1]} />
        ))}
      </ol>
    </section>
  );
}
