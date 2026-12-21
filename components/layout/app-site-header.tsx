"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { PressButton } from "@/components/ui/press-button";
import { useReviewsListHref } from "@/lib/domains/reviews/pager/reviews-pager-context";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/app/reviews", label: "Alle Bewertungen" },
  { href: "/app/ranking", label: "Das Ranking" },
  { href: "/app/feedback", label: "Feedback" },
] as const;

function isHeaderNavPath(path: string): boolean {
  return navLinks.some(({ href }) => path === href || path.startsWith(`${href}/`));
}

function NavLink({
  href,
  label,
  onSelect,
}: {
  href: string;
  label: string;
  onSelect?: () => void;
}) {
  const pathname = usePathname();
  const listHref = useReviewsListHref();
  const returningToList = href === "/app/reviews" && pathname.startsWith("/app/review/");
  const active = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={returningToList ? listHref : href}
      onClick={onSelect}
      aria-current={active ? "page" : undefined}
      transitionTypes={!active && isHeaderNavPath(pathname) ? ["header-nav"] : undefined}
      className={cn(
        "relative block w-fit select-none motion-safe:transition-[color,transform] motion-safe:duration-150 motion-safe:ease-out active:translate-y-[1.5px] active:scale-[0.95] active:duration-75",
        onSelect ? "mx-auto text-3xl font-bold" : "text-base font-medium",
        active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
      )}
    >
      {label}
      <span
        aria-hidden="true"
        className={cn(
          "absolute -bottom-1 left-0 h-0.5 w-full bg-foreground motion-safe:transition-opacity motion-safe:duration-200",
          active ? "opacity-100" : "opacity-0",
        )}
      />
    </Link>
  );
}

const HEART_PULSE_MS = 600;

export function AppSiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [heartPulsing, setHeartPulsing] = useState(false);
  const pulseClearRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevPathnameRef = useRef<string | null>(null);
  const prevMobileOpenRef = useRef<boolean | null>(null);

  /** Toggle pulse class briefly so CSS `@keyframes` re-run (Svelte Navbar parity); avoids hydrate issues from a permanently-mounted animation class. */
  const pulseHeart = useCallback(() => {
    if (pulseClearRef.current) clearTimeout(pulseClearRef.current);
    setHeartPulsing(true);
    pulseClearRef.current = setTimeout(() => {
      setHeartPulsing(false);
      pulseClearRef.current = null;
    }, HEART_PULSE_MS);
  }, []);

  useEffect(() => {
    // Defer so the linter allows it and the pulse runs after first paint / hydration settles.
    const id = window.setTimeout(() => {
      pulseHeart();
    }, 0);
    return () => {
      window.clearTimeout(id);
      if (pulseClearRef.current) clearTimeout(pulseClearRef.current);
    };
  }, [pulseHeart]);

  /** Pulse when switching between main header destinations (reviews / ranking / feedback). */
  useEffect(() => {
    if (prevPathnameRef.current === null) {
      prevPathnameRef.current = pathname;
      return;
    }
    if (prevPathnameRef.current === pathname) return;
    const previous = prevPathnameRef.current;
    prevPathnameRef.current = pathname;
    if (isHeaderNavPath(previous) && isHeaderNavPath(pathname)) {
      pulseHeart();
    }
  }, [pathname, pulseHeart]);

  /** Pulse when the mobile sandwich menu opens or closes. */
  useEffect(() => {
    if (prevMobileOpenRef.current === null) {
      prevMobileOpenRef.current = mobileOpen;
      return;
    }
    if (prevMobileOpenRef.current !== mobileOpen) {
      prevMobileOpenRef.current = mobileOpen;
      pulseHeart();
    }
  }, [mobileOpen, pulseHeart]);

  return (
    <>
      <header
        className="border-border bg-background/95 fixed inset-x-0 top-0 z-50 border-b backdrop-blur-sm"
        style={{ viewTransitionName: "site-header" }}
      >
        <nav
          aria-label="Hauptnavigation"
          className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
        >
          <div className="flex items-center gap-10">
            <Link
              href="/"
              className="text-foreground flex items-center gap-2 text-xl font-bold"
              onClick={pulseHeart}
            >
              <span
                className={cn("text-2xl", heartPulsing && "heart-pulse")}
                aria-hidden
              >
                ❤️
              </span>
            </Link>
            <div className="hidden items-center gap-10 md:flex">
              {navLinks.map(({ href, label }) => (
                <NavLink key={href} href={href} label={label} />
              ))}
            </div>
          </div>
          <div className="hidden md:block">
            <PressButton href="/app/submit" size="md">
              Bewerten
            </PressButton>
          </div>
          <button
            type="button"
            className="text-foreground hover:bg-muted md:hidden rounded-lg p-2 transition"
            aria-label={mobileOpen ? "Menü schließen" : "Menü öffnen"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? (
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            )}
          </button>
        </nav>
      </header>

      {mobileOpen ? (
        <nav
          aria-label="Mobile Navigation"
          className="bg-background fixed inset-x-0 top-16 bottom-0 z-40 flex flex-col items-center overflow-y-auto overscroll-contain px-6 py-4 md:hidden"
        >
          <div className="my-auto max-w-sm shrink-0 space-y-[clamp(1rem,5dvh,2.5rem)]">
            {navLinks.map(({ href, label }) => (
              <NavLink
                key={href}
                href={href}
                label={label}
                onSelect={() => setMobileOpen(false)}
              />
            ))}
            <hr className="border-border border-t" />
            <div onClick={() => setMobileOpen(false)}>
              <PressButton
                href="/app/submit"
                className="h-14 w-full text-lg"
              >
                Bewerten
              </PressButton>
            </div>
          </div>
        </nav>
      ) : null}

      <div className="h-16 shrink-0" aria-hidden />
    </>
  );
}
