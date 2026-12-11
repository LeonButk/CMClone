import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { CONDITIONS, LANGUAGES, RARITIES, SORTS } from "@/lib/constants";
import { ListingCard } from "@/components/listing-card";
import type { ListingWithSeller } from "@/lib/types";

const PAGE_SIZE = 48;

type Search = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function MarketplacePage({ searchParams }: PageProps<"/">) {
  const sp: Search = await searchParams;
  const q = one(sp.q).trim();
  const rarity = one(sp.rarity);
  const language = one(sp.language);
  const condition = one(sp.condition);
  const sort = one(sp.sort) || "new";
  const parallel = one(sp.parallel) === "1";
  const showSold = one(sp.sold) === "1";
  const page = Math.max(1, Number(one(sp.page)) || 1);

  const supabase = await createClient();
  let query = supabase
    .from("listings")
    .select("*, seller:profiles(id, username, display_name, city)", { count: "exact" });

  if (!showSold) query = query.eq("status", "active");
  if (q) {
    // Zeichen entfernen, die die PostgREST-Filtersyntax stören würden
    const term = q.replace(/[,()*%\\"']/g, " ").trim();
    if (term) query = query.or(`card_name.ilike.%${term}%,card_code.ilike.%${term}%,set_name.ilike.%${term}%`);
  }
  if (rarity) query = query.eq("rarity", rarity);
  if (language) query = query.eq("language", language);
  if (condition) query = query.eq("condition", condition);
  if (parallel) query = query.eq("is_parallel", true);

  if (sort === "price_asc") query = query.order("price", { ascending: true, nullsFirst: false });
  else if (sort === "price_desc") query = query.order("price", { ascending: false, nullsFirst: false });
  else if (sort === "name") query = query.order("card_name", { ascending: true });
  else query = query.order("created_at", { ascending: false });

  const from = (page - 1) * PAGE_SIZE;
  const { data, count, error } = await query.range(from, from + PAGE_SIZE - 1);
  const listings = (data ?? []) as ListingWithSeller[];
  const total = count ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const pageHref = (p: number) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) if (one(v) && k !== "page") params.set(k, one(v));
    if (p > 1) params.set("page", String(p));
    return `/?${params.toString()}`;
  };

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 px-6 py-8 text-white">
        <h1 className="text-2xl font-bold sm:text-3xl">
          Ausstellen <span className="text-straw">– eure Binder</span>
        </h1>
        <p className="mt-1 max-w-xl text-sm text-gray-300">
          Zeigt her, was ihr gezogen habt! Stöbert durch die Sammlungen eurer Freunde und schickt eine Anfrage, wenn euch eine Karte gefällt.
        </p>

        <form className="mt-5 grid gap-2 sm:grid-cols-[1fr_auto]" action="/">
          <input
            name="q"
            defaultValue={q}
            placeholder="Kartenname, Code (z.B. OP05-119) oder Set…"
            className="input !border-transparent text-gray-900"
          />
          <button className="btn bg-straw text-navy-950 hover:bg-straw-dark">Suchen</button>

          <div className="col-span-full mt-1 grid grid-cols-2 gap-2 sm:grid-cols-4">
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
            <select name="condition" defaultValue={condition} className="input !border-transparent text-gray-900">
              <option value="">Jeder Zustand</option>
              {CONDITIONS.map((c) => (
                <option key={c.value} value={c.value}>{c.value} – {c.label}</option>
              ))}
            </select>
            <select name="sort" defaultValue={sort} className="input !border-transparent text-gray-900">
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
          <div className="col-span-full flex flex-wrap gap-4 text-sm text-gray-300">
            <label className="flex items-center gap-2">
              <input type="checkbox" name="parallel" value="1" defaultChecked={parallel} className="accent-straw" />
              Nur Parallel / Alt Art
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" name="sold" value="1" defaultChecked={showSold} className="accent-straw" />
              Vergebene anzeigen
            </label>
          </div>
        </form>
      </section>

      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">
          {total} {total === 1 ? "Karte" : "Karten"}
          {(q || rarity || language || condition || parallel) && (
            <Link href="/" className="ml-3 text-pirate hover:underline">Filter zurücksetzen</Link>
          )}
        </p>
        <Link href="/add" className="btn-primary">+ Karte ausstellen</Link>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          Fehler beim Laden: {error.message}
        </p>
      )}

      {listings.length === 0 ? (
        <div className="card p-10 text-center text-gray-500">
          <p className="text-lg font-semibold text-gray-700">Keine Karten gefunden</p>
          <p className="mt-1 text-sm">Leg die erste Karte in deinen Binder!</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {listings.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </div>
      )}

      {pages > 1 && (
        <nav className="flex items-center justify-center gap-2">
          {page > 1 && <Link href={pageHref(page - 1)} className="btn-secondary">← Zurück</Link>}
          <span className="text-sm text-gray-600">Seite {page} von {pages}</span>
          {page < pages && <Link href={pageHref(page + 1)} className="btn-secondary">Weiter →</Link>}
        </nav>
      )}
    </div>
  );
}
