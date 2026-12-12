"use client";

import { useActionState } from "react";
import { CONDITIONS, LANGUAGES, RARITIES } from "@/lib/constants";
import type { ActionState, Listing } from "@/lib/types";
import { FormMessage, SubmitButton } from "./form-bits";
import { ImagePicker } from "./image-picker";

type Props = {
  userId: string;
  listing?: Listing;
  /** Vorbelegte Felder, z.B. aus einer „Ich suche“-Anzeige */
  defaults?: Partial<Listing>;
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
};

export function ListingForm({ userId, listing, defaults, action }: Props) {
  const d = listing ?? defaults;
  const [state, formAction] = useActionState(action, undefined);
  return (
    <form action={formAction} className="card grid max-w-4xl gap-8 p-5 sm:p-6 md:grid-cols-[220px_1fr]">
      {listing && <input type="hidden" name="id" value={listing.id} />}
      <ImagePicker userId={userId} initialPath={listing?.image_path ?? null} />

      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
          <div>
            <label className="label" htmlFor="card_name">Kartenname</label>
            <input id="card_name" name="card_name" required maxLength={120} defaultValue={d?.card_name} className="input" placeholder="Monkey.D.Luffy" />
          </div>
          <div>
            <label className="label" htmlFor="card_code">Kartennummer <span className="font-normal text-faint">optional</span></label>
            <input id="card_code" name="card_code" maxLength={20} defaultValue={d?.card_code ?? ""} className="input uppercase" placeholder="OP05-119" />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="set_name">Set / Edition <span className="font-normal text-faint">optional</span></label>
            <input id="set_name" name="set_name" maxLength={80} defaultValue={d?.set_name ?? ""} className="input" placeholder="Awakening of the New Era" />
          </div>
          <div>
            <label className="label" htmlFor="rarity">Seltenheit <span className="font-normal text-faint">optional</span></label>
            <select id="rarity" name="rarity" defaultValue={d?.rarity ?? ""} className="input">
              <option value="">Keine Angabe</option>
              {RARITIES.map((r) => (
                <option key={r.value} value={r.value}>{r.value} – {r.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="condition">Zustand</label>
            <select id="condition" name="condition" defaultValue={d?.condition ?? "NM"} className="input">
              {CONDITIONS.map((c) => (
                <option key={c.value} value={c.value}>{c.value} – {c.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="language">Sprache</label>
            <select id="language" name="language" defaultValue={d?.language ?? "EN"} className="input">
              {LANGUAGES.map((l) => (
                <option key={l.value} value={l.value}>{l.label}</option>
              ))}
            </select>
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="is_parallel" defaultChecked={d?.is_parallel} className="h-4 w-4 accent-action" />
          Parallel / Alternate Art
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="price">Wert pro Stück (€) <span className="font-normal text-faint">optional</span></label>
            <input id="price" name="price" inputMode="decimal" defaultValue={listing?.price != null ? String(listing.price).replace(".", ",") : ""} className="input" placeholder="4,50" />
          </div>
          <div>
            <label className="label" htmlFor="quantity">Anzahl</label>
            <input id="quantity" name="quantity" type="number" min={1} max={999} required defaultValue={listing?.quantity || 1} className="input" />
          </div>
        </div>

        <div>
          <label className="label" htmlFor="comment">Kommentar <span className="font-normal text-faint">optional</span></label>
          <textarea id="comment" name="comment" rows={3} maxLength={500} defaultValue={d?.comment ?? ""} className="input" placeholder="z.B. Pull aus meinem ersten Display, leichter Kratzer hinten" />
        </div>

        <FormMessage state={state} />
        <SubmitButton pendingText="Speichern…" className="btn-primary">
          {listing ? "Änderungen speichern" : "In den Binder legen"}
        </SubmitButton>
      </div>
    </form>
  );
}
