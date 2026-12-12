"use client";

import { useFormStatus } from "react-dom";
import type { ActionState } from "@/lib/types";

export function SubmitButton({
  children,
  pendingText = "Bitte warten…",
  className = "btn-primary w-full",
}: {
  children: React.ReactNode;
  pendingText?: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? pendingText : children}
    </button>
  );
}

export function FormMessage({ state }: { state: ActionState }) {
  if (!state) return null;
  if (state.error)
    return <p role="alert" className="border-l-2 border-alert pl-3 text-sm text-alert">{state.error}</p>;
  if (state.success)
    return <p className="border-l-2 border-ok pl-3 text-sm text-ok">{state.success}</p>;
  return null;
}
