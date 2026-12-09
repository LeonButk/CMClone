"use client";

import { useActionState } from "react";
import { updateProfile } from "@/app/actions/profile";
import { FormMessage, SubmitButton } from "@/components/form-bits";
import type { Profile } from "@/lib/types";

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, action] = useActionState(updateProfile, undefined);
  return (
    <form action={action} className="space-y-4">
      <div>
        <span className="label">Benutzername</span>
        <p className="text-sm text-gray-700">@{profile.username}</p>
      </div>
      <div>
        <label className="label" htmlFor="display_name">Anzeigename</label>
        <input id="display_name" name="display_name" maxLength={50} defaultValue={profile.display_name ?? ""} className="input" />
      </div>
      <div>
        <label className="label" htmlFor="contact">Kontakt</label>
        <input id="contact" name="contact" maxLength={200} defaultValue={profile.contact ?? ""} className="input" placeholder="z.B. Discord: luffy123 · WhatsApp-Gruppe" />
        <p className="mt-1 text-xs text-gray-500">Sehen alle eingeloggten Freunde – so können sie dich erreichen.</p>
      </div>
      <div>
        <label className="label" htmlFor="city">Ort</label>
        <input id="city" name="city" maxLength={60} defaultValue={profile.city ?? ""} className="input" placeholder="z.B. Köln" />
      </div>
      <FormMessage state={state} />
      <SubmitButton className="btn-primary" pendingText="Speichern…">Speichern</SubmitButton>
    </form>
  );
}
