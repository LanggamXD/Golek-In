"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function LogoutButton() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function handleLogout() {
    setIsLoading(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.replace("/login");
      router.refresh();
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isLoading}
      className="inline-flex items-center justify-center gap-2 rounded-xl border border-outline bg-surface px-4 py-2.5 text-sm font-semibold font-display text-foreground shadow-sm hover:bg-surface-muted active:scale-[0.98] transition-all duration-150 disabled:opacity-60 disabled:pointer-events-none cursor-pointer"
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin text-primary" />
      ) : (
        <LogOut className="w-4 h-4 text-on-surface-muted" />
      )}
      <span>{isLoading ? "Keluar..." : "Keluar"}</span>
    </button>
  );
}
