import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { CONDITIONS, LANGUAGES, RARITIES, labelOf } from "@/lib/constants";
import { formatDate, formatPrice } from "@/lib/format";
import type { Listing, ListingWithSeller, WantedWithUser } from "@/lib/types";
import { CardImage } from "@/components/card-image";
import { ListingCard } from "@/components/listing-card";
import { ConditionBadge, LanguageBadge, ParallelBadge, RarityBadge } from "@/components/badges";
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
    ["Kartennummer", wanted.card_code ? <span className="font-mono">{wanted.card_code}</span> : "–"],
    ["Set", wanted.set_name ?? "–"],
    ["Seltenheit", wanted.rarity ? `${wanted.rarity} – ${labelOf(RARITIES, wanted.rarity)}` : "egal"],
    ["Mind. Zustand", wanted.min_condition ? `${wanted.min_condition} – ${labelOf(CONDITIONS, wanted.min_condition)}` : "egal"],
    ["Sprache", wanted.language ? labelOf(LANGUAGES, wanted.language) : "egal"],
    ["Parallel / Alt Art", wanted.is_parallel ? "Ja, nur Parallel" : "egal"],
    ["Anzahl", `${wanted.quantity} Stück`],
    ["Gesucht seit", formatDate(wanted.created_at)],
  ];

  return (
    <div className="space-y-6">
      <Link href="/wanted" className="text-sm text-gray-500 hover:text-pirate">← Zurück zu „Ich suche“</Link>

      <div className="grid gap-6 md:grid-cols-[minmax(0,320px)_1fr]">
        <div className="card overflow-hidden">
          <CardImage path={wanted.image_path} alt={wanted.card_name} />
        </div>

        <div className="space-y-4">
          <div className="card p-5">
            <div className="flex flex-wrap gap-1.5">
              <span className="rounded bg-straw px-1.5 py-0.5 text-[11px] font-bold text-navy-950">GESUCHT</span>
              <RarityBadge value={wanted.rarity} />
              {wanted.min_condition && <ConditionBadge value={wanted.min_condition} />}
              {wanted.language && <LanguageBadge value={wanted.language} />}
              <ParallelBadge show={wanted.is_parallel} />
              {found && <span className="rounded bg-gray-800 px-1.5 py-0.5 text-[11px] font-bold text-white">GEFUNDEN</span>}
            </div>
            <h1 className="mt-2 text-2xl font-bold">{wanted.card_name}</h1>
            <p className="mt-2 text-xl font-bold text-navy-900">
              {wanted.max_value != null ? `Ist mir bis zu ${formatPrice(wanted.max_value)} wert` : "Wert: offen"}
            </p>
            <dl className="mt-4 grid grid-cols-1 gap-x-6 text-sm sm:grid-cols-2">
              {rows.map(([k, v]) => (
                <div key={k} className="flex justify-between border-b border-gray-100 py-2">
                  <dt className="text-gray-500">{k}</dt>
                  <dd className="text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            {wanted.comment && (
              <p className="mt-4 rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
                <span className="font-semibold">Kommentar: </span>
                {wanted.comment}
              </p>
            )}
          </div>

          <div className="card p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">Gesucht von</h2>
            <Link href={`/u/${wanted.user?.username}`} className="mt-1 block text-lg font-semibold hover:text-pirate">
              {wanted.user?.display_name || wanted.user?.username}{" "}
              <span className="text-sm font-normal text-gray-500">@{wanted.user?.username}</span>
            </Link>
            {wanted.user?.city && <p className="text-sm text-gray-600">📍 {wanted.user.city}</p>}
            {wanted.user?.contact && <p className="text-sm text-gray-600">💬 {wanted.user.contact}</p>}
          </div>

          {isOwner ? (
            <div className="card flex flex-wrap gap-2 p-5">
              <Link href={`/wanted/${wanted.id}/edit`} className="btn-dark">Bearbeiten</Link>
              <form action={setWantedStatus}>
                <input type="hidden" name="id" value={wanted.id} />
                <input type="hidden" name="status" value={found ? "active" : "found"} />
                <button className="btn-secondary">{found ? "Wieder suchen" : "Gefunden ✓"}</button>
              </form>
              <form action={deleteWanted}>
                <input type="hidden" name="id" value={wanted.id} />
                <button className="btn border border-red-200 bg-white text-red-600 hover:bg-red-50">Löschen</button>
              </form>
              <Link href="/requests" className="btn-secondary ml-auto">
                {openOffers > 0 ? `${openOffers} ${openOffers === 1 ? "offenes Angebot" : "offene Angebote"} ansehen` : "Angebote ansehen"}
              </Link>
            </div>
          ) : found ? (
            <div className="card p-5 text-sm text-gray-600">Diese Karte wurde schon gefunden.</div>
          ) : pendingMine ? (
            <div className="card p-5 text-sm text-gray-600">
              Du hast bereits ein offenes Angebot auf diese Suche.{" "}
              <Link href="/requests" className="font-semibold text-pirate hover:underline">Zu meinen Angeboten</Link>
            </div>
          ) : (
            <div className="card p-5">
              <h2 className="mb-3 font-semibold">Du hast diese Karte? Schick ein Angebot</h2>
              <OfferForm
                wantedId={wanted.id}
                maxQuantity={wanted.quantity}
                defaultLanguage={wanted.language}
                parallelRequired={wanted.is_parallel}
                myCards={myCards}
              />
              <p className="mt-3 text-xs text-gray-500">
                @{wanted.user?.username} sieht dein Angebot unter „Anfragen“ und kann es annehmen. Alles Weitere
                klärt ihr direkt untereinander.
              </p>
            </div>
          )}
        </div>
      </div>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Passende Karten in euren Bindern ({matches.length})</h2>
        {matches.length === 0 ? (
          <div className="card p-6 text-sm text-gray-500">
            Gerade hat niemand diese Karte ausgestellt.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {matches.map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
