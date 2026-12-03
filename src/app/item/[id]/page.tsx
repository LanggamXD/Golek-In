import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, MapPin, Tag } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { CategoryPlaceholder } from "@/components/CategoryPlaceholder";

export const metadata: Metadata = {
  title: "Detail Barang — Golek-In",
};

interface ItemDetailPageProps {
  params: Promise<{ id: string }>;
}

async function ItemDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: report, error } = await supabase
    .from("reports")
    .select(
      "id, type, title, category, location, event_date, description, image_url, status, created_at"
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Failed to fetch report detail:", error);
    return (
      <div className="min-h-screen w-full bg-background flex items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl bg-surface border border-outline p-6 shadow-sm text-center flex flex-col items-center gap-4">
          <h1 className="font-display text-lg font-bold text-foreground">
            Gagal Memuat Laporan
          </h1>
          <p className="text-sm text-on-surface-muted">
            Terjadi kesalahan saat mengambil data laporan dari server.
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-primary text-on-primary font-display text-sm font-semibold hover:opacity-95 transition-opacity"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </div>
    );
  }

  if (!report) {
    notFound();
  }

  const isLost = report.type === "lost";

  return (
    <div className="min-h-screen w-full bg-background md:py-8 md:px-4">
      <div className="min-h-screen md:min-h-0 w-full max-w-md md:max-w-xl mx-auto bg-background md:bg-surface md:rounded-2xl md:border md:border-outline md:shadow-sm flex flex-col">
        <header className="sticky top-0 z-20 bg-surface border-b border-outline px-4 md:px-6 py-3 flex items-center gap-3 md:rounded-t-2xl">
          <Link
            href="/"
            aria-label="Kembali ke Beranda"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full text-foreground hover:bg-surface-muted active:scale-95 transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-display text-lg leading-6 tracking-[-0.1px] font-bold text-foreground">
            Detail Laporan
          </h1>
        </header>

        <main className="flex-1 p-4 md:p-6 flex flex-col gap-5">
          <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-outline bg-surface-muted">
            {report.image_url ? (
              <Image
                src={report.image_url}
                alt={report.title}
                fill
                sizes="(max-width: 768px) 100vw, 576px"
                className="object-cover"
                priority
              />
            ) : (
              <CategoryPlaceholder
                category={report.category}
                className="w-full h-full"
                iconClassName="w-14 h-14"
                showLabel
              />
            )}
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full font-display text-xs leading-4 font-semibold ${
                  isLost
                    ? "bg-lost-soft text-on-lost-soft"
                    : "bg-found-soft text-on-found-soft"
                }`}
              >
                {isLost ? "Barang Hilang" : "Barang Temuan"}
              </span>
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full font-display text-xs leading-4 font-semibold ${
                  report.status === "resolved"
                    ? "bg-returned-soft text-on-returned-soft"
                    : "bg-surface-muted text-on-surface-muted"
                }`}
              >
                {report.status === "resolved" ? "Sudah Kembali" : "Aktif"}
              </span>
            </div>

            <h2 className="font-display text-xl leading-7 font-bold text-foreground">
              {report.title}
            </h2>

            <div className="flex flex-col gap-1.5 text-sm text-on-surface-muted">
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-primary shrink-0" />
                <span>{report.category}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary shrink-0" />
                <span>{report.location}</span>
              </div>
            </div>

            <p className="text-sm leading-6 text-foreground whitespace-pre-line pt-2 border-t border-outline-subtle">
              {report.description}
            </p>
          </div>

          <div className="pt-2">
            <Link
              href="/"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-primary text-on-primary font-display text-sm leading-5 font-semibold shadow-sm hover:opacity-95 active:scale-[0.98] transition-all duration-150"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Beranda</span>
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}

function ItemDetailFallback() {
  return (
    <div className="min-h-screen w-full bg-background flex items-center justify-center px-4">
      <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
    </div>
  );
}

export default function ItemDetailPage({ params }: ItemDetailPageProps) {
  return (
    <Suspense fallback={<ItemDetailFallback />}>
      <ItemDetailContent params={params} />
    </Suspense>
  );
}
