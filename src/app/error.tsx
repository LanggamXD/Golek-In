"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error("Application error boundary:", error);
  }, [error]);

  return (
    <div className="min-h-screen w-full bg-background flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl bg-surface border border-outline shadow-sm p-6 sm:p-8 flex flex-col items-center text-center gap-5">
        <div className="w-14 h-14 rounded-2xl bg-lost-soft text-lost-accent flex items-center justify-center">
          <AlertTriangle className="w-7 h-7" aria-hidden="true" />
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="font-display text-xs leading-4 font-bold uppercase tracking-wider text-lost-accent">
            Terjadi Gangguan
          </span>
          <h1 className="font-display text-xl leading-7 tracking-[-0.2px] font-bold text-foreground">
            Gagal Memuat Halaman
          </h1>
          <p className="text-sm leading-5 text-on-surface-muted text-pretty">
            Koneksi ke server sedang bermasalah atau terjadi kendala sementara. Silakan coba muat ulang.
          </p>
        </div>

        <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => reset()}
            className="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary text-on-primary font-display text-sm leading-5 font-semibold shadow-sm hover:opacity-95 active:scale-[0.98] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Coba Lagi</span>
          </button>

          <Link
            href="/"
            className="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-surface border border-outline text-foreground font-display text-sm leading-5 font-semibold hover:bg-surface-muted active:scale-[0.98] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Beranda</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
