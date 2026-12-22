"use client";

import type { PointerEvent } from "react";
import { MapPin } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ReviewSummary } from "@/lib/contracts/reviews.schema";
import { useReviewsTable } from "@/lib/domains/reviews/table/useReviewsTable";
import { flexRender } from "@/lib/table/createTable";

function releaseCard(event: PointerEvent<HTMLAnchorElement>) {
  delete event.currentTarget.dataset.pressed;
}

function formatReviewDate(iso: string) {
  return new Intl.DateTimeFormat("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(iso));
}

export function ReviewsResults({ data }: Readonly<{ data: ReviewSummary[] }>) {
  const router = useRouter();
  const table = useReviewsTable(data);

  return (
    <>
      <div className="space-y-4 md:hidden">
        {data.map((review) => (
          <Link
            key={review.id}
            href={`/app/review/${review.id}`}
            onPointerDown={(event) => {
              if (event.isPrimary && event.button === 0) {
                event.currentTarget.dataset.pressed = "";
              }
            }}
            onPointerUp={releaseCard}
            onPointerCancel={releaseCard}
            onPointerLeave={releaseCard}
            className="border-border bg-surface-lifted grid grid-cols-[1fr_auto] items-start gap-x-3 rounded-xl border p-4 shadow-sm transition-[background-color,box-shadow,translate,scale] duration-150 ease-out hover:shadow-md data-pressed:bg-background data-pressed:shadow-none data-pressed:inset-shadow-[0_2px_5px_rgb(44_41_37/0.14)] data-pressed:duration-75 motion-safe:data-pressed:translate-y-px motion-safe:data-pressed:scale-[0.99] motion-reduce:transition-none"
          >
            <div className="min-w-0 flex-1 wrap-anywhere">
              <h3 className="line-clamp-2 text-base leading-snug font-semibold hyphens-auto">
                {review.hospital}
              </h3>
              <div className="mt-1.5 text-sm text-foreground-secondary">
                {review.specialty}
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted-foreground">
                <span className="flex min-w-0 items-center gap-1">
                  <MapPin className="size-3.5 shrink-0" aria-hidden />
                  {review.city}
                </span>
                <time dateTime={review.dateTime}>{formatReviewDate(review.dateTime)}</time>
              </div>
            </div>
            <div className="flex min-w-14 shrink-0 flex-col items-center rounded-xl bg-brand-mint/10 px-2 py-2 text-teal-800">
              <span className="text-xs font-medium">Note</span>
              <span className="text-3xl leading-tight font-bold tabular-nums">
                {review.totalGrade}
              </span>
            </div>
            {review.textReviewSummary?.trim() && (
              <p className="border-border/70 text-foreground-secondary col-span-2 mt-3 border-t pt-3 text-sm leading-snug wrap-anywhere">
                {review.textReviewSummary.trim()}
              </p>
            )}
          </Link>
        ))}
      </div>

      <div className="border-border bg-surface-lifted shadow-sm hidden overflow-hidden rounded-md border md:block">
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
              const href = `/app/review/${row.original.id}`;
              return (
                <TableRow
                  key={row.id}
                  className="cursor-pointer"
                  tabIndex={0}
                  role="link"
                  aria-label={`Bewertung ${row.original.hospital}: Details anzeigen`}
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
    </>
  );
}
