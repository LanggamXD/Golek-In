"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Plus, User } from "lucide-react";
import { UserAvatar } from "@/components/profile/user-avatar";

interface AppNavProps {
  avatarUrl?: string | null;
  fullName?: string | null;
}

export function AppNav({ avatarUrl = null, fullName = "Profil" }: AppNavProps) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isProfile = pathname === "/profile";

  return (
    <>
      {/* Desktop Sticky Top Navbar (>= 768px) */}
      <header className="hidden md:block sticky top-0 z-30 w-full bg-surface border-b border-outline">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <svg
              width="32"
              height="32"
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <rect width="32" height="32" rx="10" fill="#2563EB" />
              <circle
                cx="14.5"
                cy="14.5"
                r="5.5"
                stroke="#FFFFFF"
                strokeWidth="2.5"
              />
              <path
                d="M18.5 18.5L23 23"
                stroke="#FFFFFF"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="14.5" cy="14.5" r="1.75" fill="#FFFFFF" />
            </svg>
            <span className="font-display text-xl leading-7 tracking-[-0.3px] font-bold text-foreground">
              Golek-In
            </span>
          </Link>

          <nav aria-label="Navigasi utama" className="flex items-center gap-5">
            <Link
              href="/"
              aria-current={isHome ? "page" : undefined}
              className={`font-display text-sm leading-5 font-semibold px-2.5 py-1.5 rounded-lg transition-colors duration-150 ${
                isHome
                  ? "text-primary"
                  : "text-on-surface-muted hover:text-foreground"
              }`}
            >
              Beranda
            </Link>

            <Link
              href="/profile"
              aria-current={isProfile ? "page" : undefined}
              className={`inline-flex items-center gap-2 font-display text-sm leading-5 font-semibold px-2.5 py-1.5 rounded-lg transition-colors duration-150 ${
                isProfile
                  ? "text-primary"
                  : "text-on-surface-muted hover:text-foreground"
              }`}
            >
              <UserAvatar
                avatarUrl={avatarUrl}
                fullName={fullName ?? "Profil"}
                sizeClassName="w-7 h-7"
                sizes="28px"
              />
              <span>Profil</span>
            </Link>

            <Link
              href="/report/new"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-on-primary font-display text-sm leading-5 font-semibold shadow-sm hover:opacity-95 active:scale-[0.98] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              <span>+ Buat Laporan</span>
            </Link>
          </nav>
        </div>
      </header>

      {/* Mobile Fixed Bottom Navigation Bar (< 768px) */}
      <nav
        aria-label="Navigasi utama"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-surface border-t border-outline px-6 py-2 shadow-lg"
      >
        <div className="max-w-md mx-auto grid grid-cols-3 items-end">
          <Link
            href="/"
            aria-current={isHome ? "page" : undefined}
            className={`flex flex-col items-center justify-center gap-1 py-1 transition-colors duration-150 ${
              isHome
                ? "text-primary"
                : "text-on-surface-muted hover:text-foreground"
            }`}
          >
            <Home className="w-6 h-6" strokeWidth={isHome ? 2.25 : 1.75} />
            <span className="font-display text-[11px] leading-[14px] font-semibold">
              Beranda
            </span>
          </Link>

          <div className="flex flex-col items-center justify-center gap-1">
            <Link
              href="/report/new"
              aria-label="Lapor barang hilang atau temuan"
              className="-mt-7 inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary text-on-primary shadow-lg ring-4 ring-surface hover:opacity-95 active:scale-95 transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Plus className="w-7 h-7" strokeWidth={2.25} />
            </Link>
            <span className="font-display text-[11px] leading-[14px] font-semibold text-on-surface-muted">
              Lapor
            </span>
          </div>

          <Link
            href="/profile"
            aria-current={isProfile ? "page" : undefined}
            className={`flex flex-col items-center justify-center gap-1 py-1 transition-colors duration-150 ${
              isProfile
                ? "text-primary"
                : "text-on-surface-muted hover:text-foreground"
            }`}
          >
            <User className="w-6 h-6" strokeWidth={isProfile ? 2.25 : 1.75} />
            <span className="font-display text-[11px] leading-[14px] font-semibold">
              Profil
            </span>
          </Link>
        </div>
      </nav>
    </>
  );
}
