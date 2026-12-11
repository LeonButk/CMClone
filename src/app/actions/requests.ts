"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth";
import { parsePrice } from "@/lib/format";
import type { ActionState } from "@/lib/types";

export async function createRequest(_: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const listing_id = Number(formData.get("listing_id"));
  const quantity = Number(formData.get("quantity") ?? 1);
  const isTrade = formData.get("mode") === "trade";
  const offered_price = isTrade ? null : parsePrice(formData.get("offered_price"));
  const trade_listing_id = isTrade ? Number(formData.get("trade_listing_id")) || null : null;
  const trade_quantity = isTrade ? Number(formData.get("trade_quantity") ?? 1) : 1;
  const message = String(formData.get("message") ?? "").trim() || null;

  if (!Number.isInteger(quantity) || quantity < 1) return { error: "Ungültige Anzahl." };
  if (Number.isNaN(offered_price)) return { error: "Ungültiger Wertvorschlag." };
  if (isTrade && !trade_listing_id) return { error: "Bitte wähle eine Karte aus deinem Binder für den Tausch." };
  if (!Number.isInteger(trade_quantity) || trade_quantity < 1) return { error: "Ungültige Anzahl für die Tauschkarte." };

  const supabase = await createClient();
  const { count } = await supabase
    .from("purchase_requests")
    .select("id", { count: "exact", head: true })
    .eq("listing_id", listing_id)
    .eq("buyer_id", user.id)
    .eq("status", "pending");
  if (count) return { error: "Du hast für diese Karte schon eine offene Anfrage." };

  const { error } = await supabase.from("purchase_requests").insert({
    listing_id,
    buyer_id: user.id,
    quantity,
    offered_price,
    is_trade: isTrade,
    trade_listing_id,
    trade_quantity,
    message,
  });
  if (error)
    return {
      error: isTrade
        ? "Tauschvorschlag konnte nicht gesendet werden (Karte nicht mehr verfügbar oder Anzahl zu hoch)."
        : "Anfrage konnte nicht gesendet werden (evtl. nicht mehr verfügbar).",
    };

  revalidatePath("/requests");
  return {
    success: isTrade
      ? "Tauschvorschlag gesendet! Der Besitzer sieht ihn unter „Anfragen“."
      : "Anfrage gesendet! Der Besitzer sieht sie unter „Anfragen“.",
  };
}

async function callRpc(fn: "accept_request" | "decline_request" | "cancel_request", formData: FormData) {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.rpc(fn, { request_id: Number(formData.get("id")) });
  revalidatePath("/requests");
  revalidatePath("/binder");
  // Fehler (z.B. „Tauschkarte nicht mehr verfügbar“) auf der Anfragen-Seite anzeigen
  if (error) redirect(`/requests?error=${encodeURIComponent(error.message)}`);
}

export async function acceptRequest(formData: FormData) {
  await callRpc("accept_request", formData);
}
export async function declineRequest(formData: FormData) {
  await callRpc("decline_request", formData);
}
export async function cancelRequest(formData: FormData) {
  await callRpc("cancel_request", formData);
}
