"use client";

import Link from "next/link";
import { useReviewsListHref } from "@/lib/domains/reviews/pager/reviews-pager-context";

export function ReviewsListLink({
  href,
  children,
}: {
  href?: string;
  children: React.ReactNode;
}) {
  const listHref = useReviewsListHref();
  return (
    <Link
      href={href ?? listHref}
      className="hover:text-foreground underline-offset-4 hover:underline"
    >
      {children}
    </Link>
  );
}
