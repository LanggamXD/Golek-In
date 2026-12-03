import { z } from "zod";

/**
 * Strips spaces, hyphens, and plus signs, then normalizes Indonesian mobile
 * prefixes (`08...` or `8...`) to `628...`.
 */
export function normalizeWhatsapp(rawInput: string): string {
  const cleaned = rawInput.replace(/[\s\-+]/g, "");

  if (cleaned.startsWith("08")) {
    return `628${cleaned.slice(2)}`;
  }

  if (cleaned.startsWith("8")) {
    return `628${cleaned.slice(1)}`;
  }

  return cleaned;
}

export const profileSchema = z.object({
  whatsapp: z
    .string()
    .transform((val) => normalizeWhatsapp(val))
    .refine((val) => val.length > 0, {
      message: "Nomor WhatsApp wajib diisi.",
    })
    .refine((val) => /^628\d{7,12}$/.test(val), {
      message:
        "Format nomor WhatsApp tidak valid. Gunakan nomor aktif Indonesia (10–15 digit, contoh: 081234567890).",
    }),
  nim: z
    .string()
    .optional()
    .nullable()
    .transform((val) => {
      const trimmed = val?.trim() ?? "";
      return trimmed.length > 0 ? trimmed : null;
    })
    .refine((val) => val === null || val.length <= 30, {
      message: "NIM maksimal 30 karakter.",
    }),
});

export type ProfileInput = z.infer<typeof profileSchema>;
