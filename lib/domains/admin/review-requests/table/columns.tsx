"use client";

import { Mail } from "lucide-react";

import { CopyVerificationLinkButton } from "@/components/domains/admin/review-request/copy-verification-link-button";
import { ReviewRequestStatusBadge } from "@/components/domains/admin/review-requests/review-request-status-badge";
import { isEmailInboxConfirmed } from "@/lib/domains/admin/review-request/is-email-inbox-confirmed";
import { createColumnHelper } from "@/lib/table/createTable";

import type { AdminReviewRequestRow } from "./row";

const helper = createColumnHelper<AdminReviewRequestRow>();

function formatListDate(iso: string) {
  return new Intl.DateTimeFormat("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(iso));
}

function MissingEmailBadge() {
  return (
    <span className="border-border text-foreground mt-1 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs">
      <Mail className="size-3" aria-hidden />
      E-Mail fehlt
    </span>
  );
}

export const adminReviewRequestColumns = [
  helper.accessor("dateTime", {
    header: "Datum",
    cell: ({ getValue }) => formatListDate(getValue()),
  }),
  helper.accessor("requestStatus", {
    header: "Status",
    cell: ({ getValue }) => <ReviewRequestStatusBadge status={getValue()} />,
  }),
  helper.display({
    id: "verification",
    header: "E-Mail",
    cell: ({ row }) => {
      let content;
      if (isEmailInboxConfirmed(row.original.requestStatus)) {
        content = <span className="text-sm font-medium text-blue-800">Bestätigt</span>;
      } else if (row.original.requestStatus === "SUBMITTED") {
        content = <CopyVerificationLinkButton requestId={row.original.id} size="sm" />;
      } else {
        content = <span className="text-muted-foreground text-sm">—</span>;
      }

      return (
        <div className="flex flex-col items-start">
          {content}
          {row.original.hasOpenMissingEmailIssue ? <MissingEmailBadge /> : null}
        </div>
      );
    },
  }),
  helper.accessor("city", {
    header: "Stadt",
    cell: ({ getValue }) => <span className="font-medium">{getValue()}</span>,
  }),
  helper.accessor("specialty", {
    header: "Fachrichtung",
  }),
  helper.accessor("hospital", {
    header: "Krankenhaus",
    cell: ({ row, getValue }) => {
      const summaryText = row.original.textReviewSummary?.trim();
      return (
        <div className="min-w-0 max-w-xs whitespace-normal">
          <div className="text-foreground font-medium">{getValue()}</div>
          {summaryText ? (
            <p className="text-muted-foreground mt-0.5 line-clamp-2 text-xs leading-snug">
              {summaryText}
            </p>
          ) : null}
        </div>
      );
    },
  }),
  helper.accessor("totalGrade", {
    header: "Note",
    cell: ({ getValue }) => (
      <span className="text-brand-mint font-semibold tabular-nums">{getValue()}</span>
    ),
  }),
];
