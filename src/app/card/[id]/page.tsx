import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { CONDITIONS, LANGUAGES, RARITIES, labelOf } from "@/lib/constants";
import { formatDate, formatPrice } from "@/lib/format";
import type { ListingWithSeller, Profile } from "@/lib/types";
import { CardImage } from "@/components/card-image";
import { ConditionBadge, LanguageBadge, ParallelBadge, RarityBadge } from "@/components/badges";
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
    ["Kartennummer", listing.card_code ? <span className="font-mono">{listing.card_code}</span> : "–"],
    ["Set", listing.set_name ?? "–"],
    ["Seltenheit", listing.rarity ? `${listing.rarity} – ${labelOf(RARITIES, listing.rarity)}` : "–"],
    ["Zustand", `${listing.condition} – ${labelOf(CONDITIONS, listing.condition)}`],
    ["Sprache", labelOf(LANGUAGES, listing.language)],
    ["Parallel / Alt Art", listing.is_parallel ? "Ja" : "Nein"],
    ["Anzahl", sold ? "Vergeben" : `${listing.quantity} Stück`],
    ["Ausgestellt seit", formatDate(listing.created_at)],
  ];

  return (
    <div className="space-y-4">
      <Link href="/" className="text-sm text-gray-500 hover:text-pirate">← Zurück zu „Ausstellen“</Link>

      <div className="grid gap-6 md:grid-cols-[minmax(0,320px)_1fr]">
        <div className="card overflow-hidden">
          <CardImage path={listing.image_path} alt={listing.card_name} />
        </div>

        <div className="space-y-4">
          <div className="card p-5">
            <div className="flex flex-wrap gap-1.5">
              <RarityBadge value={listing.rarity} />
              <ConditionBadge value={listing.condition} />
              <LanguageBadge value={listing.language} />
              <ParallelBadge show={listing.is_parallel} />
              {sold && <span className="rounded bg-gray-800 px-1.5 py-0.5 text-[11px] font-bold text-white">VERGEBEN</span>}
            </div>
            <h1 className="mt-2 text-2xl font-bold">{listing.card_name}</h1>
            {listing.price != null ? (
              <p className="mt-2 text-3xl font-extrabold text-navy-900">
                {formatPrice(listing.price)} <span className="text-sm font-medium text-gray-500">Sammlerwert pro Stück</span>
              </p>
            ) : (
              <p className="mt-2 text-sm text-gray-500">Kein Wert angegeben</p>
            )}
            {!!wantedBy && (
              <p className="mt-2 text-sm font-medium text-pirate">
                🔎 {wantedBy} {wantedBy === 1 ? "Person sucht" : "Leute suchen"} diese Karte
              </p>
            )}

            <dl className="mt-4 grid grid-cols-1 gap-x-6 text-sm sm:grid-cols-2">
              {rows.map(([k, v]) => (
                <div key={k} className="flex justify-between border-b border-gray-100 py-2">
                  <dt className="text-gray-500">{k}</dt>
                  <dd className="text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>

            {listing.comment && (
              <p className="mt-4 rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
                <span className="font-semibold">Kommentar: </span>
                {listing.comment}
              </p>
            )}
          </div>

          <div className="card p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">Sammlung von</h2>
            <Link href={`/u/${listing.seller?.username}`} className="mt-1 block text-lg font-semibold hover:text-pirate">
              {listing.seller?.display_name || listing.seller?.username}{" "}
              <span className="text-sm font-normal text-gray-500">@{listing.seller?.username}</span>
            </Link>
            {listing.seller?.city && <p className="text-sm text-gray-600">📍 {listing.seller.city}</p>}
            {listing.seller?.contact && <p className="text-sm text-gray-600">💬 {listing.seller.contact}</p>}
          </div>

          {isOwner ? (
            <div className="card flex flex-wrap gap-2 p-5">
              <Link href={`/card/${listing.id}/edit`} className="btn-dark">Bearbeiten</Link>
              <form action={setListingStatus}>
                <input type="hidden" name="id" value={listing.id} />
                <input type="hidden" name="status" value={sold ? "active" : "sold"} />
                <button className="btn-secondary">{sold ? "Wieder ausstellen" : "Als vergeben markieren"}</button>
              </form>
              <form action={deleteListing}>
                <input type="hidden" name="id" value={listing.id} />
                <button className="btn border border-red-200 bg-white text-red-600 hover:bg-red-50">Löschen</button>
              </form>
              <Link href="/requests" className="btn-secondary ml-auto">Anfragen ansehen</Link>
            </div>
          ) : sold ? (
            <div className="card p-5 text-sm text-gray-600">Diese Karte ist bereits vergeben.</div>
          ) : pendingMine ? (
            <div className="card p-5 text-sm text-gray-600">
              Du hast bereits eine offene Anfrage oder einen Tauschvorschlag für diese Karte.{" "}
              <Link href="/requests" className="font-semibold text-pirate hover:underline">Zu meinen Anfragen</Link>
            </div>
          ) : (
            <div className="card p-5">
              <h2 className="mb-3 font-semibold">Interesse an der Karte?</h2>
              <RequestForm listingId={listing.id} maxQuantity={listing.quantity} myCards={myCards} />
              <p className="mt-3 text-xs text-gray-500">
                Der Besitzer sieht deine Anfrage oder deinen Tauschvorschlag und kann annehmen. Bei einem Tausch wird
                die Anzahl beider Karten automatisch angepasst. Alles Weitere klärt ihr direkt untereinander.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
