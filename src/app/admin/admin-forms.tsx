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
        <code className="rounded-lg bg-straw-soft px-3 py-1.5 text-base font-bold tracking-wide text-straw-ink select-all">
          {current ?? "–"}
        </code>
        <button
          type="button"
          className="link text-sm"
          onClick={async () => {
            if (!current) return;
            await navigator.clipboard.writeText(current);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
        >
          {copied ? "Kopiert" : "Kopieren"}
        </button>
      </div>
      <form
        action={action}
        onSubmit={(e) => {
          if (!confirm("Neuen Code erzeugen? Der alte Code funktioniert danach nicht mehr.")) e.preventDefault();
        }}
      >
        <SubmitButton className="btn-secondary" pendingText="Wird erzeugt…">Neuen Code erzeugen</SubmitButton>
      </form>
      {state?.error && <FormMessage state={state} />}
      <p className="text-xs text-muted">
        Bestehende Accounts sind davon nicht betroffen. Nur neue Registrierungen brauchen den neuen Code.
      </p>
    </div>
  );
}

export function BanForm({ userId, username }: { userId: string; username: string }) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(banUser, undefined);
  if (state?.success) return <span className="text-xs font-medium text-alert">Gesperrt</span>;
  if (!open)
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-xs text-alert hover:underline"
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
      <SubmitButton className="btn bg-[#e03131] !px-3 !py-1.5 text-xs text-white hover:opacity-90" pendingText="Wird gesperrt…">
        Endgültig sperren
      </SubmitButton>
      <button type="button" onClick={() => setOpen(false)} className="text-xs text-muted">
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
      <button className="text-xs text-alert hover:underline">
        Löschen
      </button>
    </form>
  );
}
