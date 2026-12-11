"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth";
import { CONDITIONS, LANGUAGES, RARITIES } from "@/lib/constants";
import { parsePrice } from "@/lib/format";
import type { ActionState } from "@/lib/types";

const opt = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").trim();
  return s === "" ? null : s;
};
const valid = (list: readonly { value: string }[], v: string | null) =>
  v === null || list.some((x) => x.value === v);

function parseWanted(formData: FormData, userId: string) {
  const card_name = String(formData.get("card_name") ?? "").trim();
  const rarity = opt(formData.get("rarity"));
  const language = opt(formData.get("language"));
  const min_condition = opt(formData.get("min_condition"));
  const max_value = parsePrice(formData.get("max_value"));
  const quantity = Number(formData.get("quantity") ?? 1);
  const image_path = opt(formData.get("image_path"));

  if (!card_name) return { error: "Bitte gib den Kartennamen an." };
  if (Number.isNaN(max_value)) return { error: "Ungültiger Betrag (oder Feld leer lassen)." };
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 999)
    return { error: "Die Anzahl muss zwischen 1 und 999 liegen." };
  if (!valid(RARITIES, rarity) || !valid(LANGUAGES, language) || !valid(CONDITIONS, min_condition))
    return { error: "Ungültige Auswahl." };
  if (image_path && !image_path.startsWith(`${userId}/`)) return { error: "Ungültiges Bild." };

  return {
    data: {
      card_name,
      card_code: opt(formData.get("card_code"))?.toUpperCase() ?? null,
      set_name: opt(formData.get("set_name")),
      rarity,
      language,
      min_condition,
      is_parallel: formData.get("is_parallel") === "on",
      max_value,
      quantity,
      comment: opt(formData.get("comment")),
      image_path,
    },
  };
}

export async function createWanted(_: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const parsed = parseWanted(formData, user.id);
  if ("error" in parsed) return { error: parsed.error };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("wanted_cards")
    .insert({ ...parsed.data, user_id: user.id })
    .select("id")
    .single();
  if (error) return { error: `Speichern fehlgeschlagen: ${error.message}` };

  revalidatePath("/wanted");
  redirect(`/wanted/${data.id}`);
}

export async function updateWanted(_: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const id = Number(formData.get("id"));
  const parsed = parseWanted(formData, user.id);
  if ("error" in parsed) return { error: parsed.error };

  const supabase = await createClient();
  const { data: old } = await supabase
    .from("wanted_cards")
    .select("image_path")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();
  if (!old) return { error: "Suche nicht gefunden." };

  const { error } = await supabase
    .from("wanted_cards")
    .update({ ...parsed.data, status: "active" })
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) return { error: `Speichern fehlgeschlagen: ${error.message}` };

  if (old.image_path && old.image_path !== parsed.data.image_path) {
    await supabase.storage.from("card-images").remove([old.image_path]);
  }

  revalidatePath("/wanted");
  redirect(`/wanted/${id}`);
}

export async function deleteWanted(formData: FormData) {
  const user = await requireUser();
  const supabase = await createClient();
  const { data: old } = await supabase
    .from("wanted_cards")
    .delete()
    .eq("id", Number(formData.get("id")))
    .eq("user_id", user.id)
    .select("image_path")
    .single();
  if (old?.image_path) await supabase.storage.from("card-images").remove([old.image_path]);

  revalidatePath("/wanted");
  redirect("/wanted?mine=1");
}

export async function setWantedStatus(formData: FormData) {
  const user = await requireUser();
  const id = Number(formData.get("id"));
  const status = formData.get("status") === "found" ? "found" : "active";
  const supabase = await createClient();
  await supabase.from("wanted_cards").update({ status }).eq("id", id).eq("user_id", user.id);
  revalidatePath("/wanted");
  revalidatePath(`/wanted/${id}`);
}
