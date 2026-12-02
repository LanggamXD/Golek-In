export default function HomePage() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl bg-surface border border-outline p-6 shadow-sm text-center space-y-4">
        <div className="inline-flex items-center justify-center rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-on-primary-soft font-display">
          Campus Lost &amp; Found
        </div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-primary">
          Golek-In Setup Ready
        </h1>
        <p className="text-sm text-on-surface-muted">
          Ilang digolek i, Nemu di balekne — Pondasi aplikasi siap digunakan.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          <span className="rounded-full bg-lost-soft px-3 py-1 text-xs font-semibold text-on-lost-soft font-display">
            Hilang
          </span>
          <span className="rounded-full bg-found-soft px-3 py-1 text-xs font-semibold text-on-found-soft font-display">
            Temuan
          </span>
          <span className="rounded-full bg-returned-soft px-3 py-1 text-xs font-semibold text-on-returned-soft font-display">
            Sudah Kembali
          </span>
        </div>
      </div>
    </main>
  );
}
