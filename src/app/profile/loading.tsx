export default function ProfileLoading() {
  return (
    <div className="min-h-screen w-full bg-background flex flex-col">
      <div className="hidden md:block sticky top-0 z-30 w-full h-16 bg-surface border-b border-outline" />

      <header className="md:hidden sticky top-0 z-20 bg-background/95 px-4 pt-4 pb-3 flex items-center border-b border-outline-subtle">
        <div className="h-6 w-20 rounded-md bg-surface-muted animate-pulse" />
      </header>

      <main className="flex-1 w-full max-w-md md:max-w-5xl mx-auto px-4 md:px-6 pt-5 md:pt-8 pb-28 md:pb-12 animate-pulse">
        <div className="flex flex-col gap-6 md:grid md:grid-cols-[minmax(0,35fr)_minmax(0,65fr)] md:gap-8 md:items-start">
          {/* Left Column Skeleton */}
          <div className="flex flex-col gap-5">
            <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-outline flex flex-col gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-full bg-surface-muted shrink-0" />
                <div className="flex-1 flex flex-col gap-2">
                  <div className="h-4 w-3/4 rounded-md bg-surface-muted" />
                  <div className="h-3 w-1/2 rounded-md bg-surface-muted" />
                </div>
              </div>
              <div className="pt-2 border-t border-outline-subtle">
                <div className="h-10 w-full rounded-xl bg-surface-muted" />
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="h-5 w-36 rounded-md bg-surface-muted" />
              <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-outline flex flex-col gap-4">
                <div className="h-11 w-full rounded-xl bg-surface-muted" />
                <div className="h-11 w-full rounded-xl bg-surface-muted" />
                <div className="h-11 w-full rounded-xl bg-surface-muted" />
              </div>
            </div>
          </div>

          {/* Right Column Skeleton */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="h-5 w-44 rounded-md bg-surface-muted" />
              <div className="h-4 w-16 rounded-md bg-surface-muted" />
            </div>
            <div className="flex flex-col gap-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-24 w-full rounded-2xl bg-surface border border-outline"
                />
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
