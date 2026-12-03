import type { Metadata } from "next";
import { LogoutButton } from "@/components/auth/logout-button";

export const metadata: Metadata = {
  title: "Onboarding — Golek-In",
};

export default function OnboardingPage() {
  return (
    <main className="min-h-screen w-full bg-background flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md rounded-2xl bg-surface border border-outline p-6 shadow-sm text-center space-y-5">
        <div className="inline-flex items-center justify-center rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-on-primary-soft font-display">
          Lengkapi Profil
        </div>
        <h1 className="font-display text-xl font-bold text-foreground">
          Onboarding Page (Milestone 3)
        </h1>
        <p className="text-sm text-on-surface-muted">
          Halaman placeholder sementara untuk menguji alur redirect autentikasi
          sebelum form WhatsApp &amp; NIM dibuat.
        </p>
        <div className="pt-1">
          <LogoutButton />
        </div>
      </div>
    </main>
  );
}
