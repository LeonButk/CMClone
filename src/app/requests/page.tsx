import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatPrice } from "@/lib/format";
import type { Listing, Profile, PurchaseRequest } from "@/lib/types";
import { acceptRequest, cancelRequest, declineRequest } from "@/app/actions/requests";

export const metadata = { title: "Anfragen" };

type Row = PurchaseRequest & {
  listing: Pick<Listing, "id" | "card_name" | "card_code" | "price" | "quantity" | "seller_id" | "status"> & {
    seller: Pick<Profile, "username" | "display_name" | "contact"> | null;
  };
  buyer: Pick<Profile, "username" | "display_name" | "contact"> | null;
};

const STATUS: Record<PurchaseRequest["status"], { label: string; cls: string }> = {
  pending: { label: "Offen", cls: "bg-amber-100 text-amber-800" },
  accepted: { label: "Angenommen", cls: "bg-emerald-100 text-emerald-800" },
  declined: { label: "Abgelehnt", cls: "bg-red-100 text-red-700" },
  cancelled: { label: "Zurückgezogen", cls: "bg-gray-100 text-gray-600" },
};

const deleteDate = (iso: string) => new Date(new Date(iso).getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();

export default async function RequestsPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const { data } = await supabase
    .from("purchase_requests")
    .select(
      `*,
       listing:listings!inner(id, card_name, card_code, price, quantity, seller_id, status,
         seller:profiles(username, display_name, contact)),
       buyer:profiles(username, display_name, contact)`,
    )
    .order("created_at", { ascending: false })
    .limit(200);
  const rows = (data ?? []) as Row[];

  const incoming = rows.filter((r) => r.listing.seller_id === user.id);
  const outgoing = rows.filter((r) => r.buyer_id === user.id);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Anfragen</h1>
        <p className="text-sm text-gray-500">
          Erledigte Anfragen (angenommen, abgelehnt, zurückgezogen) werden nach 30 Tagen automatisch gelöscht.
        </p>
      </div>

      <Section
        title="Eingehend – Anfragen auf deine Karten"
        empty="Noch keine Anfragen für deine Karten."
        rows={incoming}
        render={(r) => (
          <>
            <Person label="Von" p={r.buyer} />
            {r.status === "pending" && (
              <div className="flex gap-2">
                <form action={acceptRequest}>
                  <input type="hidden" name="id" value={r.id} />
                  <button className="btn bg-emerald-600 !px-3 !py-1.5 text-xs text-white hover:bg-emerald-700">Annehmen</button>
                </form>
                <form action={declineRequest}>
                  <input type="hidden" name="id" value={r.id} />
                  <button className="btn-secondary !px-3 !py-1.5 text-xs">Ablehnen</button>
                </form>
              </div>
            )}
          </>
        )}
      />

      <Section
        title="Ausgehend – deine Anfragen"
        empty="Du hast noch keine Anfragen gestellt."
        rows={outgoing}
        render={(r) => (
          <>
            <Person label="Besitzer" p={r.listing.seller} />
            {r.status === "pending" && (
              <form action={cancelRequest}>
                <input type="hidden" name="id" value={r.id} />
                <button className="btn-secondary !px-3 !py-1.5 text-xs">Zurückziehen</button>
              </form>
            )}
          </>
        )}
      />
    </div>
  );
}

function Section({
  title,
  empty,
  rows,
  render,
}: {
  title: string;
  empty: string;
  rows: Row[];
  render: (r: Row) => React.ReactNode;
}) {
  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      {rows.length === 0 ? (
        <div className="card p-6 text-sm text-gray-500">{empty}</div>
      ) : (
        <div className="space-y-3">
          {rows.map((r) => (
            <div key={r.id} className="card p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <Link href={`/card/${r.listing.id}`} className="font-semibold hover:text-pirate">
                    {r.quantity}× {r.listing.card_name}
                  </Link>
                  {r.listing.card_code && (
                    <span className="ml-2 font-mono text-xs text-gray-500">{r.listing.card_code}</span>
                  )}
                  <p className="text-sm text-gray-600">
                    Wert: {r.listing.price != null ? `${formatPrice(r.listing.price)} / Stück` : "–"}
                    {r.offered_price !== null && (
                      <span className="ml-2 font-semibold text-pirate">
                        Vorschlag: {formatPrice(r.offered_price)} / Stück
                      </span>
                    )}
                    <span className="ml-2 text-gray-400">· {formatDate(r.created_at)}</span>
                    {r.status !== "pending" && (
                      <span className="ml-2 text-gray-400">· wird ab {formatDate(deleteDate(r.updated_at))} gelöscht</span>
                    )}
                  </p>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS[r.status].cls}`}>
                  {STATUS[r.status].label}
                </span>
              </div>
              {r.message && <p className="mt-2 rounded-lg bg-gray-50 p-2.5 text-sm text-gray-700">„{r.message}“</p>}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">{render(r)}</div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function Person({ label, p }: { label: string; p: Row["buyer"] }) {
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
