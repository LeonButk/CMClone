import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { CONDITIONS, LANGUAGES, labelOf } from "@/lib/constants";
import { formatDate, formatPrice } from "@/lib/format";
import type { Listing, Profile, PurchaseRequest, WantedCard, WantedOffer } from "@/lib/types";
import { acceptRequest, cancelRequest, declineRequest } from "@/app/actions/requests";
import { acceptOffer, cancelOffer, declineOffer } from "@/app/actions/offers";

export const metadata = { title: "Anfragen" };

type Person = Pick<Profile, "username" | "display_name" | "contact"> | null;

type RequestRow = PurchaseRequest & {
  listing: Pick<Listing, "id" | "card_name" | "card_code" | "price" | "quantity" | "seller_id" | "status"> & {
    seller: Person;
  };
  buyer: Person;
  trade: Pick<
    Listing,
    "id" | "card_name" | "card_code" | "condition" | "language" | "is_parallel" | "price" | "quantity" | "status"
  > | null;
};

type OfferRow = WantedOffer & {
  wanted: Pick<WantedCard, "id" | "card_name" | "card_code" | "max_value" | "user_id"> & { user: Person };
  offerer: Person;
  listing: Pick<Listing, "id" | "card_name"> | null;
};

type Status = PurchaseRequest["status"];

/** Einheitliche Darstellung für Anfragen (auf Binder-Karten) und Angebote (auf Suchen) */
type Entry = {
  key: string;
  kind: "request" | "offer";
  isTrade?: boolean;
  id: number;
  href: string;
  title: string;
  code: string | null;
  details: React.ReactNode;
  message: string | null;
  status: Status;
  created_at: string;
  updated_at: string;
  person: { label: string; p: Person };
  incoming: boolean;
};

const STATUS: Record<Status, { label: string; cls: string }> = {
  pending: { label: "Offen", cls: "bg-amber-100 text-amber-800" },
  accepted: { label: "Angenommen", cls: "bg-emerald-100 text-emerald-800" },
  declined: { label: "Abgelehnt", cls: "bg-red-100 text-red-700" },
  cancelled: { label: "Zurückgezogen", cls: "bg-gray-100 text-gray-600" },
};

const deleteDate = (iso: string) =>
  new Date(new Date(iso).getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();

export default async function RequestsPage({ searchParams }: PageProps<"/requests">) {
  const sp = await searchParams;
  const errorMsg = typeof sp.error === "string" ? sp.error : null;
  const user = await requireUser();
  const supabase = await createClient();

  const [{ data: reqData }, { data: offData }] = await Promise.all([
    supabase
      .from("purchase_requests")
      .select(
        `*,
         listing:listings!listing_id!inner(id, card_name, card_code, price, quantity, seller_id, status,
           seller:profiles(username, display_name, contact)),
         trade:listings!trade_listing_id(id, card_name, card_code, condition, language, is_parallel, price, quantity, status),
         buyer:profiles(username, display_name, contact)`,
      )
      .order("created_at", { ascending: false })
      .limit(200),
    supabase
      .from("wanted_offers")
      .select(
        `*,
         wanted:wanted_cards!inner(id, card_name, card_code, max_value, user_id,
           user:profiles(username, display_name, contact)),
         offerer:profiles(username, display_name, contact),
         listing:listings(id, card_name)`,
      )
      .order("created_at", { ascending: false })
      .limit(200),
  ]);

  const requests: Entry[] = ((reqData ?? []) as RequestRow[]).map((r) => {
    const incoming = r.listing.seller_id === user.id;
    return {
      key: `r${r.id}`,
      kind: "request",
      isTrade: r.is_trade,
      id: r.id,
      href: `/card/${r.listing.id}`,
      title: `${r.quantity}× ${r.listing.card_name}`,
      code: r.listing.card_code,
      details: r.is_trade ? (
        <>
          <span className="font-semibold text-sky-700">
            Tausch gegen{" "}
            {r.trade ? (
              <Link href={`/card/${r.trade.id}`} className="underline hover:text-pirate">
                {r.trade_quantity}× {r.trade.card_name}
              </Link>
            ) : (
              "eine inzwischen gelöschte Karte"
            )}
          </span>
          {r.trade && (
            <span className="ml-1 text-gray-500">
              ({[r.trade.card_code, r.trade.condition, r.trade.language, r.trade.is_parallel && "Parallel"]
                .filter(Boolean)
                .join(" · ")}
              {r.trade.price != null ? ` · Wert ${formatPrice(r.trade.price)}` : ""})
            </span>
          )}
          {r.status === "pending" && r.trade && (r.trade.status !== "active" || r.trade.quantity < r.trade_quantity) && (
            <span className="ml-2 font-semibold text-red-600">⚠ Tauschkarte nicht mehr verfügbar</span>
          )}
          <span className="ml-2 text-gray-500">
            · Wert der gewünschten Karte: {r.listing.price != null ? formatPrice(r.listing.price) : "–"}
          </span>
        </>
      ) : (
        <>
          Wert: {r.listing.price != null ? `${formatPrice(r.listing.price)} / Stück` : "–"}
          {r.offered_price !== null && (
            <span className="ml-2 font-semibold text-pirate">
              Vorschlag: {formatPrice(r.offered_price)} / Stück
            </span>
          )}
        </>
      ),
      message: r.message,
      status: r.status,
      created_at: r.created_at,
      updated_at: r.updated_at,
      person: incoming ? { label: "Von", p: r.buyer } : { label: "Besitzer", p: r.listing.seller },
      incoming,
    };
  });

  const offers: Entry[] = ((offData ?? []) as OfferRow[]).map((o) => {
    const incoming = o.wanted.user_id === user.id;
    const facts = [
      o.condition && `${o.condition} (${labelOf(CONDITIONS, o.condition)})`,
      o.language && labelOf(LANGUAGES, o.language),
      o.is_parallel && "Parallel",
    ].filter(Boolean);
    return {
      key: `o${o.id}`,
      kind: "offer",
      id: o.id,
      href: `/wanted/${o.wanted.id}`,
      title: `${o.quantity}× ${o.wanted.card_name}`,
      code: o.wanted.card_code,
      details: (
        <>
          {facts.length > 0 && <span className="mr-2">{facts.join(" · ")}</span>}
          Wert: {o.offered_value != null ? `${formatPrice(o.offered_value)} / Stück` : "offen"}
          {o.wanted.max_value != null && (
            <span className="ml-2 text-gray-400">(gesucht bis {formatPrice(o.wanted.max_value)})</span>
          )}
          {o.listing && (
            <Link href={`/card/${o.listing.id}`} className="ml-2 font-medium text-navy-800 hover:text-pirate">
              → Karte im Binder ansehen
            </Link>
          )}
        </>
      ),
      message: o.message,
      status: o.status,
      created_at: o.created_at,
      updated_at: o.updated_at,
      person: incoming ? { label: "Von", p: o.offerer } : { label: "Sucht", p: o.wanted.user },
      incoming,
    };
  });

  const all = [...requests, ...offers].sort((a, b) => b.created_at.localeCompare(a.created_at));
  const incoming = all.filter((e) => e.incoming);
  const outgoing = all.filter((e) => !e.incoming);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Anfragen &amp; Angebote</h1>
        <p className="text-sm text-gray-500">
          <b>Anfrage</b> = jemand interessiert sich für eine Karte aus einem Binder. <b>Tausch</b> = jemand bietet
          dafür eine Karte aus dem eigenen Binder. <b>Angebot</b> = jemand hat eine Karte, die gesucht wird. Erledigte
          Einträge werden nach 30 Tagen automatisch gelöscht.
        </p>
      </div>

      {errorMsg && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">⚠ {errorMsg}</p>
      )}

      <Section title="Eingehend" empty="Noch nichts eingegangen." entries={incoming} />
      <Section title="Ausgehend" empty="Du hast noch keine Anfragen oder Angebote geschickt." entries={outgoing} />
    </div>
  );
}

