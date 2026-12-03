"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertCircle, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function LoginCard() {
  const searchParams = useSearchParams();
  const hasAuthError = searchParams.get("error") === "auth_failed";

  const [isLoading, setIsLoading] = useState(false);
  const [oauthError, setOauthError] = useState<string | null>(null);

  const errorMessage =
    oauthError ??
    (hasAuthError
      ? "Gagal masuk dengan Google. Silakan coba lagi."
      : null);

  async function handleGoogleLogin() {
    setIsLoading(true);
    setOauthError(null);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        setOauthError("Tidak dapat menghubungkan ke Google. Silakan coba lagi.");
        setIsLoading(false);
      }
    } catch {
      setOauthError("Terjadi kesalahan saat memulai proses masuk.");
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen w-full bg-background flex items-center justify-center sm:px-4 sm:py-8">
      <div className="w-full max-w-md min-h-screen sm:min-h-[680px] bg-gradient-to-b from-primary-soft/75 via-surface to-surface sm:rounded-2xl sm:border sm:border-outline sm:shadow-sm px-6 py-8 flex flex-col justify-between">
        {/* Top spacer for vertical balance */}
        <div aria-hidden="true" className="h-8" />

        {/* Centered Brand & Sign-In Action */}
        <main className="flex flex-col items-center text-center gap-6">
          {/* 1. Centered minimalist geometric brand logo in primary blue */}
          <div className="flex flex-col items-center gap-4">
            <div
              className="w-16 h-16 rounded-[20px] bg-primary flex items-center justify-center shadow-md"
              aria-hidden="true"
            >
              <svg
                className="w-9 h-9 text-on-primary"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
                <circle cx="11" cy="11" r="2.2" fill="currentColor" stroke="none" />
              </svg>
            </div>

            {/* 2. Bold app title & tagline */}
            <div className="flex flex-col items-center gap-1">
              <h1 className="font-display text-[28px] leading-[36px] tracking-[-0.25px] font-bold text-foreground">
                Golek-In
              </h1>
              <p className="font-display text-sm leading-5 font-semibold text-primary">
                Ilang digolek i, Nemu di balekne.
              </p>
            </div>
          </div>

          {/* 3. Short helper subtitle */}
          <p className="text-sm leading-5 text-on-surface-muted max-w-xs text-pretty">
            Temukan dan laporkan barang hilang di lingkungan kampus dengan cepat.
          </p>

          {/* Error banner if auth_failed or OAuth trigger failed */}
          {errorMessage && (
            <div
              role="alert"
              className="w-full rounded-xl bg-lost-soft border border-lost-accent/20 px-4 py-3 text-left flex items-center gap-2.5 text-on-lost-soft"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-lost-accent" />
              <p className="text-xs leading-4 font-medium">{errorMessage}</p>
            </div>
          )}

          {/* 4. Single prominent full-width Google Sign-In button */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={isLoading}
            aria-busy={isLoading}
            className="w-full inline-flex items-center justify-center gap-3 px-5 py-4 rounded-2xl bg-surface border border-outline shadow-sm hover:bg-surface-muted/60 active:scale-[0.98] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-60 disabled:pointer-events-none cursor-pointer"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 shrink-0 animate-spin text-primary" />
            ) : (
              <svg
                className="w-5 h-5 shrink-0"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.54-5.17 3.54-8.97z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                />
              </svg>
            )}
            <span className="font-display text-sm leading-5 font-semibold text-foreground">
              {isLoading ? "Menghubungkan..." : "Masuk dengan Google"}
            </span>
          </button>
        </main>

        {/* 5. Minimalist footer text at the bottom */}
        <footer className="pt-6 text-center">
          <p className="text-xs leading-4 text-on-surface-muted max-w-xs mx-auto text-pretty">
            Khusus civitas akademika. Masuk untuk mulai mencari atau melapor.
          </p>
        </footer>
      </div>
    </div>
  );
}
