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

  const filtered = !!(q || rarity || language || condition || parallel || showSold || sort !== "new");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="page-title">Ausstellen</h1>
          <p className="page-intro">
            Die Sammlungen eurer Freunde. Öffne eine Karte, um eine Anfrage oder einen Tausch zu schicken.
          </p>
        </div>
        <Link href="/add" className="btn-primary">Karte ausstellen</Link>
      </div>

      <form action="/" className="card space-y-3 p-3 sm:p-4">
        <div className="flex gap-2">
          <input
            name="q"
            type="search"
            defaultValue={q}
            aria-label="Suche"
            placeholder="Kartenname, Code (z.B. OP05-119) oder Set"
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
          <select name="condition" defaultValue={condition} aria-label="Zustand" className="input w-auto flex-1 sm:flex-none">
            <option value="">Jeder Zustand</option>
            {CONDITIONS.map((c) => (
              <option key={c.value} value={c.value}>{c.value} – {c.label}</option>
            ))}
          </select>
          <select name="sort" defaultValue={sort} aria-label="Sortierung" className="input w-auto flex-1 sm:flex-none">
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          <label className="flex items-center gap-2 px-1 text-sm">
            <input type="checkbox" name="parallel" value="1" defaultChecked={parallel} className="accent-action" />
            Nur Parallel / Alt Art
          </label>
          <label className="flex items-center gap-2 px-1 text-sm">
            <input type="checkbox" name="sold" value="1" defaultChecked={showSold} className="accent-action" />
            Vergebene anzeigen
          </label>
        </div>
      </form>

      <p className="text-sm text-muted">
        {total} {total === 1 ? "Karte" : "Karten"}
        {filtered && (
          <Link href="/" className="link ml-4">Filter zurücksetzen</Link>
        )}
      </p>

      {error && <p role="alert" className="text-sm text-alert">Fehler beim Laden: {error.message}</p>}

      {listings.length === 0 ? (
        <div className="card px-6 py-12 text-center">
          <p className="text-base font-semibold">Keine Karten gefunden.</p>
          <p className="mt-1 text-sm text-muted">
            {filtered ? "Versuch es mit weniger Filtern." : "Leg die erste Karte in deinen Binder."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {listings.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </div>
      )}

      {pages > 1 && (
        <nav className="flex items-center justify-center gap-3 pt-2 text-sm">
          {page > 1 && <Link href={pageHref(page - 1)} className="btn-secondary">Vorherige Seite</Link>}
          <span className="text-muted">Seite {page} von {pages}</span>
          {page < pages && <Link href={pageHref(page + 1)} className="btn-secondary">Nächste Seite</Link>}
        </nav>
      )}
    </div>
  );
}
