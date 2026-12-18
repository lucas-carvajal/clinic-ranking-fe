"use client";

import { ChevronDown, Info } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { resolveVerificationEmailIssue } from "@/app/(admin)/admin/(protected)/review-request/[id]/verification-email-issue-actions";
import { Button } from "@/components/ui/button";
import {
  buildModerationProgress,
  type ModerationProgressSource,
  type ProgressEmailDetour,
  type ProgressStep,
  type ProgressStepPalette,
} from "@/lib/domains/admin/review-request/build-moderation-progress";
import { cn } from "@/lib/utils";

const DONE_PALETTE_CLASSES: Record<ProgressStepPalette, string> = {
  sand: "bg-[#fdf6e7] border-[#e6c88e] text-[#8f5b10]",
  slate: "bg-[#f0f3fa] border-[#b8c4e3] text-[#3d4e80]",
  petrol: "bg-[#edf5f7] border-[#9cc4d1] text-[#164e63]",
  forest: "bg-[#ebf6ef] border-[#9fd1b6] text-[#195d3a]",
  rejected: "bg-[#fbeeed] border-[#b45349] text-[#8f3b32]",
};

const ACTIVE_PALETTE_CLASSES: Record<ProgressStepPalette, string> = {
  sand: "bg-[#fdf6e7] border-[#c98a2e] text-[#8f5b10] shadow-[inset_0_-2.5px_0_0_#c98a2e]",
  slate:
    "bg-[#f0f3fa] border-[#5a6ea8] text-[#3d4e80] shadow-[inset_0_-2.5px_0_0_#5a6ea8]",
  petrol:
    "bg-[#edf5f7] border-[#256d85] text-[#164e63] shadow-[inset_0_-2.5px_0_0_#256d85]",
  forest:
    "bg-[#ebf6ef] border-[#227a4d] text-[#195d3a] shadow-[inset_0_-2.5px_0_0_#227a4d]",
  rejected:
    "bg-[#fbeeed] border-[#b45349] text-[#8f3b32] shadow-[inset_0_-2.5px_0_0_#b45349]",
};

const INSTRUCTION_TEXT_CLASSES: Record<ProgressStepPalette, string> = {
  sand: "text-[#8f5b10]",
  slate: "text-[#3d4e80]",
  petrol: "text-[#164e63]",
  forest: "text-[#195d3a]",
  rejected: "text-[#8f3b32]",
};

function stepClasses(step: ProgressStep): string {
  if (step.visual === "active") return ACTIVE_PALETTE_CLASSES[step.palette];
  if (step.visual === "done") return DONE_PALETTE_CLASSES[step.palette];
  return "bg-white border-[#e5e0d5] text-[rgba(21,21,21,0.60)]";
}

