"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import type { ActionState } from "@/lib/types";

export async function banUser(_: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_ban_user", {
    target: String(formData.get("user_id")),
    ban_reason: String(formData.get("reason") ?? "").slice(0, 500),
  });
  if (error) return { error: error.message };
  revalidatePath("/admin");
  return { success: "Account gesperrt." };
}

export async function unbanUser(formData: FormData) {
  await requireAdmin();
  const supabase = await createClient();
  await supabase.rpc("admin_unban_user", { target: String(formData.get("user_id")) });
  revalidatePath("/admin");
}

export async function regenerateInviteCode(): Promise<ActionState> {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_regenerate_invite_code");
  if (error) return { error: error.message };
  revalidatePath("/admin");
  return { success: `Neuer Code: ${data}` };
}

/** Karte oder Suche entfernen (z.B. bei unangemessenem Inhalt) */
export async function adminDelete(formData: FormData) {
  await requireAdmin();
  const table = formData.get("kind") === "wanted" ? "wanted_cards" : "listings";
  const supabase = await createClient();
  const { data } = await supabase
    .from(table)
    .delete()
    .eq("id", Number(formData.get("id")))
    .select("image_path")
    .maybeSingle();
  if (data?.image_path) await supabase.storage.from("card-images").remove([data.image_path]);
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/wanted");
}
