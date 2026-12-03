import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginCard } from "@/components/auth/login-card";

export const metadata: Metadata = {
  title: "Masuk — Golek-In",
};

function LoginCardFallback() {
  return (
    <div className="min-h-screen w-full bg-background flex items-center justify-center sm:px-4 sm:py-8">
      <div className="w-full max-w-md min-h-screen sm:min-h-[680px] bg-gradient-to-b from-primary-soft/75 via-surface to-surface sm:rounded-2xl sm:border sm:border-outline sm:shadow-sm px-6 py-8 flex items-center justify-center">
        <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginCardFallback />}>
      <LoginCard />
    </Suspense>
  );
}
