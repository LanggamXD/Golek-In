"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { profileSchema } from "@/lib/validators/profile";

export type ProfileActionResult =
  | {
      success: true;
      whatsapp: string;
      nim: string | null;
    }
  | {
      success: false;
      error: string;
      fieldErrors?: {
        whatsapp?: string;
        nim?: string;
      };
    };

export async function updateProfile(
  formData: FormData
): Promise<ProfileActionResult> {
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

  const rawWhatsapp = formData.get("whatsapp");
  const rawNim = formData.get("nim");

  const parsed = profileSchema.safeParse({
    whatsapp: typeof rawWhatsapp === "string" ? rawWhatsapp : "",
    nim: typeof rawNim === "string" ? rawNim : null,
  });

  if (!parsed.success) {
    const flattened = parsed.error.flatten().fieldErrors;
    const whatsappError = flattened.whatsapp?.[0];
    const nimError = flattened.nim?.[0];

    return {
      success: false,
      error: whatsappError ?? nimError ?? "Data profil tidak valid.",
      fieldErrors: {
        whatsapp: whatsappError,
        nim: nimError,
      },
    };
  }

  const { data: updatedProfile, error: updateError } = await supabase
    .from("profiles")
    .update({
      whatsapp: parsed.data.whatsapp,
      nim: parsed.data.nim,
    })
    .eq("id", user.id)
    .select("id")
    .maybeSingle();

  if (updateError || !updatedProfile) {
    return {
      success: false,
      error: "Gagal menyimpan perubahan profil. Silakan coba lagi.",
    };
  }

  revalidatePath("/");
  revalidatePath("/profile");

  return {
    success: true,
    whatsapp: parsed.data.whatsapp,
    nim: parsed.data.nim,
  };
}

export async function signOutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.getUser();
  await supabase.auth.signOut();
  redirect("/login");
}
