"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import {
  IMAGE_MIME_TO_EXT,
  isAllowedReportImageType,
  reportSchema,
} from "@/lib/validators/report";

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

  let storagePath: string | null = null;
  let publicUrl: string | null = null;

  if (parsed.data.image) {
    const file = parsed.data.image;
    if (!isAllowedReportImageType(file.type)) {
      return {
        success: false,
        error: "Format foto harus JPG, PNG, atau WEBP.",
        fieldErrors: {
          image: "Format foto harus JPG, PNG, atau WEBP.",
        },
      };
    }

    const ext = IMAGE_MIME_TO_EXT[file.type];
    storagePath = `${user.id}/${crypto.randomUUID()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("item-images")
      .upload(storagePath, file, {
        contentType: file.type,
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
    const marker = "/storage/v1/object/public/item-images/";
    const markerIndex = parsedUrl.pathname.indexOf(marker);
    if (markerIndex === -1) {
      return null;
    }

    const relativePath = decodeURIComponent(
      parsedUrl.pathname.slice(markerIndex + marker.length)
    );

    if (!relativePath.startsWith(`${userId}/`)) {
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

  const { error: deleteError } = await supabase
    .from("reports")
    .delete()
    .eq("id", validId)
    .eq("user_id", user.id);

  if (deleteError) {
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

  return { success: true };
}
