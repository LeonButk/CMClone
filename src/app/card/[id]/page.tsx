import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { CONDITIONS, LANGUAGES, RARITIES, labelOf } from "@/lib/constants";
import { formatDate, formatPrice } from "@/lib/format";
import type { ListingWithSeller, Profile } from "@/lib/types";
import { CardImage } from "@/components/card-image";
import { CardAttributes } from "@/components/badges";
import { deleteListing, setListingStatus } from "@/app/actions/listings";
import { RequestForm, type TradeCard } from "./request-form";

export default async function CardPage({ params }: PageProps<"/card/[id]">) {
  const { id } = await params;
  const user = await requireUser();
  const supabase = await createClient();

  const { data } = await supabase
    .from("listings")
    .select("*, seller:profiles(id, username, display_name, city, contact)")
    .eq("id", Number(id))
    .maybeSingle();
  if (!data) notFound();
  const listing = data as ListingWithSeller & { seller: Pick<Profile, "contact"> & ListingWithSeller["seller"] };
  const isOwner = listing.seller_id === user.id;
  const sold = listing.status === "sold";

  const { count: pendingMine } = await supabase
    .from("purchase_requests")
    .select("id", { count: "exact", head: true })
    .eq("listing_id", listing.id)
    .eq("buyer_id", user.id)
    .eq("status", "pending");

  // Eigene Binder-Karten, die man zum Tausch anbieten kann
  const { data: myCardsData } = isOwner
    ? { data: [] }
    : await supabase
        .from("listings")
        .select("id, card_name, card_code, condition, language, is_parallel, price, quantity, rarity")
        .eq("seller_id", user.id)
        .eq("status", "active")
        .order("card_name")
        .limit(300);
  const myCards = (myCardsData ?? []) as TradeCard[];

  // Wie viele andere suchen genau diese Karte?
  let wantedQuery = supabase
    .from("wanted_cards")
    .select("id", { count: "exact", head: true })
    .eq("status", "active")
    .neq("user_id", listing.seller_id);
  wantedQuery = listing.card_code
    ? wantedQuery.eq("card_code", listing.card_code)
    : wantedQuery.ilike("card_name", listing.card_name.replace(/[%_\\]/g, "\\$&"));
  const { count: wantedBy } = await wantedQuery;

  const rows: [string, React.ReactNode][] = [
    ["Kartennummer", listing.card_code ? listing.card_code : "–"],
    ["Set", listing.set_name ?? "–"],
    ["Seltenheit", listing.rarity ? `${listing.rarity} – ${labelOf(RARITIES, listing.rarity)}` : "–"],
    ["Zustand", `${listing.condition} – ${labelOf(CONDITIONS, listing.condition)}`],
    ["Sprache", labelOf(LANGUAGES, listing.language)],
    ["Parallel / Alt Art", listing.is_parallel ? "Ja" : "Nein"],
    ["Anzahl", sold ? "Vergeben" : `${listing.quantity} Stück`],
    ["Ausgestellt seit", formatDate(listing.created_at)],
  ];

  const owner = listing.seller;

  return (
    <div className="space-y-6">
      <Link href="/" className="link text-sm">Zurück zu „Ausstellen“</Link>

      <div className="grid items-start gap-6 md:grid-cols-[minmax(0,300px)_1fr]">
        <div className="card p-2 md:sticky md:top-24">
          <CardImage path={listing.image_path} alt={listing.card_name} className={sold ? "opacity-40" : ""} />
        </div>

        <div className="space-y-4">
          <div className="card p-5">
            <h1 className="page-title">{listing.card_name}</h1>
            <CardAttributes
              className="mt-2"
              code={listing.card_code}
              rarity={listing.rarity}
              condition={listing.condition}
              language={listing.language}
              parallel={listing.is_parallel}
            />
            <p className="mt-2 text-2xl font-bold tabular-nums">
              {listing.price != null ? (
                <>
                  {formatPrice(listing.price)} <span className="text-sm font-normal text-muted">Sammlerwert pro Stück</span>
                </>
              ) : (
                <span className="text-sm font-normal text-muted">Kein Wert angegeben</span>
              )}
            </p>
            <p className="mt-3 text-sm">
              In der Sammlung von{" "}
              <Link href={`/u/${owner?.username}`} className="link">
                {owner?.display_name || owner?.username} (@{owner?.username})
              </Link>
              {owner?.city && <span className="text-muted">, {owner.city}</span>}
            </p>
            {owner?.contact && <p className="mt-1 text-sm text-muted">Kontakt: {owner.contact}</p>}
            {sold && <p className="chip mt-3 bg-ink text-bg">Vergeben</p>}
            {!!wantedBy && (
              <p className="mt-3 inline-block rounded-lg bg-straw-soft px-2.5 py-1 text-sm font-medium text-straw-ink">
                {wantedBy} {wantedBy === 1 ? "weitere Person sucht" : "weitere Leute suchen"} diese Karte.
              </p>
            )}
          </div>

          {isOwner ? (
            <section className="card flex flex-wrap items-center gap-2 p-4">
              <Link href={`/card/${listing.id}/edit`} className="btn-secondary">Bearbeiten</Link>
              <form action={setListingStatus}>
                <input type="hidden" name="id" value={listing.id} />
                <input type="hidden" name="status" value={sold ? "active" : "sold"} />
                <button className="btn-secondary">{sold ? "Wieder ausstellen" : "Als vergeben markieren"}</button>
              </form>
              <form action={deleteListing}>
                <input type="hidden" name="id" value={listing.id} />
                <button className="btn-danger">Löschen</button>
              </form>
              <Link href="/requests" className="link self-center px-2 text-sm">Anfragen ansehen</Link>
            </section>
          ) : sold ? null : pendingMine ? (
            <p className="rounded-xl bg-action-soft px-4 py-3 text-sm">
              Du hast bereits eine offene Anfrage oder einen Tauschvorschlag für diese Karte.{" "}
              <Link href="/requests" className="link">Zu meinen Anfragen</Link>
            </p>
          ) : (
            <section className="card p-5">
              <h2 className="mb-4 text-base font-bold">Anfrage oder Tausch schicken</h2>
              <RequestForm listingId={listing.id} maxQuantity={listing.quantity} myCards={myCards} />
              <p className="mt-3 text-xs text-muted">
                {owner?.display_name || owner?.username} sieht deine Nachricht unter „Anfragen“ und kann annehmen oder
                ablehnen. Bei einem Tausch wird die Anzahl beider Karten automatisch angepasst. Alles Weitere klärt ihr
                direkt.
              </p>
            </section>
          )}

          <section className="card p-5">
            <h2 className="mb-2 text-base font-bold">Details</h2>
            <dl className="grid grid-cols-1 gap-x-8 text-sm sm:grid-cols-2">
              {rows.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-line py-2">
                  <dt className="text-muted">{k}</dt>
                  <dd className="text-right">{v}</dd>
                </div>
              ))}
            </dl>
            {listing.comment && (
              <p className="mt-4 text-sm">
                <span className="text-muted">Kommentar: </span>
                {listing.comment}
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
