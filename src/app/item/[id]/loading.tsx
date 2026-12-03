export default function ItemDetailLoading() {
  return (
    <div className="min-h-screen w-full bg-background flex flex-col">
      <div className="hidden md:block sticky top-0 z-30 w-full h-16 bg-surface border-b border-outline" />

      {/* Mobile Top App Bar Skeleton */}
      <header className="md:hidden sticky top-0 z-20 bg-surface/95 border-b border-outline-subtle px-4 py-3 flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-surface-muted animate-pulse" />
        <div className="h-5 w-32 rounded-md bg-surface-muted animate-pulse" />
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 pt-4 md:pt-8 pb-28 md:pb-12 flex flex-col gap-5 md:gap-6 animate-pulse">
        <div className="hidden md:block h-5 w-40 rounded-md bg-surface-muted" />

        <div className="grid grid-cols-1 md:grid-cols-5 gap-5 md:gap-7 items-start">
          {/* Left Column Skeleton */}
          <div className="md:col-span-3 flex flex-col gap-5">
            <div className="w-full aspect-[4/3] rounded-2xl bg-surface-muted border border-outline" />
            <div className="hidden md:flex flex-col gap-3 rounded-2xl bg-surface border border-outline p-5">
              <div className="h-5 w-44 rounded-md bg-surface-muted" />
              <div className="h-4 w-full rounded-md bg-surface-muted" />
              <div className="h-4 w-5/6 rounded-md bg-surface-muted" />
            </div>
          </div>

          {/* Right Column Skeleton */}
          <aside className="md:col-span-2 flex flex-col gap-5">
            <div className="rounded-2xl bg-surface border border-outline p-4 md:p-5 flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <div className="h-6 w-20 rounded-full bg-surface-muted" />
                <div className="h-6 w-24 rounded-full bg-surface-muted" />
              </div>
              <div className="h-7 w-4/5 rounded-md bg-surface-muted" />
              <div className="flex flex-col gap-2.5 pt-2 border-t border-outline-subtle">
                <div className="h-4 w-3/4 rounded-md bg-surface-muted" />
                <div className="h-4 w-2/3 rounded-md bg-surface-muted" />
              </div>
              <div className="h-16 w-full rounded-xl bg-surface-muted" />
              <div className="hidden md:block h-12 w-full rounded-xl bg-surface-muted" />
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
