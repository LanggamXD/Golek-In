"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2 } from "lucide-react";
import { updateProfile } from "@/app/actions/profile";
import { UserAvatar } from "@/components/profile/user-avatar";
import { WhatsAppIcon } from "@/components/profile/whatsapp-icon";

interface OnboardingFormProps {
  fullName: string;
  email: string;
  avatarUrl: string | null;
  defaultNim: string | null;
}

export function OnboardingForm({
  fullName,
  email,
  avatarUrl,
  defaultNim,
}: OnboardingFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    whatsapp?: string;
    nim?: string;
  }>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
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

    router.replace("/");
    router.refresh();
  }

  return (
    <div className="min-h-screen w-full bg-background flex items-center justify-center sm:px-4 sm:py-8">
      <div className="w-full max-w-md min-h-screen sm:min-h-[680px] bg-gradient-to-b from-primary-soft/50 via-background to-background sm:rounded-2xl sm:border sm:border-outline sm:bg-surface sm:shadow-sm px-4 sm:px-6 py-8 flex flex-col justify-between gap-6">
        <div className="flex-1 flex flex-col justify-center gap-6">
          {/* 1. Centered Clean Header */}
          <header className="flex flex-col items-center text-center gap-2 pt-2">
            <h1 className="font-display text-[28px] leading-[36px] tracking-[-0.25px] font-bold text-foreground text-balance">
              Lengkapi Profil
            </h1>
            <p className="text-sm leading-5 text-on-surface-muted max-w-xs text-pretty">
              Isi nomor WhatsApp agar pemilik atau penemu barang bisa
              menghubungimu.
            </p>
          </header>

          {/* 2. Unified Modern Card: User Summary + Simple Modern Form */}
          <section
            aria-label="Formulir kelengkapan profil"
            className="flex flex-col gap-5 p-5 rounded-[20px] bg-surface border border-outline shadow-sm"
          >
            {/* Compact Read-Only Google Account Summary */}
            <div className="flex items-center gap-3 pb-4 border-b border-outline-subtle">
              <UserAvatar
                avatarUrl={avatarUrl}
                fullName={fullName}
                sizeClassName="w-11 h-11"
                sizes="44px"
              />
              <div className="min-w-0 flex-1 flex flex-col">
                <p className="font-display text-sm leading-5 font-semibold text-foreground truncate">
                  {fullName}
                </p>
                <p className="text-xs leading-4 text-on-surface-muted truncate">
                  {email}
                </p>
              </div>
              <span className="shrink-0 inline-flex items-center px-2.5 py-1 rounded-full bg-primary-soft text-on-primary-soft font-display text-[11px] leading-[14px] font-semibold">
                Google
              </span>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl bg-lost-soft border border-lost-accent/20 px-3.5 py-2.5 flex items-start gap-2.5 text-on-lost-soft"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-lost-accent" />
                <p className="text-xs leading-4 font-medium">{errorMessage}</p>
              </div>
            )}

            <form
              id="onboarding-profile-form"
              onSubmit={handleSubmit}
              className="flex flex-col gap-4"
              noValidate
            >
              {/* Required: Nomor WhatsApp */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="whatsapp-input"
                  className="flex items-center gap-1 font-display text-xs leading-4 font-semibold text-foreground"
                >
                  <span>Nomor WhatsApp</span>
                  <span className="text-lost-accent" aria-hidden="true">
                    *
                  </span>
                </label>
                <div
                  className={`flex items-center w-full bg-surface-muted/70 border rounded-2xl focus-within:bg-surface focus-within:border-primary focus-within:ring-2 focus-within:ring-primary-tint transition-colors duration-150 overflow-hidden ${
                    fieldErrors.whatsapp
                      ? "border-lost-accent"
                      : "border-transparent"
                  }`}
                >
                  <div className="flex items-center pl-3 pr-1 py-3 shrink-0">
                    <WhatsAppIcon />
                  </div>
                  <input
                    id="whatsapp-input"
                    name="whatsapp"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    required
                    disabled={isSubmitting}
                    placeholder="081234567890"
                    className="w-full bg-transparent border-0 py-3 pl-2 pr-3 text-sm leading-5 text-foreground tabular-nums placeholder:text-on-surface-muted focus:ring-0 focus:outline-none disabled:opacity-60"
                  />
                </div>
                <p className="text-xs leading-4 text-on-surface-muted">
                  Format <code className="font-mono">08xxx</code> otomatis
                  disesuaikan menjadi <code className="font-mono">628xxx</code>.
                </p>
              </div>

              {/* Optional: NIM */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="nim-input"
                  className="font-display text-xs leading-4 font-semibold text-foreground"
                >
                  NIM (Opsional)
                </label>
                <input
                  id="nim-input"
                  name="nim"
                  type="text"
                  maxLength={30}
                  defaultValue={defaultNim ?? ""}
                  disabled={isSubmitting}
                  placeholder="Masukkan NIM jika ada"
                  className={`w-full bg-surface-muted/70 border rounded-2xl py-3 px-3.5 text-sm leading-5 text-foreground placeholder:text-on-surface-muted focus:bg-surface focus:border-primary focus:ring-2 focus:ring-primary-tint focus:outline-none transition-colors duration-150 disabled:opacity-60 ${
                    fieldErrors.nim ? "border-lost-accent" : "border-transparent"
                  }`}
                />
              </div>
            </form>
          </section>
        </div>

        {/* 3. Single Primary Full-Width Blue CTA Button at Bottom */}
        <footer className="pt-2 pb-1">
          <button
            type="submit"
            form="onboarding-profile-form"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-4 rounded-2xl bg-primary text-on-primary shadow-md hover:opacity-95 active:scale-[0.98] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-60 disabled:pointer-events-none cursor-pointer"
          >
            {isSubmitting && (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            )}
            <span className="font-display text-sm leading-5 font-semibold">
              {isSubmitting ? "Menyimpan..." : "Simpan & Lanjutkan"}
            </span>
          </button>
        </footer>
      </div>
    </div>
  );
}
