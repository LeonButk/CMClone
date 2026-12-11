"use client";

import { useActionState } from "react";
import { createRequest } from "@/app/actions/requests";
import { FormMessage, SubmitButton } from "@/components/form-bits";

export function RequestForm({ listingId, maxQuantity }: { listingId: number; maxQuantity: number }) {
  const [state, action] = useActionState(createRequest, undefined);
  if (state?.success) return <FormMessage state={state} />;
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="listing_id" value={listingId} />
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="quantity">Anzahl</label>
          <input id="quantity" name="quantity" type="number" min={1} max={maxQuantity} defaultValue={1} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="offered_price">Wertvorschlag (€)</label>
          <input id="offered_price" name="offered_price" inputMode="decimal" placeholder="optional" className="input" />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="message">Nachricht</label>
        <textarea id="message" name="message" rows={2} maxLength={500} className="input" placeholder="z.B. Die fehlt mir noch – würdest du sie hergeben oder tauschen?" />
      </div>
      <FormMessage state={state} />
      <SubmitButton pendingText="Wird gesendet…">Anfrage senden</SubmitButton>
    </form>
  );
}
