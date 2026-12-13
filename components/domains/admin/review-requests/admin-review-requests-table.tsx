"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { TriangleAlert } from "lucide-react";
import { useLayoutEffect, useMemo } from "react";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { OffsetPagination } from "@/lib/contracts/pagination.schema";
import {
  adminReviewRequestsUrlNeedsCoercion,
  buildAdminReviewRequestsHref,
  type AdminReviewRequestsUrlParams,
} from "@/lib/domains/admin/review-requests/review-requests-url";
import type { AdminReviewRequestRow } from "@/lib/domains/admin/review-requests/table/row";
import { useAdminReviewRequestsTable } from "@/lib/domains/admin/review-requests/table/use-admin-review-requests-table";
import { formatAnfragenCount } from "@/lib/domains/admin/verification-email-issues/format-issue-datetime";
import { flexRender } from "@/lib/table/createTable";
import { cn } from "@/lib/utils";

type AdminReviewRequestsTableProps = {
  rows: AdminReviewRequestRow[];
  pagination: OffsetPagination;
  urlParams: AdminReviewRequestsUrlParams;
  missingEmailIssueCount: number;
};

export function AdminReviewRequestsTable({
  rows,
  pagination,
  urlParams,
  missingEmailIssueCount,
}: Readonly<AdminReviewRequestsTableProps>) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const table = useAdminReviewRequestsTable(rows);

  const urlKey = searchParams.toString();
  const needsCoercion = useMemo(() => {
    const sp = new URLSearchParams(urlKey);
    return adminReviewRequestsUrlNeedsCoercion(sp, urlParams);
  }, [urlKey, urlParams]);

  useLayoutEffect(() => {
    if (needsCoercion) {
      router.replace(buildAdminReviewRequestsHref(urlParams), { scroll: false });
    }
  }, [needsCoercion, router, urlParams]);

  const goToPage = (page: number) => {
    router.push(
      buildAdminReviewRequestsHref({
        page,
        pageSize: urlParams.pageSize,
        missingEmail: urlParams.missingEmail,
      }),
    );
  };

  const showPager = pagination.totalPages > 1 || pagination.hasNext || pagination.hasPrev;
  const allCount = pagination.totalItems;
  const filteredEmpty = urlParams.missingEmail && rows.length === 0;

  return (
    <div className="text-foreground max-w-7xl">
      <nav className="text-muted-foreground mb-4 text-sm">
        <Link href="/admin" className="hover:text-foreground underline-offset-4 hover:underline">
          Admin
        </Link>
        <span className="px-2" aria-hidden>
          /
        </span>
        <span className="text-foreground">Bewertungsanfragen</span>
      </nav>

      <header className="mb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Bewertungsanfragen</h1>
            <p className="text-muted-foreground mt-1 text-sm">
              {urlParams.missingEmail
                ? `E-Mail fehlt · ${formatAnfragenCount(missingEmailIssueCount)}`
                : `Offene Anfragen · Seite ${pagination.page} von ${Math.max(pagination.totalPages, 1)}`}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <FilterChip
              href={buildAdminReviewRequestsHref({
                page: 1,
                pageSize: urlParams.pageSize,
                missingEmail: false,
              })}
              active={!urlParams.missingEmail}
              label={`Alle ${allCount}`}
            />
            <FilterChip
              href={buildAdminReviewRequestsHref({
                page: 1,
                pageSize: urlParams.pageSize,
                missingEmail: true,
              })}
              active={urlParams.missingEmail}
              label={`E-Mail fehlt ${missingEmailIssueCount}`}
            />
          </div>
        </div>
      </header>

      <div className="border-border mb-4 flex items-start gap-3 rounded-xl border bg-foreground/[0.04] px-4 py-3 text-sm leading-relaxed">
        <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
        <p>
          <strong>Link kopieren</strong> erzeugt einen neuen Link. Der Link, den wir per E-Mail
          geschickt haben, funktioniert danach nicht mehr.
        </p>
      </div>

      {filteredEmpty ? (
        <p className="text-muted-foreground py-8 text-center">
          Niemand hat gemeldet, dass die E-Mail fehlt.
        </p>
      ) : rows.length === 0 ? (
        <p className="text-muted-foreground py-8 text-center">Keine offenen Anfragen.</p>
      ) : (
        <div className="border-border bg-surface-lifted overflow-hidden rounded-md border shadow-sm">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.map((row) => {
                const href = `/admin/review-request/${row.original.id}`;
                return (
                  <TableRow
                    key={row.id}
                    className="cursor-pointer"
                    tabIndex={0}
                    role="link"
                    aria-label={`Anfrage ${row.original.hospital}: Details`}
                    onClick={() => router.push(href)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        router.push(href);
                      }
                    }}
                    onMouseEnter={() => router.prefetch(href)}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {showPager && !filteredEmpty ? (
        <nav
          aria-label="Seitennavigation"
          className="mt-8 flex flex-wrap items-center justify-center gap-2"
        >
          <Button
            type="button"
            variant="outline"
            className="h-10 min-w-10 bg-surface-lifted"
            onClick={() => goToPage(pagination.page - 1)}
            disabled={!pagination.hasPrev}
            aria-label="Vorherige Seite"
          >
            ←
          </Button>
          <span className="text-muted-foreground px-2 text-sm tabular-nums">
            {pagination.page} / {Math.max(pagination.totalPages, 1)}
          </span>
          <Button
            type="button"
            variant="outline"
            className="h-10 min-w-10 bg-surface-lifted"
            onClick={() => goToPage(pagination.page + 1)}
            disabled={!pagination.hasNext}
            aria-label="Nächste Seite"
          >
            →
          </Button>
        </nav>
      ) : null}
    </div>
  );
}

function FilterChip({
  href,
  active,
  label,
}: {
  href: string;
  active: boolean;
  label: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex h-9 items-center rounded-full border px-3 text-sm tabular-nums",
        active
          ? "bg-foreground text-background border-foreground"
          : "border-border bg-transparent text-foreground",
      )}
    >
      {label}
    </Link>
  );
}
