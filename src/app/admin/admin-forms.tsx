"use client";

import { useActionState, useState } from "react";
import { adminDelete, banUser, regenerateInviteCode } from "@/app/actions/admin";
import { FormMessage, SubmitButton } from "@/components/form-bits";

export function InviteCodeBox({ code }: { code: string | null }) {
  const [state, action] = useActionState(regenerateInviteCode, undefined);
  const [copied, setCopied] = useState(false);
  const current = state?.success?.replace("Neuer Code: ", "") ?? code;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <code className="rounded-lg bg-navy-950 px-4 py-2 font-mono text-lg font-bold tracking-wider text-straw">
          {current ?? "–"}
        </code>
        <button
          type="button"
          className="btn-secondary !px-3 !py-1.5 text-xs"
          onClick={async () => {
            if (!current) return;
            await navigator.clipboard.writeText(current);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
        >
          {copied ? "Kopiert ✓" : "Kopieren"}
        </button>
      </div>
      <form
        action={action}
        onSubmit={(e) => {
          if (!confirm("Neuen Code erzeugen? Der alte Code funktioniert danach nicht mehr.")) e.preventDefault();
        }}
      >
        <SubmitButton className="btn-dark" pendingText="Wird erzeugt…">Neuen Code erzeugen</SubmitButton>
      </form>
      {state?.error && <FormMessage state={state} />}
      <p className="text-xs text-gray-500">
        Bestehende Accounts sind davon nicht betroffen – nur neue Registrierungen brauchen den neuen Code.
      </p>
    </div>
  );
}

export function BanForm({ userId, username }: { userId: string; username: string }) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(banUser, undefined);
  if (state?.success) return <span className="text-xs font-semibold text-red-600">gesperrt</span>;
  if (!open)
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="btn border border-red-200 bg-white !px-3 !py-1.5 text-xs text-red-600 hover:bg-red-50"
      >
        Sperren
      </button>
    );
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="user_id" value={userId} />
      <input
        name="reason"
        maxLength={500}
        placeholder={`Grund für @${username} (optional)`}
        className="input !w-56 !py-1.5 text-xs"
        autoFocus
      />
      <SubmitButton className="btn bg-red-600 !px-3 !py-1.5 text-xs text-white hover:bg-red-700" pendingText="…">
        Endgültig sperren
      </SubmitButton>
      <button type="button" onClick={() => setOpen(false)} className="text-xs text-gray-500">
        Abbrechen
      </button>
      {state?.error && <FormMessage state={state} />}
    </form>
  );
}

export function AdminDeleteButton({ id, kind, name }: { id: number; kind: "card" | "wanted"; name: string }) {
  return (
    <form
      action={adminDelete}
      onSubmit={(e) => {
        if (!confirm(`„${name}“ wirklich löschen? Das kann nicht rückgängig gemacht werden.`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="kind" value={kind} />
      <button className="btn border border-red-200 bg-white !px-3 !py-1 text-xs text-red-600 hover:bg-red-50">
        Löschen
      </button>
    </form>
  );
}
