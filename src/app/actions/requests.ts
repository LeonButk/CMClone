"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth";
import { parsePrice } from "@/lib/format";
import type { ActionState } from "@/lib/types";

export async function createRequest(_: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const listing_id = Number(formData.get("listing_id"));
  const quantity = Number(formData.get("quantity") ?? 1);
  const offered_price = parsePrice(formData.get("offered_price"));
  const message = String(formData.get("message") ?? "").trim() || null;

  if (!Number.isInteger(quantity) || quantity < 1) return { error: "Ungültige Anzahl." };
  if (Number.isNaN(offered_price)) return { error: "Ungültiger Wertvorschlag." };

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
    message,
  });
  if (error) return { error: "Anfrage konnte nicht gesendet werden (evtl. nicht mehr verfügbar)." };

  revalidatePath("/requests");
  return { success: "Anfrage gesendet! Der Besitzer sieht sie unter „Anfragen“." };
}

async function callRpc(fn: "accept_request" | "decline_request" | "cancel_request", formData: FormData) {
  await requireUser();
  const supabase = await createClient();
  await supabase.rpc(fn, { request_id: Number(formData.get("id")) });
  revalidatePath("/requests");
  revalidatePath("/binder");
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
