import { FeedGridSkeleton } from "@/components/HomeFeed";

export default function HomeLoading() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="hidden md:block sticky top-0 z-30 w-full h-16 bg-surface border-b border-outline" />

      <header className="md:hidden sticky top-0 z-20 bg-background/95 border-b border-outline-subtle px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-surface-muted animate-pulse" />
          <div className="h-5 w-24 rounded-md bg-surface-muted animate-pulse" />
        </div>
        <div className="w-9 h-9 rounded-full bg-surface-muted animate-pulse" />
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 pt-4 md:pt-8 pb-28 md:pb-12 flex flex-col gap-6 md:gap-8">
        <div className="flex flex-col gap-3.5 animate-pulse">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="h-12 flex-1 rounded-xl bg-surface border border-outline" />
            <div className="grid grid-cols-2 md:flex gap-2.5">
              <div className="h-12 md:w-36 rounded-xl bg-surface border border-outline" />
              <div className="h-12 md:w-36 rounded-xl bg-surface border border-outline" />
            </div>
          </div>
          <div className="flex gap-2 overflow-hidden">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-9 w-24 shrink-0 rounded-full bg-surface border border-outline"
              />
            ))}
          </div>
        </div>

        <FeedGridSkeleton />
      </main>
    </div>
  );
}
