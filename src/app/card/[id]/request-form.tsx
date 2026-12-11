"use client";

import { useActionState, useState } from "react";
import { createRequest } from "@/app/actions/requests";
import { FormMessage, SubmitButton } from "@/components/form-bits";
import { formatPrice } from "@/lib/format";
import type { Listing } from "@/lib/types";

export type TradeCard = Pick<
  Listing,
  "id" | "card_name" | "card_code" | "condition" | "language" | "is_parallel" | "price" | "quantity" | "rarity"
>;

type Props = {
  listingId: number;
  maxQuantity: number;
  /** Eigene ausgestellte Karten, die zum Tausch angeboten werden können */
  myCards: TradeCard[];
};

export function RequestForm({ listingId, maxQuantity, myCards }: Props) {
  const [state, action] = useActionState(createRequest, undefined);
  const [mode, setMode] = useState<"request" | "trade">("request");
  const [tradeId, setTradeId] = useState<string>("");
  const tradeCard = myCards.find((c) => String(c.id) === tradeId);

  if (state?.success) return <FormMessage state={state} />;

  const tab = (m: typeof mode, label: string) => (
    <button
      type="button"
      onClick={() => setMode(m)}
      className={`flex-1 rounded-md px-3 py-1.5 text-sm font-semibold transition ${
        mode === m ? "bg-white text-navy-900 shadow" : "text-gray-500 hover:text-gray-800"
      }`}
    >
      {label}
    </button>
  );

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="listing_id" value={listingId} />
      <input type="hidden" name="mode" value={mode} />

      <div className="flex gap-1 rounded-lg bg-gray-100 p-1">
        {tab("request", "Anfrage")}
        {tab("trade", "🔄 Tausch vorschlagen")}
      </div>

      {mode === "trade" && (
        <div className="space-y-3 rounded-lg border border-straw/60 bg-amber-50/50 p-3">
          {myCards.length === 0 ? (
            <p className="text-sm text-gray-600">
              Du hast noch keine Karten in deinem Binder. Leg zuerst eine Karte in deinen Binder, die du tauschen
              würdest.
            </p>
          ) : (
            <>
              <div>
                <label className="label" htmlFor="trade_listing_id">Ich gebe dir dafür …</label>
                <select
                  id="trade_listing_id"
                  name="trade_listing_id"
                  value={tradeId}
                  onChange={(e) => setTradeId(e.target.value)}
                  required
                  className="input"
                >
                  <option value="">– Karte aus meinem Binder wählen –</option>
                  {myCards.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.card_name}
                      {c.card_code ? ` (${c.card_code})` : ""} · {c.condition} · {c.language}
                      {c.is_parallel ? " · Parallel" : ""}
                      {c.price != null ? ` · ${formatPrice(c.price)}` : ""}
                    </option>
                  ))}
                </select>
              </div>
              {tradeCard && tradeCard.quantity > 1 && (
                <div className="w-32">
                  <label className="label" htmlFor="trade_quantity">Anzahl davon</label>
                  <input
                    id="trade_quantity"
                    name="trade_quantity"
                    type="number"
                    min={1}
                    max={tradeCard.quantity}
                    defaultValue={1}
                    className="input"
                  />
                </div>
              )}
            </>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="quantity">{mode === "trade" ? "… für Anzahl dieser Karte" : "Anzahl"}</label>
          <input id="quantity" name="quantity" type="number" min={1} max={maxQuantity} defaultValue={1} className="input" />
        </div>
        {mode === "request" && (
          <div>
            <label className="label" htmlFor="offered_price">Wertvorschlag (€)</label>
            <input id="offered_price" name="offered_price" inputMode="decimal" placeholder="optional" className="input" />
          </div>
        )}
      </div>

      <div>
        <label className="label" htmlFor="message">Nachricht</label>
        <textarea
          id="message"
          name="message"
          rows={2}
          maxLength={500}
          className="input"
          placeholder={
            mode === "trade"
              ? "z.B. Ich hab die doppelt – wäre das ein fairer Tausch für dich?"
              : "z.B. Die fehlt mir noch – würdest du sie hergeben?"
          }
        />
      </div>

      <FormMessage state={state} />
      <SubmitButton pendingText="Wird gesendet…">
        {mode === "trade" ? "Tausch vorschlagen" : "Anfrage senden"}
      </SubmitButton>
    </form>
  );
}
