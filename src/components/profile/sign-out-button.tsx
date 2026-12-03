"use client";

import { useTransition } from "react";
import { Loader2, LogOut } from "lucide-react";
import { signOutAction } from "@/app/actions/profile";

interface SignOutButtonProps {
  variant?: "compact" | "full";
}

export function SignOutButton({ variant = "compact" }: SignOutButtonProps) {
  const [isPending, startTransition] = useTransition();

  function handleSignOut() {
    startTransition(async () => {
      await signOutAction();
    });
  }

  if (variant === "full") {
    return (
      <button
        type="button"
        onClick={handleSignOut}
        disabled={isPending}
        aria-busy={isPending}
        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-surface border border-lost-soft text-lost-accent hover:bg-lost-soft/60 active:scale-[0.98] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lost-accent disabled:opacity-60 disabled:pointer-events-none cursor-pointer"
      >
        {isPending ? (
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
        ) : (
          <LogOut className="w-4 h-4 shrink-0" />
        )}
        <span className="font-display text-sm leading-5 font-semibold">
          {isPending ? "Keluar..." : "Keluar"}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={isPending}
      aria-busy={isPending}
      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-lost-accent hover:bg-lost-soft/70 active:scale-95 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lost-accent disabled:opacity-60 disabled:pointer-events-none cursor-pointer"
    >
      {isPending ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
      ) : (
        <LogOut className="w-4 h-4 shrink-0" />
      )}
      <span className="font-display text-xs leading-4 font-semibold">
        {isPending ? "Keluar..." : "Keluar"}
      </span>
    </button>
  );
}
