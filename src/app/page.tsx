import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { AppNav } from "@/components/AppNav";

async function HomeNav() {
  await connection();

  let fullName: string | null = null;
  let avatarUrl: string | null = null;

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, avatar_url")
        .eq("id", user.id)
        .maybeSingle();

      fullName =
        profile?.full_name ??
        (typeof user.user_metadata?.full_name === "string"
          ? user.user_metadata.full_name
          : null) ??
        "Profil";

      avatarUrl =
        profile?.avatar_url ??
        (typeof user.user_metadata?.avatar_url === "string"
          ? user.user_metadata.avatar_url
          : null) ??
        (typeof user.user_metadata?.picture === "string"
          ? user.user_metadata.picture
          : null);
    }
  } catch {
    // Fallback to default AppNav when Supabase env vars are not configured yet
  }

  return <AppNav avatarUrl={avatarUrl} fullName={fullName} />;
}

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Suspense fallback={<AppNav />}>
        <HomeNav />
      </Suspense>

      <main className="flex-1 flex items-center justify-center px-4 pb-28 md:pb-12">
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
    </div>
  );
}
