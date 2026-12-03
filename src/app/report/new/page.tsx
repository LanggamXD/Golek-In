import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { NewReportForm } from "@/components/report/new-report-form";

export const metadata: Metadata = {
  title: "Buat Laporan — Golek-In",
};

async function NewReportContent() {
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return <NewReportForm />;
}

function NewReportFallback() {
  return (
    <div className="min-h-screen w-full bg-background flex items-center justify-center px-4">
      <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
    </div>
  );
}

export default function NewReportPage() {
  return (
    <Suspense fallback={<NewReportFallback />}>
      <NewReportContent />
    </Suspense>
  );
}
