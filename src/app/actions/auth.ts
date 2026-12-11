"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/types";

const safeNext = (next: FormDataEntryValue | null) => {
  const n = String(next ?? "");
  return n.startsWith("/") && !n.startsWith("//") ? n : "/";
};

export async function login(_: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.code === "user_banned") return { error: "Dieser Account wurde gesperrt." };
    if (error.code === "email_not_confirmed")
      return { error: "Bitte bestätige zuerst deine E-Mail-Adresse (Link im Postfach)." };
    return { error: "E-Mail oder Passwort ist falsch." };
  }
  redirect(safeNext(formData.get("next")));
}

export async function signup(_: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const username = String(formData.get("username") ?? "").trim();
  const inviteCode = String(formData.get("invite_code") ?? "").trim();

  if (!/^[a-zA-Z0-9_]{3,20}$/.test(username))
    return { error: "Benutzername: 3–20 Zeichen, nur Buchstaben, Zahlen und _." };
  if (password.length < 8) return { error: "Das Passwort muss mindestens 8 Zeichen lang sein." };

  const supabase = await createClient();

  const { data: codeOk } = await supabase.rpc("check_invite_code", { code: inviteCode });
  if (!codeOk) return { error: "Der Einladungscode ist falsch." };

  const { data: nameFree } = await supabase.rpc("username_available", { name: username });
  if (!nameFree) return { error: "Dieser Benutzername ist schon vergeben." };

  const origin = (await headers()).get("origin") ?? "";
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { username, invite_code: inviteCode },
      emailRedirectTo: `${origin}/auth/callback`,
    },
  });

  if (error) {
    if (error.code === "user_already_exists")
      return { error: "Für diese E-Mail gibt es schon einen Account." };
    if (error.code === "weak_password") return { error: "Das Passwort ist zu schwach." };
    return { error: `Registrierung fehlgeschlagen: ${error.message}` };
  }

  // Ist "Confirm email" in Supabase aktiv, gibt es noch keine Session.
  if (!data.session) {
    return { success: "Fast geschafft! Wir haben dir eine E-Mail geschickt – bitte bestätige deine Adresse." };
  }
  redirect("/");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
