"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import {
  detectImageMimeFromBytes,
  IMAGE_MIME_TO_EXT,
  isAllowedReportImageType,
  normalizeReportComparisonText,
  reportSchema,
  type AllowedReportImageType,
} from "@/lib/validators/report";
import type { ReportType } from "@/types/database";

const REPORT_COOLDOWN_MS = 60 * 1000; // 1 minute cooldown between submissions
const REPORT_HOURLY_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const REPORT_DAILY_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours
const MAX_REPORTS_PER_HOUR = 3;
const MAX_REPORTS_PER_DAY = 5;

export type ReportFieldErrors = {
  type?: string;
  title?: string;
  category?: string;
  location?: string;
  event_date?: string;
  description?: string;
  image?: string;
};

export type CreateReportResult = {
  success: false;
  error: string;
  fieldErrors?: ReportFieldErrors;
};

async function verifyUploadedReportImage(
  file: File
): Promise<AllowedReportImageType | null> {
  if (!isAllowedReportImageType(file.type)) {
    return null;
  }

  const headerBuffer = await file.slice(0, 12).arrayBuffer();
  return detectImageMimeFromBytes(new Uint8Array(headerBuffer));
}

async function checkReportEligibilityAndSpam(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  candidate: { type: ReportType; title: string; location: string }
): Promise<string | null> {
  const now = Date.now();
  const oneDayAgoIso = new Date(now - REPORT_DAILY_WINDOW_MS).toISOString();

  const [
    { data: profile, error: profileError },
    { data: recentReports, error: recentError },
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("whatsapp")
      .eq("id", userId)
      .maybeSingle(),
    supabase
      .from("reports")
      .select("id, type, title, location, status, created_at")
      .eq("user_id", userId)
      .gte("created_at", oneDayAgoIso)
      .order("created_at", { ascending: false })
      .limit(MAX_REPORTS_PER_DAY + 5),
  ]);

  if (profileError || recentError) {
    return "Gagal memverifikasi status akun dan batas pengiriman laporan. Silakan coba lagi.";
  }

  if (!profile?.whatsapp?.trim()) {
    return "Lengkapi nomor WhatsApp di profil terlebih dahulu sebelum membuat laporan.";
  }

  const reports = recentReports ?? [];

  if (reports.length >= MAX_REPORTS_PER_DAY) {
    return `Batas maksimal ${MAX_REPORTS_PER_DAY} laporan dalam 24 jam telah tercapai. Silakan coba lagi nanti.`;
  }

  const hourlyCutoffMs = now - REPORT_HOURLY_WINDOW_MS;
  const hourlyCount = reports.filter((report) => {
    const createdAtMs = Date.parse(report.created_at);
    return !Number.isNaN(createdAtMs) && createdAtMs >= hourlyCutoffMs;
  }).length;

  if (hourlyCount >= MAX_REPORTS_PER_HOUR) {
    return `Terlalu banyak laporan dalam 1 jam terakhir (maksimal ${MAX_REPORTS_PER_HOUR} laporan/jam). Silakan tunggu sebentar.`;
  }

  if (reports.length > 0) {
    const latestCreatedAtMs = Date.parse(reports[0].created_at);
    const elapsedMs = now - latestCreatedAtMs;
    if (
      !Number.isNaN(latestCreatedAtMs) &&
      elapsedMs >= 0 &&
      elapsedMs < REPORT_COOLDOWN_MS
    ) {
      const remainingSeconds = Math.max(
        1,
        Math.ceil((REPORT_COOLDOWN_MS - elapsedMs) / 1000)
      );
      return `Mohon tunggu ${remainingSeconds} detik sebelum mengirim laporan baru.`;
    }
  }

  const normalizedTitle = normalizeReportComparisonText(candidate.title);
  const normalizedLocation = normalizeReportComparisonText(candidate.location);

  const hasDuplicateActiveReport = reports.some(
    (report) =>
      report.status === "active" &&
      report.type === candidate.type &&
      normalizeReportComparisonText(report.title) === normalizedTitle &&
      normalizeReportComparisonText(report.location) === normalizedLocation
  );

  if (hasDuplicateActiveReport) {
    return "Laporan aktif dengan barang dan lokasi yang sama sudah ada. Cek riwayat laporan di profilmu.";
  }

  return null;
}

