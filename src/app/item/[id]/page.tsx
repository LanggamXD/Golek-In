import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  MapPin,
  Settings,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { normalizeWhatsapp } from "@/lib/validators/profile";
import { AppNav } from "@/components/AppNav";
import { CategoryPlaceholder } from "@/components/CategoryPlaceholder";
import { UserAvatar } from "@/components/profile/user-avatar";

export const metadata: Metadata = {
  title: "Detail Barang — Golek-In",
};

interface ItemDetailPageProps {
  params: Promise<{ id: string }>;
}

const uuidSchema = z.string().uuid();

const EVENT_DATE_FORMATTER = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Asia/Jakarta",
});

function formatEventDateWib(dateString: string): string {
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) {
    return "-";
  }
  return `${EVENT_DATE_FORMATTER.format(parsed).replace(".", ":")} WIB`;
}

function WhiteWhatsAppIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={`${className} shrink-0`}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.172.109-1.891-.125-.438-.141-1-.328-1.719-.641-3.031-1.313-5-4.375-5.156-4.578-.156-.203-1.234-1.641-1.234-3.125s.781-2.219 1.063-2.531c.281-.313.609-.391.813-.391.203 0 .406 0 .578.016.188.016.438-.078.688.516.25.609.859 2.094.938 2.25.078.156.125.344.031.547-.094.203-.141.328-.297.5-.156.172-.313.391-.453.516-.156.141-.313.297-.141.594.172.297.766 1.266 1.641 2.047 1.125 1 2.078 1.313 2.375 1.469.297.156.469.125.641-.078.172-.203.75-.875.953-1.172.203-.297.406-.25.688-.156.281.094 1.781.844 2.094 1 .313.156.516.234.594.359.078.125.078.734-.172 1.438z" />
    </svg>
  );
}

interface SmartActionButtonProps {
  isOwner: boolean;
  isResolved: boolean;
  whatsappHref: string | null;
}

function SmartActionButton({
  isOwner,
  isResolved,
  whatsappHref,
}: SmartActionButtonProps) {
  if (isOwner) {
    return (
      <Link
        href="/profile"
        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-primary text-on-primary font-display text-sm leading-5 font-semibold shadow-sm hover:opacity-95 active:scale-[0.98] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        <Settings className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Kelola Laporan di Profil</span>
      </Link>
    );
  }

  if (isResolved) {
    return (
      <button
        type="button"
        disabled
        aria-disabled="true"
        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-surface-muted text-on-surface-muted border border-outline font-display text-sm leading-5 font-semibold cursor-not-allowed"
      >
        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Barang Sudah Kembali</span>
      </button>
    );
  }

  if (!whatsappHref) {
    return (
      <button
        type="button"
        disabled
        aria-disabled="true"
        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-surface-muted text-on-surface-muted border border-outline font-display text-sm leading-5 font-semibold cursor-not-allowed"
      >
        <span>Nomor WhatsApp Tidak Tersedia</span>
      </button>
    );
  }

  return (
    <a
      href={whatsappHref}
      target="_blank"
      rel="noopener noreferrer"
      className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-xl bg-whatsapp text-on-primary font-display text-sm leading-5 font-semibold shadow-sm hover:opacity-95 active:scale-[0.98] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-whatsapp focus-visible:ring-offset-2"
    >
      <WhiteWhatsAppIcon className="w-5 h-5" />
      <span>Hubungi via WhatsApp</span>
    </a>
  );
}

