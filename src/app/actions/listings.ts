"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth";
import { CONDITIONS, LANGUAGES, RARITIES } from "@/lib/constants";
import { parsePrice } from "@/lib/format";
import type { ActionState } from "@/lib/types";

const inList = (list: readonly { value: string }[], v: string) => list.some((x) => x.value === v);
const opt = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").trim();
  return s === "" ? null : s;
};

function parseListing(formData: FormData, userId: string) {
  const card_name = String(formData.get("card_name") ?? "").trim();
  const rarity = opt(formData.get("rarity"));
  const language = String(formData.get("language") ?? "EN");
  const condition = String(formData.get("condition") ?? "NM");
  const price = parsePrice(formData.get("price"));
  const quantity = Number(formData.get("quantity") ?? 1);
  const image_path = opt(formData.get("image_path"));

  if (!card_name) return { error: "Bitte gib den Kartennamen an." };
  if (Number.isNaN(price)) return { error: "Bitte gib einen gültigen Wert an (oder lass das Feld leer)." };
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 999)
    return { error: "Die Anzahl muss zwischen 1 und 999 liegen." };
  if (rarity && !inList(RARITIES, rarity)) return { error: "Ungültige Seltenheit." };
  if (!inList(LANGUAGES, language)) return { error: "Ungültige Sprache." };
  if (!inList(CONDITIONS, condition)) return { error: "Ungültiger Zustand." };
  if (image_path && !image_path.startsWith(`${userId}/`)) return { error: "Ungültiges Bild." };

  return {
    data: {
      card_name,
      card_code: opt(formData.get("card_code"))?.toUpperCase() ?? null,
      set_name: opt(formData.get("set_name")),
      rarity,
      language,
      condition,
      is_parallel: formData.get("is_parallel") === "on",
      price,
      quantity,
      comment: opt(formData.get("comment")),
      image_path,
    },
  };
}

export async function createListing(_: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const parsed = parseListing(formData, user.id);
  if ("error" in parsed) return { error: parsed.error };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("listings")
    .insert({ ...parsed.data, seller_id: user.id })
    .select("id")
    .single();
  if (error) return { error: `Speichern fehlgeschlagen: ${error.message}` };

  revalidatePath("/");
  redirect(`/card/${data.id}`);
}

export async function updateListing(_: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const id = Number(formData.get("id"));
  const parsed = parseListing(formData, user.id);
  if ("error" in parsed) return { error: parsed.error };

  const supabase = await createClient();
  const { data: old } = await supabase
    .from("listings")
    .select("image_path")
    .eq("id", id)
    .eq("seller_id", user.id)
    .single();
  if (!old) return { error: "Karte nicht gefunden." };

  const { error } = await supabase
    .from("listings")
    .update({ ...parsed.data, status: "active" })
    .eq("id", id)
    .eq("seller_id", user.id);
  if (error) return { error: `Speichern fehlgeschlagen: ${error.message}` };

  if (old.image_path && old.image_path !== parsed.data.image_path) {
    await supabase.storage.from("card-images").remove([old.image_path]);
  }

  revalidatePath("/");
  redirect(`/card/${id}`);
}

export async function deleteListing(formData: FormData) {
  const user = await requireUser();
  const id = Number(formData.get("id"));
  const supabase = await createClient();

  const { data: old } = await supabase
    .from("listings")
    .delete()
    .eq("id", id)
    .eq("seller_id", user.id)
    .select("image_path")
    .single();
  if (old?.image_path) await supabase.storage.from("card-images").remove([old.image_path]);

  revalidatePath("/");
  redirect("/binder");
}

export async function setListingStatus(formData: FormData) {
  const user = await requireUser();
  const id = Number(formData.get("id"));
  const status = formData.get("status") === "sold" ? "sold" : "active";
  const supabase = await createClient();

  const update: { status: string; quantity?: number } = { status };
  if (status === "active") {
    // Wieder ausstellen: mindestens 1 Stück
    const { data } = await supabase.from("listings").select("quantity").eq("id", id).single();
    if (data && data.quantity < 1) update.quantity = 1;
  }
  await supabase.from("listings").update(update).eq("id", id).eq("seller_id", user.id);
  revalidatePath("/binder");
  revalidatePath(`/card/${id}`);
}
