"use client";

import { Check, Info, Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { resolveVerificationEmailIssue } from "@/app/(admin)/admin/(protected)/review-request/[id]/verification-email-issue-actions";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { VerificationEmailIssue } from "@/lib/contracts/admin.schema";
import { formatIssueDateTime } from "@/lib/domains/admin/verification-email-issues/format-issue-datetime";

type VerificationEmailIssueNoteProps = {
  reviewRequestId: string;
  issue: VerificationEmailIssue;
};

export function VerificationEmailIssueNote({
  reviewRequestId,
  issue,
}: VerificationEmailIssueNoteProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const isOpen = issue.resolvedAt === null;

  const markDone = () => {
    setError(null);
    startTransition(async () => {
      const result = await resolveVerificationEmailIssue(reviewRequestId, issue.id);
      if (result.kind === "error") {
        setError(
          "Das hat leider nicht geklappt. Die Meldung ist noch offen. Bitte versuch es gleich noch einmal.",
        );
        return;
      }
      router.refresh();
    });
  };

  if (isOpen) {
    const reported = formatIssueDateTime(issue.reportedAt);
    return (
      <div className="border-border mt-4 rounded-xl border bg-foreground/[0.04] px-4 py-3 text-sm leading-relaxed">
        <div className="flex items-start gap-3">
          <Mail className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>
            <strong>E-Mail fehlt:</strong> Die Person hat
            {reported ? ` am ${reported.date} um ${reported.time}` : ""} gemeldet, dass keine
            E-Mail angekommen ist, und bestätigt, dass diese Adresse stimmt.
          </p>
        </div>
        <div className="mt-3">
          <Button
            type="button"
            variant="outline"
            className="h-9 rounded-full"
            disabled={pending}
            onClick={markDone}
          >
            {pending ? (
              <span className="inline-flex items-center gap-2">
                <Spinner size="sm" className="border-muted-foreground border-t-muted-foreground" />
                Wird gespeichert…
              </span>
            ) : (
              "✓ Als erledigt markieren"
            )}
          </Button>
        </div>
        {error ? (
          <p className="mt-3 flex items-start gap-2 text-sm" role="alert">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
            {error}
          </p>
        ) : null}
      </div>
    );
  }

  const resolved = issue.resolvedAt ? formatIssueDateTime(issue.resolvedAt) : null;
  let doneCopy = <strong>Erledigt</strong>;
  if (resolved && issue.resolvedBy) {
    doneCopy = (
      <>
        <strong>Erledigt</strong>
        {` · von ${issue.resolvedBy} am ${resolved.date} um ${resolved.time}`}
      </>
    );
  } else if (resolved) {
    doneCopy = (
      <>
        <strong>Erledigt</strong>
        {` · am ${resolved.date} um ${resolved.time}`}
      </>
    );
  }

  return (
    <div className="border-border mt-4 rounded-xl border bg-foreground/[0.04] px-4 py-3 text-sm leading-relaxed">
      <div className="text-muted-foreground flex items-start gap-3">
        <Check className="mt-0.5 size-4 shrink-0" aria-hidden />
        <p>{doneCopy}</p>
      </div>
    </div>
  );
}
