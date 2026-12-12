import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth";
import { LANGUAGES, RARITIES } from "@/lib/constants";
import { WantedCardTile } from "@/components/wanted-card";
import type { WantedWithUser } from "@/lib/types";

export const metadata = { title: "Ich suche" };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function WantedPage({ searchParams }: PageProps<"/wanted">) {
  const sp = await searchParams;
  const user = await requireUser();
  const q = one(sp.q).trim();
  const rarity = one(sp.rarity);
  const language = one(sp.language);
  const mine = one(sp.mine) === "1";
  const showFound = one(sp.found) === "1";

  const supabase = await createClient();
  let query = supabase
    .from("wanted_cards")
    .select("*, user:profiles(id, username, display_name, city, contact)", { count: "exact" })
    .order("created_at", { ascending: false })
    .limit(120);

  if (!showFound && !mine) query = query.eq("status", "active");
  if (mine) query = query.eq("user_id", user.id);
  if (q) {
    const term = q.replace(/[,()*%\\"']/g, " ").trim();
    if (term) query = query.or(`card_name.ilike.%${term}%,card_code.ilike.%${term}%,set_name.ilike.%${term}%`);
  }
  if (rarity) query = query.eq("rarity", rarity);
  if (language) query = query.eq("language", language);

  const { data, count, error } = await query;
  const items = (data ?? []) as WantedWithUser[];

  const filtered = !!(q || rarity || language || mine || showFound);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="page-title">Ich suche</h1>
          <p className="page-intro">
            Karten, die euch noch fehlen. Hast du eine davon, öffne die Suche und schick ein Angebot.
          </p>
        </div>
        <Link href="/wanted/new" className="btn-primary">Suche eintragen</Link>
      </div>

      <form action="/wanted" className="card space-y-3 p-3 sm:p-4">
        <div className="flex gap-2">
          <input
            name="q"
            type="search"
            defaultValue={q}
            aria-label="Suche"
            placeholder="Kartenname, Code oder Set"
            className="input"
          />
          <button className="btn-secondary">Suchen</button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select name="rarity" defaultValue={rarity} aria-label="Seltenheit" className="input w-auto flex-1 sm:flex-none">
            <option value="">Alle Seltenheiten</option>
            {RARITIES.map((r) => (
              <option key={r.value} value={r.value}>{r.value} – {r.label}</option>
            ))}
          </select>
          <select name="language" defaultValue={language} aria-label="Sprache" className="input w-auto flex-1 sm:flex-none">
            <option value="">Alle Sprachen</option>
            {LANGUAGES.map((l) => (
              <option key={l.value} value={l.value}>{l.label}</option>
            ))}
          </select>
          <label className="flex items-center gap-2 px-1 text-sm">
            <input type="checkbox" name="mine" value="1" defaultChecked={mine} className="accent-action" />
            Nur meine Suchen
          </label>
          <label className="flex items-center gap-2 px-1 text-sm">
            <input type="checkbox" name="found" value="1" defaultChecked={showFound} className="accent-action" />
            Gefundene anzeigen
          </label>
        </div>
      </form>

      <p className="text-sm text-muted">
        {count ?? 0} {count === 1 ? "Suche" : "Suchen"}
        {filtered && <Link href="/wanted" className="link ml-4">Filter zurücksetzen</Link>}
      </p>

      {error && <p role="alert" className="text-sm text-alert">Fehler beim Laden: {error.message}</p>}

      {items.length === 0 ? (
        <div className="card px-6 py-12 text-center">
          <p className="text-base font-semibold">Keine Suchen gefunden.</p>
          <p className="mt-1 text-sm text-muted">
            {filtered ? "Versuch es mit weniger Filtern." : "Trag ein, welche Karte dir noch fehlt."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {items.map((w) => (
            <WantedCardTile key={w.id} wanted={w} />
          ))}
        </div>
      )}
    </div>
  );
}
