"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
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