function Actions({ e }: { e: Entry }) {
  if (e.status !== "pending") return null;
  const small = "!px-3 !py-1.5 text-xs";
  if (!e.incoming) {
    return (
      <form action={e.kind === "request" ? cancelRequest : cancelOffer}>
        <input type="hidden" name="id" value={e.id} />
        <button className={`btn-secondary ${small}`}>Zurückziehen</button>
      </form>
    );
  }
  return (
    <div className="flex gap-2">
      <form action={e.kind === "request" ? acceptRequest : acceptOffer}>
        <input type="hidden" name="id" value={e.id} />
        <button className={`btn bg-emerald-600 text-white hover:bg-emerald-700 ${small}`}>Annehmen</button>
      </form>
      <form action={e.kind === "request" ? declineRequest : declineOffer}>
        <input type="hidden" name="id" value={e.id} />
        <button className={`btn-secondary ${small}`}>Ablehnen</button>
      </form>
    </div>
  );
}

function Section({ title, empty, entries }: { title: string; empty: string; entries: Entry[] }) {
  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      {entries.length === 0 ? (
        <div className="card p-6 text-sm text-gray-500">{empty}</div>
      ) : (
        <div className="space-y-3">
          {entries.map((e) => (
            <div key={e.key} className="card p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span
                    className={`mr-2 rounded px-1.5 py-0.5 text-[11px] font-bold ${
                      e.isTrade
                        ? "bg-sky-600 text-white"
                        : e.kind === "request"
                          ? "bg-navy-900 text-straw"
                          : "bg-straw text-navy-950"
                    }`}
                  >
                    {e.isTrade ? "TAUSCH" : e.kind === "request" ? "ANFRAGE" : "ANGEBOT"}
                  </span>
                  <Link href={e.href} className="font-semibold hover:text-pirate">
                    {e.title}
                  </Link>
                  {e.code && <span className="ml-2 font-mono text-xs text-gray-500">{e.code}</span>}
                  <p className="mt-1 text-sm text-gray-600">
                    {e.details}
                    <span className="ml-2 text-gray-400">· {formatDate(e.created_at)}</span>
                    {e.status !== "pending" && (
                      <span className="ml-2 text-gray-400">
                        · wird ab {formatDate(deleteDate(e.updated_at))} gelöscht
                      </span>
                    )}
                  </p>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS[e.status].cls}`}>
                  {STATUS[e.status].label}
                </span>
              </div>
              {e.message && (
                <p className="mt-2 rounded-lg bg-gray-50 p-2.5 text-sm text-gray-700">„{e.message}“</p>
              )}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <PersonLine label={e.person.label} p={e.person.p} />
                <Actions e={e} />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function PersonLine({ label, p }: { label: string; p: Person }) {
  if (!p) return null;
  return (
    <p className="text-sm text-gray-600">
      {label}:{" "}
      <Link href={`/u/${p.username}`} className="font-semibold text-gray-900 hover:text-pirate">
        {p.display_name || p.username}
      </Link>
      {p.contact && <span className="ml-2 text-gray-500">💬 {p.contact}</span>}
    </p>
  );
}
