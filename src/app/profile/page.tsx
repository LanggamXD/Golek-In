import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { ClipboardList } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { AppNav } from "@/components/AppNav";
import { UserAvatar } from "@/components/profile/user-avatar";
import { ProfileContactForm } from "@/components/profile/profile-contact-form";
import { SignOutButton } from "@/components/profile/sign-out-button";

export const metadata: Metadata = {
  title: "Profil — Golek-In",
};

async function ProfileContent() {
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, avatar_url, whatsapp, nim")
    .eq("id", user.id)
    .maybeSingle();

  const fullName =
    profile?.full_name ??
    (typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : null) ??
    (typeof user.user_metadata?.name === "string"
      ? user.user_metadata.name
      : null) ??
    "Pengguna Golek-In";

  const avatarUrl =
    profile?.avatar_url ??
    (typeof user.user_metadata?.avatar_url === "string"
      ? user.user_metadata.avatar_url
      : null) ??
    (typeof user.user_metadata?.picture === "string"
      ? user.user_metadata.picture
      : null);

  return (
    <div className="min-h-screen w-full bg-background flex flex-col">
      <AppNav avatarUrl={avatarUrl} fullName={fullName} />

      {/* Mobile Top Header (< 768px) */}
      <header className="md:hidden sticky top-0 z-20 bg-background/95 backdrop-blur-sm px-4 pt-4 pb-3 flex items-center justify-between border-b border-outline-subtle">
        <h1 className="font-display text-xl leading-7 tracking-[-0.2px] font-bold text-foreground">
          Profil
        </h1>
        <SignOutButton variant="compact" />
      </header>

      <main className="flex-1 w-full max-w-md md:max-w-5xl mx-auto px-4 md:px-6 pt-5 md:pt-8 pb-28 md:pb-12">
        <div className="flex flex-col gap-6 md:grid md:grid-cols-[minmax(0,35fr)_minmax(0,65fr)] md:gap-8 md:items-start">
          {/* Left Column (~35% on desktop): Identity + Contact Form + Sign Out */}
          <div className="flex flex-col gap-5">
            {/* Read-only Google Identity Card */}
            <section
              aria-label="Identitas pengguna"
              className="flex flex-col gap-4 p-4 sm:p-5 rounded-2xl bg-surface border border-outline shadow-sm"
            >
              <div className="flex items-center gap-3.5">
                <UserAvatar
                  avatarUrl={avatarUrl}
                  fullName={fullName}
                  sizeClassName="w-14 h-14"
                  sizes="56px"
                />
                <div className="min-w-0 flex-1 flex flex-col gap-0.5">
                  <h2 className="font-display text-base leading-[22px] font-semibold text-foreground truncate">
                    {fullName}
                  </h2>
                  <p className="text-xs leading-4 text-on-surface-muted truncate">
                    {user.email ?? ""}
                  </p>
                </div>
              </div>

              <div className="hidden md:block pt-2 border-t border-outline-subtle">
                <SignOutButton variant="full" />
              </div>
            </section>

            {/* Editable Contact Information */}
            <section aria-labelledby="section-contact" className="flex flex-col gap-3">
              <h2
                id="section-contact"
                className="font-display text-lg leading-6 tracking-[-0.1px] font-bold text-foreground"
              >
                Informasi Kontak
              </h2>
              <ProfileContactForm
                defaultWhatsapp={profile?.whatsapp ?? ""}
                defaultNim={profile?.nim ?? ""}
              />
            </section>
          </div>

          {/* Right Column (~65% on desktop): Report History Placeholder */}
          <section aria-labelledby="section-history" className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2
                id="section-history"
                className="font-display text-lg leading-6 tracking-[-0.1px] font-bold text-foreground"
              >
                Riwayat Laporan Saya
              </h2>
            </div>

            <div className="rounded-2xl bg-surface border border-outline shadow-sm p-8 text-center flex flex-col items-center justify-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-surface-muted flex items-center justify-center text-on-surface-muted">
                <ClipboardList className="w-6 h-6" />
              </div>
              <p className="text-sm leading-5 text-on-surface-muted max-w-sm text-pretty">
                Riwayat laporan akan tampil setelah fitur laporan dibuat di
                Milestone 4 &amp; 6.
              </p>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

function ProfileFallback() {
  return (
    <div className="min-h-screen w-full bg-background flex items-center justify-center px-4">
      <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfileFallback />}>
      <ProfileContent />
    </Suspense>
  );
}
