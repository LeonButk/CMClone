"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth";
import { CONDITIONS, LANGUAGES } from "@/lib/constants";
import { parsePrice } from "@/lib/format";
import type { ActionState } from "@/lib/types";

const opt = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").trim();
  return s === "" ? null : s;
};
const valid = (list: readonly { value: string }[], v: string | null) =>
  v === null || list.some((x) => x.value === v);

export async function createOffer(_: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const wanted_id = Number(formData.get("wanted_id"));
  const quantity = Number(formData.get("quantity") ?? 1);
  const condition = opt(formData.get("condition"));
  const language = opt(formData.get("language"));
  const offered_value = parsePrice(formData.get("offered_value"));
  const listingRaw = opt(formData.get("listing_id"));
  const listing_id = listingRaw ? Number(listingRaw) : null;
  const message = opt(formData.get("message"));

  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 999) return { error: "Ungültige Anzahl." };
  if (!valid(CONDITIONS, condition) || !valid(LANGUAGES, language)) return { error: "Ungültige Auswahl." };
  if (Number.isNaN(offered_value)) return { error: "Ungültiger Wert (oder Feld leer lassen)." };

  const supabase = await createClient();
  const { count } = await supabase
    .from("wanted_offers")
    .select("id", { count: "exact", head: true })
    .eq("wanted_id", wanted_id)
    .eq("offerer_id", user.id)
    .eq("status", "pending");
  if (count) return { error: "Du hast auf diese Suche schon ein offenes Angebot." };

  const { error } = await supabase.from("wanted_offers").insert({
    wanted_id,
    offerer_id: user.id,
    listing_id,
    quantity,
    condition,
    language,
    is_parallel: formData.get("is_parallel") === "on",
    offered_value,
    message,
  });
  if (error) return { error: "Angebot konnte nicht gesendet werden (evtl. wird die Karte nicht mehr gesucht)." };

  revalidatePath("/requests");
  revalidatePath(`/wanted/${wanted_id}`);
  return { success: "Angebot gesendet! Die suchende Person sieht es unter „Anfragen“." };
}

async function callRpc(fn: "accept_offer" | "decline_offer" | "cancel_offer", formData: FormData) {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.rpc(fn, { offer_id: Number(formData.get("id")) });
  revalidatePath("/requests");
  revalidatePath("/wanted");
  if (error) redirect(`/requests?error=${encodeURIComponent(error.message)}`);
}

export async function acceptOffer(formData: FormData) {
  await callRpc("accept_offer", formData);
}
export async function declineOffer(formData: FormData) {
  await callRpc("decline_offer", formData);
}
export async function cancelOffer(formData: FormData) {
  await callRpc("cancel_offer", formData);
}
