import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { CONDITIONS, LANGUAGES, RARITIES, labelOf } from "@/lib/constants";
import { formatDate, formatPrice } from "@/lib/format";
import type { Listing, ListingWithSeller, WantedWithUser } from "@/lib/types";
import { CardImage } from "@/components/card-image";
import { CardAttributes } from "@/components/badges";
import { ListingCard } from "@/components/listing-card";
import { deleteWanted, setWantedStatus } from "@/app/actions/wanted";
import { OfferForm } from "./offer-form";

export default async function WantedDetailPage({ params }: PageProps<"/wanted/[id]">) {
  const { id } = await params;
  const user = await requireUser();
  const supabase = await createClient();

  const { data } = await supabase
    .from("wanted_cards")
    .select("*, user:profiles(id, username, display_name, city, contact)")
    .eq("id", Number(id))
    .maybeSingle();
  if (!data) notFound();
  const wanted = data as WantedWithUser;
  const isOwner = wanted.user_id === user.id;
  const found = wanted.status === "found";

  // Passende Karten aus den Bindern der anderen
  let match = supabase
    .from("listings")
    .select("*, seller:profiles(id, username, display_name, city)")
    .eq("status", "active")
    .neq("seller_id", wanted.user_id)
    .limit(12);
  match = wanted.card_code
    ? match.eq("card_code", wanted.card_code)
    : match.ilike("card_name", `%${wanted.card_name.replace(/[%_\\]/g, "\\$&")}%`);
  if (wanted.is_parallel) match = match.eq("is_parallel", true);
  const { data: matchData } = await match;
  const matches = (matchData ?? []) as ListingWithSeller[];

  // Für das Angebotsformular: eigene Binder-Karten (passende zuerst) und ob schon ein Angebot offen ist
  let myCards: (Listing & { matches: boolean })[] = [];
  let pendingMine = 0;
  let openOffers = 0;
  if (isOwner) {
    const { count } = await supabase
      .from("wanted_offers")
      .select("id", { count: "exact", head: true })
      .eq("wanted_id", wanted.id)
      .eq("status", "pending");
    openOffers = count ?? 0;
  } else {
    const [{ data: mine }, { count }] = await Promise.all([
      supabase
        .from("listings")
        .select("*")
        .eq("seller_id", user.id)
        .eq("status", "active")
        .order("card_name")
        .limit(300),
      supabase
        .from("wanted_offers")
        .select("id", { count: "exact", head: true })
        .eq("wanted_id", wanted.id)
        .eq("offerer_id", user.id)
        .eq("status", "pending"),
    ]);
    const name = wanted.card_name.toLowerCase();
    myCards = ((mine ?? []) as Listing[])
      .map((c) => ({
        ...c,
        matches: wanted.card_code
          ? c.card_code === wanted.card_code
          : c.card_name.toLowerCase().includes(name),
      }))
      .sort((a, b) => Number(b.matches) - Number(a.matches));
    pendingMine = count ?? 0;
  }

  const rows: [string, React.ReactNode][] = [
    ["Kartennummer", wanted.card_code ? wanted.card_code : "–"],
    ["Set", wanted.set_name ?? "–"],
    ["Seltenheit", wanted.rarity ? `${wanted.rarity} – ${labelOf(RARITIES, wanted.rarity)}` : "egal"],
    ["Mind. Zustand", wanted.min_condition ? `${wanted.min_condition} – ${labelOf(CONDITIONS, wanted.min_condition)}` : "egal"],
    ["Sprache", wanted.language ? labelOf(LANGUAGES, wanted.language) : "egal"],
    ["Parallel / Alt Art", wanted.is_parallel ? "Ja, nur Parallel" : "egal"],
    ["Anzahl", `${wanted.quantity} Stück`],
    ["Gesucht seit", formatDate(wanted.created_at)],
  ];

  const owner = wanted.user;

  return (
    <div className="space-y-6">
      <Link href="/wanted" className="link text-sm">Zurück zu „Ich suche“</Link>

      <div className="grid items-start gap-6 md:grid-cols-[minmax(0,300px)_1fr]">
        <div className="card p-2 md:sticky md:top-24">
          <CardImage path={wanted.image_path} alt={wanted.card_name} className={found ? "opacity-40" : ""} />
        </div>

        <div className="space-y-4">
          <div className="card p-5">
            <p className="chip mb-2 bg-straw text-black">Gesucht</p>
            <h1 className="page-title">{wanted.card_name}</h1>
            <CardAttributes
              className="mt-2"
              code={wanted.card_code}
              rarity={wanted.rarity}
              minCondition={wanted.min_condition}
              language={wanted.language}
              parallel={wanted.is_parallel}
            />
            <p className="mt-2 text-2xl font-bold tabular-nums">
              {wanted.max_value != null ? (
                <>
                  bis {formatPrice(wanted.max_value)} <span className="text-sm font-normal text-muted">ist es der Person wert</span>
                </>
              ) : (
                <span className="text-sm font-normal text-muted">Kein Wert angegeben</span>
              )}
            </p>
            <p className="mt-3 text-sm">
              Gesucht von{" "}
              <Link href={`/u/${owner?.username}`} className="link">
                {owner?.display_name || owner?.username} (@{owner?.username})
              </Link>
              {owner?.city && <span className="text-muted">, {owner.city}</span>}
            </p>
            {owner?.contact && <p className="mt-1 text-sm text-muted">Kontakt: {owner.contact}</p>}
            {found && <p className="chip mt-3 bg-ink text-bg">Gefunden</p>}
          </div>

          {isOwner ? (
            <section className="card flex flex-wrap items-center gap-2 p-4">
              <Link href={`/wanted/${wanted.id}/edit`} className="btn-secondary">Bearbeiten</Link>
              <form action={setWantedStatus}>
                <input type="hidden" name="id" value={wanted.id} />
                <input type="hidden" name="status" value={found ? "active" : "found"} />
                <button className="btn-secondary">{found ? "Wieder suchen" : "Als gefunden markieren"}</button>
              </form>
              <form action={deleteWanted}>
                <input type="hidden" name="id" value={wanted.id} />
                <button className="btn-danger">Löschen</button>
              </form>
              <Link href="/requests" className="link self-center px-2 text-sm">
                {openOffers > 0
                  ? `${openOffers} ${openOffers === 1 ? "offenes Angebot" : "offene Angebote"} ansehen`
                  : "Angebote ansehen"}
              </Link>
            </section>
          ) : found ? null : pendingMine ? (
            <p className="rounded-xl bg-action-soft px-4 py-3 text-sm">
              Du hast bereits ein offenes Angebot auf diese Suche.{" "}
              <Link href="/requests" className="link">Zu meinen Angeboten</Link>
            </p>
          ) : (
            <section className="card p-5">
              <h2 className="mb-4 text-base font-bold">Du hast diese Karte? Schick ein Angebot</h2>
              <OfferForm
                wantedId={wanted.id}
                maxQuantity={wanted.quantity}
                defaultLanguage={wanted.language}
                parallelRequired={wanted.is_parallel}
                myCards={myCards}
              />
              <p className="mt-3 text-xs text-muted">
                @{owner?.username} sieht dein Angebot unter „Anfragen“ und kann es annehmen. Alles Weitere klärt ihr
                direkt.
              </p>
            </section>
          )}

          <section className="card p-5">
            <h2 className="mb-2 text-base font-bold">Was gesucht wird</h2>
            <dl className="grid grid-cols-1 gap-x-8 text-sm sm:grid-cols-2">
              {rows.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-line py-2">
                  <dt className="text-muted">{k}</dt>
                  <dd className="text-right">{v}</dd>
                </div>
              ))}
            </dl>
            {wanted.comment && (
              <p className="mt-4 text-sm">
                <span className="text-muted">Kommentar: </span>
                {wanted.comment}
              </p>
            )}
          </section>
        </div>
      </div>

      <section className="pt-2">
        <h2 className="mb-3 text-lg font-bold">Passende Karten in euren Bindern ({matches.length})</h2>
        {matches.length === 0 ? (
          <p className="card p-6 text-sm text-muted">Gerade hat niemand diese Karte ausgestellt.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {matches.map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
