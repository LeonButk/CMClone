"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth";
import type { ActionState } from "@/lib/types";

export async function updateProfile(_: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const clean = (k: string, max: number) => {
    const s = String(formData.get(k) ?? "").trim().slice(0, max);
    return s === "" ? null : s;
  };

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: clean("display_name", 50),
      contact: clean("contact", 200),
      city: clean("city", 60),
    })
    .eq("id", user.id);
  if (error) return { error: `Speichern fehlgeschlagen: ${error.message}` };

  revalidatePath("/", "layout");
  return { success: "Profil gespeichert." };
}
