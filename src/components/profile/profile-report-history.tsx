"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ClipboardList,
  Loader2,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { deleteReport, markReportResolved } from "@/app/actions/report";
import { CategoryPlaceholder } from "@/components/CategoryPlaceholder";
import type { Report } from "@/types/database";

export type UserReportHistoryItem = Pick<
  Report,
  | "id"
  | "type"
  | "title"
  | "category"
  | "location"
  | "image_url"
  | "status"
  | "created_at"
>;

interface ProfileReportHistoryProps {
  reports: UserReportHistoryItem[];
}

type PendingAction =
  | { type: "resolve"; report: UserReportHistoryItem }
  | { type: "delete"; report: UserReportHistoryItem }
  | null;

const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

function formatReportDate(dateString: string): string {
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) {
    return "-";
  }
  return SHORT_DATE_FORMATTER.format(parsed);
}

export function ProfileReportHistory({ reports }: ProfileReportHistoryProps) {
  const router = useRouter();
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (!pendingAction) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSubmitting) {
        setPendingAction(null);
        setActionError(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [pendingAction, isSubmitting]);

  const closeModal = () => {
    if (isSubmitting) return;
    setPendingAction(null);
    setActionError(null);
  };

  const handleConfirmAction = async () => {
    if (!pendingAction || isSubmitting) return;

    setIsSubmitting(true);
    setActionError(null);

    try {
      const result =
        pendingAction.type === "resolve"
          ? await markReportResolved(pendingAction.report.id)
          : await deleteReport(pendingAction.report.id);

      if (!result.success) {
        setActionError(result.error);
        setIsSubmitting(false);
        return;
      }

      setPendingAction(null);
      setIsSubmitting(false);
      router.refresh();
    } catch {
      setActionError("Terjadi kesalahan jaringan. Silakan coba lagi.");
      setIsSubmitting(false);
    }
  };

  if (reports.length === 0) {
    return (
      <div className="rounded-2xl bg-surface border border-outline shadow-sm p-8 text-center flex flex-col items-center justify-center gap-3.5">
        <div className="w-12 h-12 rounded-2xl bg-surface-muted flex items-center justify-center text-on-surface-muted">
          <ClipboardList className="w-6 h-6" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-1 max-w-sm">
          <h3 className="font-display text-base font-bold text-foreground">
            Belum ada laporan
          </h3>
          <p className="text-sm leading-5 text-on-surface-muted text-pretty">
            Kamu belum membuat laporan barang hilang atau temuan. Yuk buat
            laporan pertamamu sekarang.
          </p>
        </div>
        <Link
          href="/report/new"
          className="mt-1 inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary text-on-primary font-display text-sm font-semibold shadow-sm hover:opacity-95 active:scale-[0.98] transition-all duration-150"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Buat Laporan Pertama</span>
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
        {reports.map((report) => {
          const isResolved = report.status === "resolved";
          const isLost = report.type === "lost";

          return (
            <article
              key={report.id}
              className="flex flex-col justify-between gap-3.5 p-4 rounded-2xl bg-surface border border-outline shadow-sm"
            >
              <div className="flex items-start gap-3">
                <Link
                  href={`/item/${report.id}`}
                  className="relative w-16 h-16 shrink-0 rounded-xl overflow-hidden bg-surface-muted border border-outline-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {report.image_url ? (
                    <Image
                      src={report.image_url}
                      alt={report.title}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  ) : (
                    <CategoryPlaceholder
                      category={report.category}
                      className="w-full h-full"
                      iconClassName="w-6 h-6"
                    />
                  )}
                </Link>

                <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/item/${report.id}`}
                      className="font-display text-sm leading-5 font-semibold text-foreground hover:text-primary transition-colors line-clamp-2"
                    >
                      {report.title}
                    </Link>
                    <span
                      role="status"
                      className={`shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full font-display text-[11px] leading-4 font-semibold whitespace-nowrap ${
                        isResolved
                          ? "bg-returned-soft text-on-returned-soft"
                          : isLost
                            ? "bg-lost-soft text-on-lost-soft"
                            : "bg-found-soft text-on-found-soft"
                      }`}
                    >
                      {isResolved
                        ? "Sudah Kembali"
                        : isLost
                          ? "Hilang"
                          : "Temuan"}
                    </span>
                  </div>

                  <span className="text-xs text-on-surface-muted tabular-nums">
                    {formatReportDate(report.created_at)}
                  </span>
                </div>
              </div>

              {/* Max 2 actions (NO Edit button) */}
              <footer className="flex items-center justify-end gap-2 pt-3 border-t border-outline-subtle">
                {!isResolved ? (
                  <button
                    type="button"
                    onClick={() => {
                      setActionError(null);
                      setPendingAction({ type: "resolve", report });
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-returned-soft text-on-returned-soft font-display text-xs font-semibold hover:opacity-90 active:scale-[0.98] transition-all duration-150 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Tandai Sudah Kembali</span>
                  </button>
                ) : null}

                <button
                  type="button"
                  aria-label={`Hapus laporan ${report.title}`}
                  onClick={() => {
                    setActionError(null);
                    setPendingAction({ type: "delete", report });
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-surface border border-lost-soft text-on-lost-soft font-display text-xs font-semibold hover:bg-lost-soft/50 active:scale-[0.98] transition-all duration-150 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Hapus</span>
                </button>
              </footer>
            </article>
          );
        })}
      </div>

      {/* Confirmation Modal */}
      {pendingAction ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/40 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-confirm-title"
          onClick={closeModal}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-surface border border-outline p-5 shadow-xl flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h3
                id="modal-confirm-title"
                className="font-display text-base font-bold text-foreground"
              >
                {pendingAction.type === "resolve"
                  ? "Konfirmasi Barang Kembali"
                  : "Konfirmasi Hapus Laporan"}
              </h3>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={closeModal}
                aria-label="Tutup dialog"
                className="p-1 rounded-lg text-on-surface-muted hover:text-foreground hover:bg-surface-muted disabled:opacity-50 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm leading-5 text-on-surface-muted">
              {pendingAction.type === "resolve"
                ? "Tandai barang ini sudah kembali? Tombol WhatsApp pada laporan ini akan dinonaktifkan."
                : "Hapus laporan ini secara permanen?"}
            </p>

            {actionError ? (
              <div className="rounded-xl bg-lost-soft border border-lost-accent/30 px-3 py-2 text-xs text-on-lost-soft">
                {actionError}
              </div>
            ) : null}

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={closeModal}
                className="px-4 py-2 rounded-xl bg-surface border border-outline text-foreground font-display text-sm font-semibold hover:bg-surface-muted disabled:opacity-50 transition-colors cursor-pointer"
              >
                Batal
              </button>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleConfirmAction}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl font-display text-sm font-semibold shadow-sm disabled:opacity-70 transition-opacity cursor-pointer ${
                  pendingAction.type === "resolve"
                    ? "bg-whatsapp text-on-primary hover:opacity-95"
                    : "bg-lost-accent text-on-primary hover:opacity-95"
                }`}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Memproses...</span>
                  </>
                ) : pendingAction.type === "resolve" ? (
                  <span>Ya, Sudah Kembali</span>
                ) : (
                  <span>Ya, Hapus</span>
                )}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
