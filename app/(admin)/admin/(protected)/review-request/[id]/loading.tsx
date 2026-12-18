import { ModerationProgressStripSkeleton } from "@/components/domains/admin/review-request/moderation-progress-strip";

export default function AdminReviewRequestDetailLoading() {
  return (
    <div role="status" aria-live="polite" className="mx-auto w-full max-w-4xl">
      <span className="sr-only">Lade Bewertungsanfrage…</span>
      <div className="mb-4 h-4 w-52 animate-pulse rounded bg-[#e5e0d5]/70 motion-reduce:animate-none" />
      <section
        aria-hidden="true"
        className="mb-6 overflow-hidden rounded-lg border border-[#e7d9c3] bg-white"
      >
        <div className="bg-[#fbf9f4] p-6">
          <div className="h-6 w-28 animate-pulse rounded bg-[#e5e0d5]/70 motion-reduce:animate-none" />
          <div className="mt-2 h-4 w-72 max-w-full animate-pulse rounded bg-[#e5e0d5]/70 motion-reduce:animate-none" />
          <ModerationProgressStripSkeleton />
          <div className="mt-4 h-4 w-80 max-w-full animate-pulse rounded bg-[#e5e0d5]/70 motion-reduce:animate-none" />
        </div>
        <div className="border-t border-[#e7d9c3] bg-white p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <div className="h-3.5 w-16 animate-pulse rounded bg-[#e5e0d5]/70 motion-reduce:animate-none" />
              <div className="h-4 w-44 animate-pulse rounded bg-[#e5e0d5]/70 motion-reduce:animate-none" />
            </div>
            <div className="space-y-2">
              <div className="h-3.5 w-36 animate-pulse rounded bg-[#e5e0d5]/70 motion-reduce:animate-none" />
              <div className="h-4 w-28 animate-pulse rounded bg-[#e5e0d5]/70 motion-reduce:animate-none" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
