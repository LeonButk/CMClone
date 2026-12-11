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

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 px-6 py-8 text-white">
        <h1 className="text-2xl font-bold sm:text-3xl">
          Ich <span className="text-straw">suche</span>
        </h1>
        <p className="mt-1 max-w-xl text-sm text-gray-300">
          Welche Karten fehlen euch noch? Hast du eine davon im Binder, melde dich beim Suchenden.
        </p>
        <form className="mt-5 grid gap-2 sm:grid-cols-[1fr_auto]" action="/wanted">
          <input name="q" defaultValue={q} placeholder="Kartenname, Code oder Set…" className="input !border-transparent text-gray-900" />
          <button className="btn bg-straw text-navy-950 hover:bg-straw-dark">Suchen</button>
          <div className="col-span-full mt-1 grid grid-cols-2 gap-2">
            <select name="rarity" defaultValue={rarity} className="input !border-transparent text-gray-900">
              <option value="">Alle Seltenheiten</option>
              {RARITIES.map((r) => (
                <option key={r.value} value={r.value}>{r.value} – {r.label}</option>
              ))}
            </select>
            <select name="language" defaultValue={language} className="input !border-transparent text-gray-900">
              <option value="">Alle Sprachen</option>
              {LANGUAGES.map((l) => (
                <option key={l.value} value={l.value}>{l.label}</option>
              ))}
            </select>
          </div>
          <div className="col-span-full flex flex-wrap gap-4 text-sm text-gray-300">
            <label className="flex items-center gap-2">
              <input type="checkbox" name="mine" value="1" defaultChecked={mine} className="accent-straw" />
              Nur meine Suchen
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" name="found" value="1" defaultChecked={showFound} className="accent-straw" />
              Gefundene anzeigen
            </label>
          </div>
        </form>
      </section>

      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">
          {count ?? 0} {count === 1 ? "Suche" : "Suchen"}
          {(q || rarity || language || mine || showFound) && (
            <Link href="/wanted" className="ml-3 text-pirate hover:underline">Filter zurücksetzen</Link>
          )}
        </p>
        <Link href="/wanted/new" className="btn-primary">+ Ich suche…</Link>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          Fehler beim Laden: {error.message}
          {error.message.includes("wanted_cards") && " – wurde das aktuelle schema.sql in Supabase ausgeführt?"}
        </p>
      )}

      {items.length === 0 ? (
        <div className="card p-10 text-center text-gray-500">
          <p className="text-lg font-semibold text-gray-700">Noch keine Suchen</p>
          <p className="mt-1 text-sm">Trag ein, welche Karte dir noch fehlt!</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {items.map((w) => (
            <WantedCardTile key={w.id} wanted={w} />
          ))}
        </div>
      )}
    </div>
  );
}