export async function createReport(
  formData: FormData
): Promise<CreateReportResult> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      success: false,
      error: "Sesi tidak valid. Silakan masuk kembali.",
    };
  }

  const rawImage = formData.get("image");
  const imageFile =
    rawImage instanceof File && rawImage.size > 0 ? rawImage : null;

  const parsed = reportSchema.safeParse({
    type: formData.get("type"),
    title: formData.get("title"),
    category: formData.get("category"),
    location: formData.get("location"),
    event_date: formData.get("event_date"),
    description: formData.get("description"),
    image: imageFile,
  });

  if (!parsed.success) {
    const flattened = parsed.error.flatten().fieldErrors;
    const fieldErrors: ReportFieldErrors = {
      type: flattened.type?.[0],
      title: flattened.title?.[0],
      category: flattened.category?.[0],
      location: flattened.location?.[0],
      event_date: flattened.event_date?.[0],
      description: flattened.description?.[0],
      image: flattened.image?.[0],
    };

    const firstError =
      fieldErrors.type ??
      fieldErrors.title ??
      fieldErrors.category ??
      fieldErrors.location ??
      fieldErrors.event_date ??
      fieldErrors.description ??
      fieldErrors.image ??
      "Data laporan tidak valid. Periksa kembali isian formulir.";

    return {
      success: false,
      error: firstError,
      fieldErrors,
    };
  }

  let verifiedImageType: AllowedReportImageType | null = null;
  if (parsed.data.image) {
    verifiedImageType = await verifyUploadedReportImage(parsed.data.image);
    if (!verifiedImageType) {
      const invalidImageMessage =
        "File gambar tidak valid. Pastikan unggahan benar-benar berformat JPG, PNG, atau WEBP.";
      return {
        success: false,
        error: invalidImageMessage,
        fieldErrors: {
          image: invalidImageMessage,
        },
      };
    }
  }

  const spamError = await checkReportEligibilityAndSpam(supabase, user.id, {
    type: parsed.data.type,
    title: parsed.data.title,
    location: parsed.data.location,
  });

  if (spamError) {
    return {
      success: false,
      error: spamError,
    };
  }

  let storagePath: string | null = null;
  let publicUrl: string | null = null;

  if (parsed.data.image && verifiedImageType) {
    const ext = IMAGE_MIME_TO_EXT[verifiedImageType];
    storagePath = `${user.id}/${crypto.randomUUID()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("item-images")
      .upload(storagePath, parsed.data.image, {
        contentType: verifiedImageType,
        upsert: false,
      });

    if (uploadError) {
      return {
        success: false,
        error: "Gagal mengunggah foto barang. Silakan coba lagi.",
      };
    }

    const { data: publicUrlData } = supabase.storage
      .from("item-images")
      .getPublicUrl(storagePath);

    publicUrl = publicUrlData.publicUrl;
  }

  const { data: insertedReport, error: insertError } = await supabase
    .from("reports")
    .insert({
      user_id: user.id,
      type: parsed.data.type,
      title: parsed.data.title,
      category: parsed.data.category,
      location: parsed.data.location,
      event_date: parsed.data.event_date,
      description: parsed.data.description,
      image_url: publicUrl,
      status: "active",
    })
    .select("id")
    .single();

  if (insertError || !insertedReport) {
    if (storagePath) {
      await supabase.storage.from("item-images").remove([storagePath]);
    }

    return {
      success: false,
      error: "Gagal menyimpan laporan ke database. Silakan coba lagi.",
    };
  }

  revalidatePath("/");
  revalidatePath("/profile");

  redirect(`/item/${insertedReport.id}`);
}

const reportIdSchema = z.string().uuid("ID laporan tidak valid.");

export type ReportMutationResult =
  | { success: true }
  | { success: false; error: string };

function extractItemImagePath(imageUrl: string, userId: string): string | null {
  try {
    const parsedUrl = new URL(imageUrl);
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (supabaseUrl) {
      const expectedOrigin = new URL(supabaseUrl).origin;
      if (parsedUrl.origin !== expectedOrigin) {
        return null;
      }
    }

    const marker = "/storage/v1/object/public/item-images/";
    const markerIndex = parsedUrl.pathname.indexOf(marker);
    if (markerIndex === -1) {
      return null;
    }

    const relativePath = decodeURIComponent(
      parsedUrl.pathname.slice(markerIndex + marker.length)
    );

    if (
      relativePath.includes("..") ||
      !relativePath.startsWith(`${userId}/`)
    ) {
      return null;
    }

    return relativePath;
  } catch {
    return null;
  }
}

export async function markReportResolved(
  reportId: string
): Promise<ReportMutationResult> {
  const parsedId = reportIdSchema.safeParse(reportId);
  if (!parsedId.success) {
    return {
      success: false,
      error: "ID laporan tidak valid.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      success: false,
      error: "Sesi tidak valid. Silakan masuk kembali.",
    };
  }

  const validId = parsedId.data;

  const { data: updatedReport, error: updateError } = await supabase
    .from("reports")
    .update({ status: "resolved" })
    .eq("id", validId)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (updateError) {
    return {
      success: false,
      error: "Gagal memperbarui status laporan. Silakan coba lagi.",
    };
  }

  if (!updatedReport) {
    return {
      success: false,
      error: "Laporan tidak ditemukan atau Anda tidak memiliki akses.",
    };
  }

  revalidatePath("/");
  revalidatePath("/profile");
  revalidatePath(`/item/${validId}`);

  return { success: true };
}

export async function deleteReport(
  reportId: string
): Promise<ReportMutationResult> {
  const parsedId = reportIdSchema.safeParse(reportId);
  if (!parsedId.success) {
    return {
      success: false,
      error: "ID laporan tidak valid.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      success: false,
      error: "Sesi tidak valid. Silakan masuk kembali.",
    };
  }

  const validId = parsedId.data;

  const { data: existingReport, error: fetchError } = await supabase
    .from("reports")
    .select("id, image_url")
    .eq("id", validId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (fetchError) {
    return {
      success: false,
      error: "Gagal memeriksa data laporan. Silakan coba lagi.",
    };
  }

  if (!existingReport) {
    return {
      success: false,
      error: "Laporan tidak ditemukan atau Anda tidak memiliki akses.",
    };
  }

  const { data: deletedReport, error: deleteError } = await supabase
    .from("reports")
    .delete()
    .eq("id", validId)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (deleteError || !deletedReport) {
    return {
      success: false,
      error: "Gagal menghapus laporan. Silakan coba lagi.",
    };
  }

  if (existingReport.image_url) {
    const filePath = extractItemImagePath(existingReport.image_url, user.id);
    if (filePath) {
      await supabase.storage.from("item-images").remove([filePath]);
    }
  }

  revalidatePath("/");
  revalidatePath("/profile");
  revalidatePath(`/item/${validId}`);

  return { success: true };
}
