"use client";

import { useActionState } from "react";
import { CONDITIONS, LANGUAGES, RARITIES } from "@/lib/constants";
import type { ActionState, WantedCard } from "@/lib/types";
import { FormMessage, SubmitButton } from "./form-bits";
import { ImagePicker } from "./image-picker";

type Props = {
  userId: string;
  wanted?: WantedCard;
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
};

export function WantedForm({ userId, wanted, action }: Props) {
  const [state, formAction] = useActionState(action, undefined);
  return (
    <form action={formAction} className="card grid max-w-4xl gap-8 p-5 sm:p-6 md:grid-cols-[220px_1fr]">
      {wanted && <input type="hidden" name="id" value={wanted.id} />}
      <ImagePicker userId={userId} initialPath={wanted?.image_path ?? null} />

      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
          <div>
            <label className="label" htmlFor="card_name">Welche Karte suchst du?</label>
            <input id="card_name" name="card_name" required maxLength={120} defaultValue={wanted?.card_name} className="input" placeholder="Roronoa Zoro" />
          </div>
          <div>
            <label className="label" htmlFor="card_code">Kartennummer <span className="font-normal text-faint">optional</span></label>
            <input id="card_code" name="card_code" maxLength={20} defaultValue={wanted?.card_code ?? ""} className="input uppercase" placeholder="OP01-025" />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="set_name">Set / Edition <span className="font-normal text-faint">optional</span></label>
            <input id="set_name" name="set_name" maxLength={80} defaultValue={wanted?.set_name ?? ""} className="input" placeholder="Romance Dawn" />
          </div>
          <div>
            <label className="label" htmlFor="rarity">Seltenheit</label>
            <select id="rarity" name="rarity" defaultValue={wanted?.rarity ?? ""} className="input">
              <option value="">egal</option>
              {RARITIES.map((r) => (
                <option key={r.value} value={r.value}>{r.value} – {r.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="min_condition">Mindestens Zustand</label>
            <select id="min_condition" name="min_condition" defaultValue={wanted?.min_condition ?? ""} className="input">
              <option value="">egal</option>
              {CONDITIONS.map((c) => (
                <option key={c.value} value={c.value}>{c.value} – {c.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="language">Sprache</label>
            <select id="language" name="language" defaultValue={wanted?.language ?? ""} className="input">
              <option value="">egal</option>
              {LANGUAGES.map((l) => (
                <option key={l.value} value={l.value}>{l.label}</option>
              ))}
            </select>
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="is_parallel" defaultChecked={wanted?.is_parallel} className="h-4 w-4 accent-action" />
          Nur Parallel / Alternate Art
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="max_value">Ist mir bis zu (€) wert</label>
            <input id="max_value" name="max_value" inputMode="decimal" defaultValue={wanted?.max_value != null ? String(wanted.max_value).replace(".", ",") : ""} className="input" placeholder="optional" />
          </div>
          <div>
            <label className="label" htmlFor="quantity">Anzahl</label>
            <input id="quantity" name="quantity" type="number" min={1} max={999} defaultValue={wanted?.quantity ?? 1} className="input" />
          </div>
        </div>

        <div>
          <label className="label" htmlFor="comment">Kommentar <span className="font-normal text-faint">optional</span></label>
          <textarea id="comment" name="comment" rows={3} maxLength={500} defaultValue={wanted?.comment ?? ""} className="input" placeholder="z.B. fehlt mir noch für mein Zoro-Deck, tausche auch" />
        </div>

        <FormMessage state={state} />
        <SubmitButton pendingText="Speichern…" className="btn-primary">
          {wanted ? "Änderungen speichern" : "Suche veröffentlichen"}
        </SubmitButton>
      </div>
    </form>
  );
}
