"use client";

import { useActionState } from "react";
import { createOffer } from "@/app/actions/offers";
import { FormMessage, SubmitButton } from "@/components/form-bits";
import { CONDITIONS, LANGUAGES } from "@/lib/constants";
import { formatPrice } from "@/lib/format";
import type { Listing } from "@/lib/types";

type MyCard = Pick<Listing, "id" | "card_name" | "card_code" | "condition" | "language" | "is_parallel" | "price">;

type Props = {
  wantedId: number;
  maxQuantity: number;
  defaultLanguage: string | null;
  parallelRequired: boolean;
  /** Eigene Binder-Karten, passende zuerst */
  myCards: (MyCard & { matches: boolean })[];
};

export function OfferForm({ wantedId, maxQuantity, defaultLanguage, parallelRequired, myCards }: Props) {
  const [state, action] = useActionState(createOffer, undefined);
  if (state?.success) return <FormMessage state={state} />;

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="wanted_id" value={wantedId} />

      {myCards.length > 0 && (
        <div>
          <label className="label" htmlFor="listing_id">Karte aus deinem Binder (optional)</label>
          <select
            id="listing_id"
            name="listing_id"
            defaultValue={myCards.find((c) => c.matches)?.id ?? ""}
            className="input"
            onChange={(e) => {
              // Zustand/Sprache aus der gewählten Binder-Karte übernehmen
              const card = myCards.find((c) => String(c.id) === e.target.value);
              const form = e.target.form;
              if (!card || !form) return;
              (form.elements.namedItem("condition") as HTMLSelectElement).value = card.condition;
              (form.elements.namedItem("language") as HTMLSelectElement).value = card.language;
              (form.elements.namedItem("is_parallel") as HTMLInputElement).checked = card.is_parallel;
              if (card.price != null)
                (form.elements.namedItem("offered_value") as HTMLInputElement).value = String(card.price).replace(".", ",");
            }}
          >
            <option value="">Keine verknüpfen</option>
            {[
              { label: "Passt zur Suche", cards: myCards.filter((c) => c.matches) },
              { label: "Weitere Karten", cards: myCards.filter((c) => !c.matches) },
            ]
              .filter((g) => g.cards.length > 0)
              .map((g) => (
                <optgroup key={g.label} label={g.label}>
                  {g.cards.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.card_name}
                      {c.card_code ? ` (${c.card_code})` : ""}, {c.condition}, {c.language}
                      {c.price != null ? `, ${formatPrice(c.price)}` : ""}
                    </option>
                  ))}
                </optgroup>
              ))}
          </select>
          <p className="mt-1 text-xs text-muted">Optional. Du kannst auch eine Karte anbieten, die nicht in deinem Binder liegt.</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="condition">Zustand</label>
          <select id="condition" name="condition" defaultValue="NM" className="input">
            {CONDITIONS.map((c) => (
              <option key={c.value} value={c.value}>{c.value} – {c.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="language">Sprache</label>
          <select id="language" name="language" defaultValue={defaultLanguage ?? "EN"} className="input">
            {LANGUAGES.map((l) => (
              <option key={l.value} value={l.value}>{l.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="quantity">Anzahl</label>
          <input id="quantity" name="quantity" type="number" min={1} max={maxQuantity} defaultValue={1} className="input" />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="offered_value">Wert pro Stück (€)</label>
          <input id="offered_value" name="offered_value" inputMode="decimal" placeholder="optional" className="input" />
        </div>
        <label className="flex items-center gap-2 self-end pb-2 text-sm">
          <input type="checkbox" name="is_parallel" defaultChecked={parallelRequired} className="h-4 w-4 accent-action" />
          Parallel / Alt Art
        </label>
      </div>

      <div>
        <label className="label" htmlFor="message">Nachricht</label>
        <textarea id="message" name="message" rows={2} maxLength={500} className="input" placeholder="z.B. Hab sie doppelt, kann ich dir Freitag mitbringen." />
      </div>

      <FormMessage state={state} />
      <SubmitButton className="btn-primary" pendingText="Wird gesendet…">Angebot schicken</SubmitButton>
    </form>
  );
}
