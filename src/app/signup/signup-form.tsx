"use client";

import { useActionState } from "react";
import { signup } from "@/app/actions/auth";
import { FormMessage, SubmitButton } from "@/components/form-bits";

export function SignupForm() {
  const [state, action] = useActionState(signup, undefined);
  if (state?.success) return <FormMessage state={state} />;
  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="label" htmlFor="invite_code">Einladungscode</label>
        <input id="invite_code" name="invite_code" required className="input" placeholder="Bekommst du von deinen Freunden" />
      </div>
      <div>
        <label className="label" htmlFor="username">Benutzername</label>
        <input id="username" name="username" required minLength={3} maxLength={20} pattern="[a-zA-Z0-9_]+" className="input" placeholder="z.B. strawhat_luffy" />
        <p className="mt-1 text-xs text-gray-500">3–20 Zeichen: Buchstaben, Zahlen, _</p>
      </div>
      <div>
        <label className="label" htmlFor="email">E-Mail</label>
        <input id="email" name="email" type="email" required autoComplete="email" className="input" />
      </div>
      <div>
        <label className="label" htmlFor="password">Passwort</label>
        <input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" className="input" />
      </div>
      <FormMessage state={state} />
      <SubmitButton pendingText="Account wird erstellt…">Account erstellen</SubmitButton>
    </form>
  );
}
