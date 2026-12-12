import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/format";
import type { Listing } from "@/lib/types";
import { CardImage } from "@/components/card-image";
import { CardAttributes } from "@/components/badges";
import { setListingStatus } from "@/app/actions/listings";

export const metadata = { title: "Mein Binder" };

export default async function MyBinderPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const { data } = await supabase
    .from("listings")
    .select("*")
    .eq("seller_id", user.id)
    .order("status", { ascending: true })
    .order("created_at", { ascending: false });
  const listings = (data ?? []) as Listing[];

  const active = listings.filter((l) => l.status === "active");
  const value = active.reduce((s, l) => s + Number(l.price ?? 0) * l.quantity, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="page-title">Mein Binder</h1>
          <p className="page-intro">
            {active.length} {active.length === 1 ? "Karte" : "Karten"} ausgestellt, Sammlungswert{" "}
            <span className="tabular-nums">{formatPrice(value)}</span>.{" "}
            <Link href="/wanted?mine=1" className="link">Meine Suchen</Link>
          </p>
        </div>
        <Link href="/add" className="btn-primary">Karte ausstellen</Link>
      </div>

      {listings.length === 0 ? (
        <div className="card px-6 py-12 text-center">
          <p className="text-base font-semibold">Dein Binder ist noch leer.</p>
          <p className="mt-1 text-sm text-muted">Stell deine erste Karte aus, damit deine Freunde sie sehen.</p>
        </div>
      ) : (
        <ul className="card divide-y divide-line">
          {listings.map((l) => {
            const sold = l.status === "sold";
            return (
              <li key={l.id} className="flex items-center gap-4 px-3 py-3 sm:px-4">
                <Link href={`/card/${l.id}`} className={`w-12 shrink-0 ${sold ? "opacity-40" : ""}`}>
                  <CardImage path={l.image_path} alt={l.card_name} />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link href={`/card/${l.id}`} className="block truncate text-sm font-semibold hover:text-action">
                    {l.card_name}
                  </Link>
                  <CardAttributes
                    className="mt-0.5"
                    code={l.card_code}
                    rarity={l.rarity}
                    condition={l.condition}
                    language={l.language}
                    parallel={l.is_parallel}
                  />
                </div>
                <div className="text-right text-sm">
                  <p className="font-bold tabular-nums">{l.price != null ? formatPrice(l.price) : <span className="text-faint">ohne Wert</span>}</p>
                  <p className="text-xs text-muted">{sold ? <span className="chip bg-ink text-bg">Vergeben</span> : `${l.quantity} Stück`}</p>
                </div>
                <div className="hidden items-center gap-4 pl-2 text-sm sm:flex">
                  <Link href={`/card/${l.id}/edit`} className="link">Bearbeiten</Link>
                  <form action={setListingStatus}>
                    <input type="hidden" name="id" value={l.id} />
                    <input type="hidden" name="status" value={sold ? "active" : "sold"} />
                    <button className="link">{sold ? "Wieder ausstellen" : "Als vergeben markieren"}</button>
                  </form>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
