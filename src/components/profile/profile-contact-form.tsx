"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { updateProfile } from "@/app/actions/profile";
import { WhatsAppIcon } from "@/components/profile/whatsapp-icon";

interface ProfileContactFormProps {
  defaultWhatsapp: string;
  defaultNim: string;
}

export function ProfileContactForm({
  defaultWhatsapp,
  defaultNim,
}: ProfileContactFormProps) {
  const router = useRouter();
  const [whatsapp, setWhatsapp] = useState(defaultWhatsapp);
  const [nim, setNim] = useState(defaultNim);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    whatsapp?: string;
    nim?: string;
  }>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setSuccessMessage(null);
    setErrorMessage(null);
    setFieldErrors({});

    const formData = new FormData(event.currentTarget);
    const result = await updateProfile(formData);

    if (!result.success) {
      setErrorMessage(result.error);
      setFieldErrors(result.fieldErrors ?? {});
      setIsSubmitting(false);
      return;
    }

    setWhatsapp(result.whatsapp);
    setNim(result.nim ?? "");
    setSuccessMessage("Informasi kontak berhasil diperbarui.");
    setIsSubmitting(false);
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 p-4 sm:p-5 rounded-2xl bg-surface border border-outline shadow-sm"
      noValidate
    >
      {successMessage && (
        <div
          role="status"
          className="rounded-xl bg-returned-soft px-3.5 py-2.5 flex items-center gap-2.5 text-on-returned-soft"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <p className="text-xs leading-4 font-medium">{successMessage}</p>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl bg-lost-soft border border-lost-accent/20 px-3.5 py-2.5 flex items-start gap-2.5 text-on-lost-soft"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-lost-accent" />
          <p className="text-xs leading-4 font-medium">{errorMessage}</p>
        </div>
      )}

      {/* Input: Nomor WhatsApp * */}
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="profile-wa"
          className="flex items-center gap-1 font-display text-xs leading-4 font-semibold text-foreground"
        >
          <span>Nomor WhatsApp</span>
          <span className="text-lost-accent" aria-hidden="true">
            *
          </span>
        </label>
        <div
          className={`flex items-center w-full bg-surface-muted/70 border rounded-2xl focus-within:bg-surface focus-within:border-primary focus-within:ring-2 focus-within:ring-primary-tint transition-colors duration-150 overflow-hidden ${
            fieldErrors.whatsapp ? "border-lost-accent" : "border-transparent"
          }`}
        >
          <div className="flex items-center pl-3 pr-1 py-3 shrink-0">
            <WhatsAppIcon />
          </div>
          <input
            id="profile-wa"
            name="whatsapp"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            required
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            disabled={isSubmitting}
            placeholder="081234567890"
            className="w-full bg-transparent border-0 py-3 pl-2 pr-3 text-sm leading-5 text-foreground tabular-nums placeholder:text-on-surface-muted focus:ring-0 focus:outline-none disabled:opacity-60"
          />
        </div>
        <p className="text-xs leading-4 text-on-surface-muted">
          Format <code className="font-mono">08xxx</code> otomatis disesuaikan
          menjadi <code className="font-mono">628xxx</code>.
        </p>
      </div>

      {/* Input: NIM (Opsional) */}
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="profile-nim"
          className="font-display text-xs leading-4 font-semibold text-foreground"
        >
          NIM (Opsional)
        </label>
        <input
          id="profile-nim"
          name="nim"
          type="text"
          maxLength={30}
          value={nim}
          onChange={(e) => setNim(e.target.value)}
          disabled={isSubmitting}
          placeholder="Masukkan NIM jika ada"
          className={`w-full bg-surface-muted/70 border rounded-2xl py-3 px-3.5 text-sm leading-5 text-foreground tabular-nums placeholder:text-on-surface-muted focus:bg-surface focus:border-primary focus:ring-2 focus:ring-primary-tint focus:outline-none transition-colors duration-150 disabled:opacity-60 ${
            fieldErrors.nim ? "border-lost-accent" : "border-transparent"
          }`}
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        aria-busy={isSubmitting}
        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-surface border border-primary text-primary hover:bg-primary-soft/40 active:scale-[0.98] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-60 disabled:pointer-events-none cursor-pointer"
      >
        {isSubmitting && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
        <span className="font-display text-sm leading-5 font-semibold">
          {isSubmitting ? "Menyimpan..." : "Simpan Perubahan"}
        </span>
      </button>
    </form>
  );
}
