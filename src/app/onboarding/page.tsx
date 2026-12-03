import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { OnboardingForm } from "@/components/profile/onboarding-form";

export const metadata: Metadata = {
  title: "Lengkapi Profil — Golek-In",
};

async function OnboardingContent() {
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

  if (profile?.whatsapp?.trim()) {
    redirect("/");
  }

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
    <OnboardingForm
      fullName={fullName}
      email={user.email ?? ""}
      avatarUrl={avatarUrl}
      defaultNim={profile?.nim ?? null}
    />
  );
}

function OnboardingFallback() {
  return (
    <div className="min-h-screen w-full bg-background flex items-center justify-center px-4">
      <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={<OnboardingFallback />}>
      <OnboardingContent />
    </Suspense>
  );
}