function DetourBranch({
  reviewRequestId,
  detour,
}: {
  reviewRequestId: string;
  detour: ProgressEmailDetour;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleResolve = (issueId: string) => {
    setError(null);
    startTransition(async () => {
      const result = await resolveVerificationEmailIssue(reviewRequestId, issueId);
      if (result.kind === "error") {
        setError(
          "Das hat leider nicht geklappt. Die Meldung ist noch offen. Bitte versuch es gleich noch einmal.",
        );
        return;
      }
      router.refresh();
    });
  };

  return (
    <div className="mt-3 flex min-w-0 items-start sm:mt-0 sm:gap-1">
      <svg
        width={22}
        height={28}
        viewBox="0 0 22 28"
        fill="none"
        aria-hidden="true"
        className="ml-[14px] hidden shrink-0 sm:block"
      >
        <path
          d="M1 0 V14 Q1 22 9 22 H21"
          stroke={detour.strokeColor}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>

      <div
        className={cn(
          "min-w-0 flex-1",
          detour.kind === "open" ? "sm:pt-2" : "sm:pt-[9px]",
        )}
      >
        {detour.kind === "open" ? (
          <>
            <div
              role="note"
              className="w-fit max-w-full rounded-lg border border-[#e5b869] bg-[#fef9ec] px-3.5 py-2.5 text-[13px] leading-snug"
            >
              <p className="flex items-start gap-[7px] font-semibold text-[#92400e]">
                <span
                  className="mt-[5px] size-[7px] shrink-0 rounded-full bg-[#d97706]"
                  aria-hidden="true"
                />
                <span>{detour.headerLine}</span>
              </p>
              <p className="mt-1 pl-[14px] text-[#3a332a]">
                <strong className="font-semibold text-[#92400e]">
                  Du bist dran:
                </strong>{" "}
                Neuen Link erzeugen und per Hand an den Nutzer schicken
              </p>
            </div>
            <div className="mt-2.5">
              <Button
                type="button"
                variant="outline"
                className="h-8 rounded-full border-[#92400e]/45 bg-white px-3 text-xs font-medium text-[#7c3d12] shadow-none hover:bg-[#fef9ec] hover:text-[#7c3d12]"
                disabled={pending}
                onClick={() => handleResolve(detour.issueId)}
              >
                {pending ? "Wird gespeichert…" : "✓ Als erledigt markieren"}
              </Button>
            </div>
            {error ? (
              <p
                className="text-destructive mt-2.5 flex items-start gap-2 text-xs"
                role="alert"
              >
                <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </p>
            ) : null}
          </>
        ) : null}

        {detour.kind === "resolved-submitted" ? (
          <p className="inline-flex w-fit max-w-full items-center rounded-full border border-[#e6c88e] bg-[#fdf6e7] px-2.5 py-[3px] text-[12px] leading-snug font-medium text-[#8f5b10]">
            {detour.pillText}
          </p>
        ) : null}

        {detour.kind === "history" ? (
          <details className="group">
            <summary className="inline-flex w-fit max-w-full cursor-pointer list-none items-center gap-1 rounded-full border border-[#e6c88e] bg-[#fdf6e7] px-2.5 py-[3px] text-[12px] leading-snug font-medium text-[#8f5b10] [&::-webkit-details-marker]:hidden">
              <span>{detour.summaryText}</span>
              <ChevronDown
                className="size-3.5 shrink-0 transition-transform motion-reduce:transition-none group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <p className="mt-1.5 text-[12px] leading-snug text-[rgba(21,21,21,0.64)]">
              {detour.detailsText}
            </p>
          </details>
        ) : null}
      </div>
    </div>
  );
}

export function ModerationProgressStrip({
  reviewRequestId,
  source,
}: Readonly<{
  reviewRequestId: string;
  source: ModerationProgressSource;
}>) {
  const view = buildModerationProgress(source);
  if (!view) return null;

  const isFiveStep = view.steps.length === 5;

  return (
    <div>
      <ol
        aria-label="Fortschritt"
        className={cn(
          "mt-4 grid grid-cols-2 gap-2",
          isFiveStep ? "sm:grid-cols-5" : "sm:grid-cols-4",
        )}
      >
        {view.steps.map((step, index) => (
          <li
            key={step.key}
            aria-current={step.ariaCurrent ? "step" : undefined}
            className={cn(
              "min-w-0 rounded-[6px] border px-3 py-2.5",
              stepClasses(step),
              isFiveStep && index === 4 && "col-span-2 sm:col-span-1",
            )}
          >
            <div className="mb-[3px] text-[11px] leading-tight font-semibold tracking-[0.05em] uppercase">
              {step.eyebrow}
            </div>
            <div
              className={cn(
                "text-[13px] leading-snug",
                step.visual === "active" ? "font-semibold" : "font-medium",
              )}
            >
              {step.label}
            </div>
          </li>
        ))}
      </ol>

      {view.detour ? (
        <DetourBranch reviewRequestId={reviewRequestId} detour={view.detour} />
      ) : null}

      {view.instruction ? (
        <p className="mt-4 text-[14px] leading-snug">
          <strong
            className={cn(
              "font-semibold",
              INSTRUCTION_TEXT_CLASSES[view.instruction.palette],
            )}
          >
            {view.instruction.bold}
          </strong>
          <span className="text-[rgba(21,21,21,0.64)]">
            {" — "}
            {view.instruction.helper}
          </span>
        </p>
      ) : null}
    </div>
  );
}

export function ModerationProgressStripSkeleton() {
  return (
    <div
      className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4"
      aria-hidden="true"
    >
      {Array.from({ length: 4 }, (_, index) => (
        <div
          key={index}
          className="rounded-[6px] border border-[#e5e0d5] bg-white px-3 py-2.5"
        >
          <div className="mb-[5px] h-3 w-16 animate-pulse rounded bg-[#e5e0d5]/70 motion-reduce:animate-none" />
          <div className="h-4 w-24 animate-pulse rounded bg-[#e5e0d5]/70 motion-reduce:animate-none" />
        </div>
      ))}
    </div>
  );
}
