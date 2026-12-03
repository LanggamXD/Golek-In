import { z } from "zod";
import { REPORT_CATEGORIES } from "@/types/database";

export const MAX_REPORT_IMAGE_SIZE = 2 * 1024 * 1024; // 2MB

export const ALLOWED_REPORT_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export type AllowedReportImageType =
  (typeof ALLOWED_REPORT_IMAGE_TYPES)[number];

export const IMAGE_MIME_TO_EXT: Record<AllowedReportImageType, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export function isAllowedReportImageType(
  mimeType: string
): mimeType is AllowedReportImageType {
  return (ALLOWED_REPORT_IMAGE_TYPES as readonly string[]).includes(mimeType);
}

/**
 * Inspects file header magic bytes to determine the actual image format
 * (JPEG, PNG, or WEBP), preventing spoofed MIME types such as SVG/HTML.
 */
export function detectImageMimeFromBytes(
  bytes: Uint8Array
): AllowedReportImageType | null {
  // JPEG: FF D8 FF
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }

  // WEBP: "RIFF" .... "WEBP"
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }

  return null;
}

/**
 * Strips invisible control characters and collapses redundant whitespace.
 */
export function sanitizeReportText(
  value: string,
  allowNewlines = false
): string {
  const withoutControl = allowNewlines
    ? value.replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, "")
    : value.replace(/[\u0000-\u001F\u007F]/g, " ");

  if (allowNewlines) {
    return withoutControl
      .replace(/[^\S\n]+/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  return withoutControl.replace(/\s+/g, " ").trim();
}

/**
 * Normalizes text for duplicate report detection (case- and punctuation-insensitive).
 */
export function normalizeReportComparisonText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

const HAS_ALPHANUMERIC = /[\p{L}\p{N}]/u;

/**
 * Validates an uploaded report image file on both client and server.
 * Returns an Indonesian error message string if invalid, or null if valid.
 */
export function validateReportImageFile(
  file: File | null | undefined,
  reportType: "lost" | "found"
): string | null {
  const hasFile = Boolean(file && file.size > 0);

  if (!hasFile) {
    if (reportType === "found") {
      return "Foto barang wajib diunggah untuk laporan temuan.";
    }
    return null;
  }

  if (!file) {
    return null;
  }

  if (!isAllowedReportImageType(file.type)) {
    return "Format foto harus JPG, PNG, atau WEBP (file SVG/HTML atau format lain tidak diizinkan).";
  }

  if (file.size > MAX_REPORT_IMAGE_SIZE) {
    return "Ukuran foto maksimal 2MB.";
  }

  return null;
}

const fileSchema = z
  .custom<File | null | undefined>(
    (val) =>
      val === null ||
      val === undefined ||
      (typeof File !== "undefined" && val instanceof File),
    {
      message: "File foto tidak valid.",
    }
  )
  .transform((val) => {
    if (!val || val.size === 0) {
      return null;
    }
    return val;
  });

export const reportSchema = z
  .object({
    type: z.enum(["lost", "found"], {
      message: "Pilih jenis laporan (Kehilangan atau Temuan).",
    }),
    title: z
      .string({ message: "Nama barang wajib diisi." })
      .transform((val) => sanitizeReportText(val))
      .pipe(
        z
          .string()
          .min(3, "Nama barang minimal 3 karakter.")
          .max(80, "Nama barang maksimal 80 karakter.")
          .refine((val) => HAS_ALPHANUMERIC.test(val), {
            message: "Nama barang harus berisi huruf atau angka yang valid.",
          })
      ),
    category: z.enum(REPORT_CATEGORIES, {
      message: "Pilih kategori barang yang valid.",
    }),
    location: z
      .string({ message: "Lokasi kejadian wajib diisi." })
      .transform((val) => sanitizeReportText(val))
      .pipe(
        z
          .string()
          .min(3, "Lokasi kejadian minimal 3 karakter.")
          .max(120, "Lokasi kejadian maksimal 120 karakter.")
          .refine((val) => HAS_ALPHANUMERIC.test(val), {
            message: "Lokasi kejadian harus berisi huruf atau angka yang valid.",
          })
      ),
    event_date: z
      .string({ message: "Tanggal & waktu kejadian wajib diisi." })
      .trim()
      .min(1, "Tanggal & waktu kejadian wajib diisi.")
      .refine(
        (val) => {
          const parsed = new Date(val);
          return !Number.isNaN(parsed.getTime());
        },
        { message: "Format tanggal & waktu tidak valid." }
      )
      .refine(
        (val) => {
          const parsed = new Date(val);
          // Allow 60s clock skew tolerance between client and server
          return parsed.getTime() <= Date.now() + 60_000;
        },
        { message: "Tanggal & waktu kejadian tidak boleh di masa depan." }
      )
      .transform((val) => new Date(val).toISOString()),
    description: z
      .string({ message: "Deskripsi & ciri khusus wajib diisi." })
      .transform((val) => sanitizeReportText(val, true))
      .pipe(
        z
          .string()
          .min(10, "Deskripsi & ciri khusus minimal 10 karakter.")
          .max(1000, "Deskripsi & ciri khusus maksimal 1000 karakter.")
          .refine((val) => HAS_ALPHANUMERIC.test(val), {
            message:
              "Deskripsi barang harus berisi keterangan huruf atau angka yang jelas.",
          })
      ),
    image: fileSchema,
  })
  .superRefine((data, ctx) => {
    const imageError = validateReportImageFile(data.image, data.type);
    if (imageError) {
      ctx.addIssue({
        code: "custom",
        path: ["image"],
        message: imageError,
      });
    }
  });

export type ReportFormInput = z.input<typeof reportSchema>;
export type ReportValidatedData = z.infer<typeof reportSchema>;
