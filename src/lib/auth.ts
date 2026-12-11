import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

/** Aktueller User inkl. Profil – oder null. Pro Request nur einmal abgefragt. */
export const getCurrentUser = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single<Profile>();

  const { data: ban } = await supabase
    .from("user_bans")
    .select("reason, banned_at")
    .eq("user_id", userId)
    .maybeSingle<{ reason: string | null; banned_at: string }>();

  return { id: userId, email: data.claims.email as string | undefined, profile, ban };
});

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

/** Nur für Admins – alle anderen landen auf der Startseite. */
export async function requireAdmin() {
  const user = await requireUser();
  if (!user.profile?.is_admin || user.ban) redirect("/");
  return user;
}