async function ItemDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;

  if (!uuidSchema.safeParse(id).success) {
    notFound();
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [{ data: currentProfile }, { data: report, error }] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name, avatar_url")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("reports")
      .select(
        "id, user_id, type, title, category, location, event_date, description, image_url, status, created_at, profiles(full_name, avatar_url, nim)"
      )
      .eq("id", id)
      .maybeSingle(),
  ]);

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
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary font-display text-sm font-semibold hover:opacity-95 transition-opacity"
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

  const currentFullName =
    currentProfile?.full_name ??
    (typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : null) ??
    "Profil";

  const currentAvatarUrl =
    currentProfile?.avatar_url ??
    (typeof user.user_metadata?.avatar_url === "string"
      ? user.user_metadata.avatar_url
      : null) ??
    (typeof user.user_metadata?.picture === "string"
      ? user.user_metadata.picture
      : null);

  const reporterProfile = Array.isArray(report.profiles)
    ? report.profiles[0]
    : report.profiles;

  const reporterName =
    reporterProfile?.full_name?.trim() || "Mahasiswa Kampus";
  const reporterAvatarUrl = reporterProfile?.avatar_url ?? null;
  const reporterNim = reporterProfile?.nim?.trim() || null;

  const isLost = report.type === "lost";
  const isResolved = report.status === "resolved";
  const isOwner = report.user_id === user.id;
  const typeLabel = isLost ? "Barang Hilang" : "Barang Temuan";
  const formattedEventDate = formatEventDateWib(report.event_date);

  // Minimize sensitive data exposure: only query & construct the wa.me link
  // when the caller is authenticated, the report is active, and not the owner.
  let whatsappHref: string | null = null;
  if (user && report.status === "active" && !isOwner) {
    const { data: contactProfile } = await supabase
      .from("profiles")
      .select("whatsapp")
      .eq("id", report.user_id)
      .maybeSingle();

    const normalizedWa = normalizeWhatsapp(
      contactProfile?.whatsapp ?? ""
    ).replace(/\D/g, "");

    if (/^628\d{7,12}$/.test(normalizedWa)) {
      const message = `Halo ${reporterName}, saya melihat laporan ${typeLabel} '${report.title}' di Golek-In. Boleh tanya info lebih lanjutnya?`;
      whatsappHref = `https://wa.me/${normalizedWa}?text=${encodeURIComponent(message)}`;
    }
  }

  return (
    <div className="min-h-screen w-full bg-background flex flex-col">
      {/* Desktop Sticky Top Navbar (>= 768px) */}
      <div className="hidden md:block">
        <AppNav avatarUrl={currentAvatarUrl} fullName={currentFullName} />
      </div>

      {/* Mobile Top App Bar (< 768px): Back arrow & title only */}
      <header className="md:hidden sticky top-0 z-20 bg-surface border-b border-outline px-4 py-3 flex items-center gap-3">
        <Link
          href="/"
          aria-label="Kembali ke Beranda"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full text-foreground hover:bg-surface-muted active:scale-95 transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="font-display text-lg leading-6 tracking-[-0.1px] font-bold text-foreground">
          Detail Barang
        </h1>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 pt-4 md:pt-8 pb-28 md:pb-12 flex flex-col gap-5 md:gap-6">
        {/* Desktop Back Link */}
        <nav aria-label="Navigasi kembali" className="hidden md:block">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-display text-sm font-semibold text-on-surface-muted hover:text-primary transition-colors duration-150"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>
        </nav>

        {/* Split Layout: 60% Left / 40% Right on Desktop */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-5 md:gap-7 items-start">
          {/* Left Column (3 of 5 cols on md+): 4:3 Photo + Deskripsi */}
          <div className="md:col-span-3 flex flex-col gap-5">
            <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-outline bg-surface-muted shadow-sm">
              {report.image_url ? (
                <Image
                  src={report.image_url}
                  alt={report.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 60vw"
                  className="object-cover"
                  priority
                />
              ) : (
                <CategoryPlaceholder
                  category={report.category}
                  className="w-full h-full"
                  iconClassName="w-16 h-16"
                  showLabel
                />
              )}

              {/* Floating Type Badge */}
              <span
                role="status"
                className={`absolute top-3 left-3 md:top-4 md:left-4 inline-flex items-center px-3 py-1 rounded-full font-display text-xs leading-4 font-semibold shadow-sm ${
                  isLost
                    ? "bg-lost-soft text-on-lost-soft"
                    : "bg-found-soft text-on-found-soft"
                }`}
              >
                {isLost ? "Hilang" : "Temuan"}
              </span>
            </div>

            {/* Desktop Description Card (below photo) */}
            <section
              aria-labelledby="heading-deskripsi-desktop"
              className="hidden md:flex flex-col gap-3 rounded-2xl bg-surface border border-outline p-6 shadow-sm"
            >
              <h2
                id="heading-deskripsi-desktop"
                className="font-display text-lg leading-6 font-bold text-foreground"
              >
                Deskripsi
              </h2>
              <p className="text-sm leading-6 text-on-surface-muted whitespace-pre-line text-pretty">
                {report.description}
              </p>
            </section>
          </div>

          {/* Right Column (2 of 5 cols on md+): Sticky Summary & Action Card */}
          <aside className="md:col-span-2 md:sticky md:top-24 flex flex-col gap-5">
            <div className="md:rounded-2xl md:bg-surface md:border md:border-outline md:shadow-sm md:p-6 flex flex-col gap-4 md:gap-5">
              {/* Category Chip + Status Badge */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-surface md:bg-background border border-outline font-display text-xs font-semibold text-on-surface-muted">
                  {report.category}
                </span>
                <span
                  role="status"
                  className={`inline-flex items-center px-3 py-1 rounded-full font-display text-xs font-semibold ${
                    isResolved
                      ? "bg-returned-soft text-on-returned-soft"
                      : isLost
                        ? "bg-lost-soft text-on-lost-soft"
                        : "bg-found-soft text-on-found-soft"
                  }`}
                >
                  {isResolved ? "Sudah Kembali" : "Aktif"}
                </span>
              </div>

              {/* Item Title */}
              <h2 className="font-display text-xl md:text-2xl leading-7 md:leading-8 tracking-[-0.2px] font-bold text-foreground text-balance">
                {report.title}
              </h2>

              {/* Location & Date Metadata */}
              <div className="flex flex-col gap-3 py-3.5 border-y border-outline-subtle">
                <div className="flex items-start gap-3">
                  <MapPin
                    className="w-5 h-5 text-primary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-medium text-on-surface-muted">
                      Lokasi
                    </span>
                    <span className="font-display text-sm font-semibold text-foreground break-words">
                      {report.location}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CalendarClock
                    className="w-5 h-5 text-primary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-medium text-on-surface-muted">
                      Tanggal &amp; Waktu
                    </span>
                    <span className="font-display text-sm font-semibold text-foreground tabular-nums">
                      {formattedEventDate}
                    </span>
                  </div>
                </div>
              </div>

              {/* Mobile Description Section */}
              <section
                aria-labelledby="heading-deskripsi-mobile"
                className="md:hidden flex flex-col gap-1.5"
              >
                <h3
                  id="heading-deskripsi-mobile"
                  className="font-display text-sm font-bold text-foreground"
                >
                  Deskripsi
                </h3>
                <p className="text-sm leading-6 text-on-surface-muted whitespace-pre-line text-pretty">
                  {report.description}
                </p>
              </section>

              {/* Reporter Info Card */}
              <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-surface-muted/70 md:bg-background border border-outline-subtle">
                <div className="flex items-center gap-3 min-w-0">
                  <UserAvatar
                    avatarUrl={reporterAvatarUrl}
                    fullName={reporterName}
                    sizeClassName="w-11 h-11"
                    sizes="44px"
                  />
                  <div className="min-w-0 flex flex-col">
                    <span className="font-display text-sm font-semibold text-foreground truncate">
                      {reporterName}
                    </span>
                    {reporterNim ? (
                      <span className="text-xs text-on-surface-muted tabular-nums truncate">
                        NIM {reporterNim}
                      </span>
                    ) : null}
                  </div>
                </div>
                <span className="shrink-0 inline-flex items-center px-2.5 py-1 rounded-full bg-surface border border-outline font-display text-[11px] font-semibold text-on-surface-muted">
                  Pelapor
                </span>
              </div>

              {/* Desktop Action Button */}
              <div className="hidden md:block pt-1">
                <SmartActionButton
                  isOwner={isOwner}
                  isResolved={isResolved}
                  whatsappHref={whatsappHref}
                />
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Mobile Sticky Bottom CTA Bar (< 768px) */}
      <footer className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-surface border-t border-outline px-4 py-3 shadow-lg">
        <div className="max-w-md mx-auto">
          <SmartActionButton
            isOwner={isOwner}
            isResolved={isResolved}
            whatsappHref={whatsappHref}
          />
        </div>
      </footer>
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
