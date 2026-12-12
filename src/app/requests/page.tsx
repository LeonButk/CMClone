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
  pending: { label: "Offen", cls: "bg-warn-soft text-warn" },
  accepted: { label: "Angenommen", cls: "bg-ok-soft text-ok" },
  declined: { label: "Abgelehnt", cls: "bg-alert-soft text-alert" },
  cancelled: { label: "Zurückgezogen", cls: "bg-soft text-muted" },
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
          <span className="font-medium text-ink">
            Tausch gegen{" "}
            {r.trade ? (
              <Link href={`/card/${r.trade.id}`} className="link">
                {r.trade_quantity}× {r.trade.card_name}
              </Link>
            ) : (
              "eine inzwischen gelöschte Karte"
            )}
          </span>
          {r.trade && (
            <span className="ml-1 text-muted">
              ({[r.trade.card_code, r.trade.condition, r.trade.language, r.trade.is_parallel && "Parallel"]
                .filter(Boolean)
                .join(", ")}
              {r.trade.price != null ? `, Wert ${formatPrice(r.trade.price)}` : ""})
            </span>
          )}
          {r.status === "pending" && r.trade && (r.trade.status !== "active" || r.trade.quantity < r.trade_quantity) && (
            <span className="ml-2 font-medium text-alert">Tauschkarte nicht mehr verfügbar.</span>
          )}
          <span className="block">
            Wert der gewünschten Karte: {r.listing.price != null ? formatPrice(r.listing.price) : "–"}
          </span>
        </>
      ) : (
        <>
          Wert: {r.listing.price != null ? `${formatPrice(r.listing.price)} / Stück` : "–"}
          {r.offered_price !== null && (
            <span className="ml-2 font-medium text-ink">
              Vorschlag: {formatPrice(r.offered_price)} / Stück
            </span>
          )}
        </>
      ),
      message: r.message,
      status: r.status,
      created_at: r.created_at,
      updated_at: r.updated_at,
      person: incoming ? { label: "Von", p: r.buyer } : { label: "An", p: r.listing.seller },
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
          {facts.length > 0 && <span className="mr-2">{facts.join(", ")}.</span>}
          Wert: {o.offered_value != null ? `${formatPrice(o.offered_value)} / Stück` : "offen"}
          {o.wanted.max_value != null && (
            <span className="ml-2 text-faint">(gesucht bis {formatPrice(o.wanted.max_value)})</span>
          )}
          {o.listing && (
            <Link href={`/card/${o.listing.id}`} className="link ml-2">
              Karte im Binder ansehen
            </Link>
          )}
        </>
      ),
      message: o.message,
      status: o.status,
      created_at: o.created_at,
      updated_at: o.updated_at,
      person: incoming ? { label: "Von", p: o.offerer } : { label: "An", p: o.wanted.user },
      incoming,
    };
  });

  const all = [...requests, ...offers].sort((a, b) => b.created_at.localeCompare(a.created_at));
  // Offene Einträge zuerst, darin die neuesten oben
  const byOpen = (a: Entry, b: Entry) => Number(b.status === "pending") - Number(a.status === "pending");
  const incoming = all.filter((e) => e.incoming).sort(byOpen);
  const outgoing = all.filter((e) => !e.incoming).sort(byOpen);
  const waiting = incoming.filter((e) => e.status === "pending").length;

  return (
    <div className="space-y-10">
      <div>
        <h1 className="page-title">Anfragen</h1>
        <p className="page-intro">
          {waiting > 0
            ? `${waiting} ${waiting === 1 ? "Eintrag wartet" : "Einträge warten"} auf deine Antwort.`
            : "Gerade wartet nichts auf deine Antwort."}{" "}
          Erledigte Einträge werden nach 30 Tagen automatisch gelöscht.
        </p>
      </div>

      {errorMsg && <p role="alert" className="rounded-lg bg-alert-soft px-3 py-2 text-sm text-alert">{errorMsg}</p>}

      <Section
        title="An dich"
        hint="Anfragen und Tauschvorschläge für deine Karten, Angebote auf deine Suchen."
        empty="Noch nichts eingegangen."
        entries={incoming}
      />
      <Section
        title="Von dir"
        hint="Was du anderen geschickt hast."
        empty="Du hast noch keine Anfragen oder Angebote geschickt."
        entries={outgoing}
      />
    </div>
  );
}

const KIND_LABEL = (e: Entry) => (e.isTrade ? "Tausch" : e.kind === "request" ? "Anfrage" : "Angebot auf Suche");
const KIND_CLS = (e: Entry) =>
  e.isTrade ? "bg-straw-soft text-straw-ink" : e.kind === "request" ? "bg-action-soft text-action" : "bg-ok-soft text-ok";

function Actions({ e }: { e: Entry }) {
  if (e.status !== "pending") return null;
  if (!e.incoming) {
    return (
      <form action={e.kind === "request" ? cancelRequest : cancelOffer}>
        <input type="hidden" name="id" value={e.id} />
        <button className="btn-secondary">Zurückziehen</button>
      </form>
    );
  }
  return (
    <div className="flex gap-2">
      <form action={e.kind === "request" ? acceptRequest : acceptOffer}>
        <input type="hidden" name="id" value={e.id} />
        <button className="btn-primary">Annehmen</button>
      </form>
      <form action={e.kind === "request" ? declineRequest : declineOffer}>
        <input type="hidden" name="id" value={e.id} />
        <button className="btn-secondary">Ablehnen</button>
      </form>
    </div>
  );
}

function Section({ title, hint, empty, entries }: { title: string; hint: string; empty: string; entries: Entry[] }) {
  return (
    <section>
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="mb-3 text-sm text-muted">{hint}</p>
      {entries.length === 0 ? (
        <p className="card p-6 text-sm text-muted">{empty}</p>
      ) : (
        <ul className="card divide-y divide-line">
          {entries.map((e) => (
            <li key={e.key} className={`grid gap-3 p-4 sm:grid-cols-[1fr_auto] sm:p-5 ${e.status === "pending" ? "" : "text-muted"}`}>
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-xs text-muted">
                  <span className={`chip ${KIND_CLS(e)}`}>{KIND_LABEL(e)}</span>
                  {formatDate(e.created_at)}
                </p>
                <p className="mt-1.5">
                  <Link href={e.href} className="font-semibold text-ink hover:text-action">
                    {e.title}
                  </Link>
                  {e.code && <span className="ml-2 text-xs text-muted">{e.code}</span>}
                </p>
                <p className="mt-1 text-sm text-muted">{e.details}</p>
                {e.message && <p className="mt-2 rounded-lg bg-soft px-3 py-2 text-sm text-ink">„{e.message}“</p>}
                <PersonLine label={e.person.label} p={e.person.p} />
              </div>
              <div className="flex flex-col items-start gap-2 sm:items-end">
                <p className={`chip text-xs ${STATUS[e.status].cls}`}>{STATUS[e.status].label}</p>
                <Actions e={e} />
                {e.status !== "pending" && (
                  <p className="text-xs text-faint">wird ab {formatDate(deleteDate(e.updated_at))} gelöscht</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function PersonLine({ label, p }: { label: string; p: Person }) {
  if (!p) return null;
  return (
    <p className="mt-2 text-sm text-muted">
      {label}{" "}
      <Link href={`/u/${p.username}`} className="link">
        {p.display_name || p.username}
      </Link>
      {p.contact && <span>, Kontakt: {p.contact}</span>}
    </p>
  );
}
