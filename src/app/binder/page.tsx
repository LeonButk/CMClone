import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/format";
import type { Listing } from "@/lib/types";
import { CardImage } from "@/components/card-image";
import { ConditionBadge, LanguageBadge, ParallelBadge, RarityBadge } from "@/components/badges";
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
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Mein Binder</h1>
          <p className="text-sm text-gray-600">
            {active.length} ausgestellt · Sammlungswert {formatPrice(value)}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/wanted?mine=1" className="btn-secondary">Meine Suchen</Link>
          <Link href="/add" className="btn-primary">+ Karte ausstellen</Link>
        </div>
      </div>

      {listings.length === 0 ? (
        <div className="card p-10 text-center text-gray-500">
          Dein Binder ist noch leer.
        </div>
      ) : (
        <div className="card divide-y divide-gray-100">
          {listings.map((l) => (
            <div key={l.id} className={`flex items-center gap-4 p-3 ${l.status === "sold" ? "opacity-60" : ""}`}>
              <Link href={`/card/${l.id}`} className="w-14 shrink-0 overflow-hidden rounded-md">
                <CardImage path={l.image_path} alt={l.card_name} />
              </Link>
              <div className="min-w-0 flex-1">
                <Link href={`/card/${l.id}`} className="block truncate font-semibold hover:text-pirate">
                  {l.card_name}
                </Link>
                <div className="mt-1 flex flex-wrap items-center gap-1">
                  {l.card_code && <span className="mr-1 font-mono text-xs text-gray-500">{l.card_code}</span>}
                  <RarityBadge value={l.rarity} />
                  <ConditionBadge value={l.condition} />
                  <LanguageBadge value={l.language} />
                  <ParallelBadge show={l.is_parallel} />
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold">{l.price != null ? formatPrice(l.price) : "–"}</p>
                <p className="text-xs text-gray-500">{l.status === "sold" ? "vergeben" : `${l.quantity} Stück`}</p>
              </div>
              <div className="hidden gap-2 sm:flex">
                <Link href={`/card/${l.id}/edit`} className="btn-secondary !px-3 !py-1.5 text-xs">Bearbeiten</Link>
                <form action={setListingStatus}>
                  <input type="hidden" name="id" value={l.id} />
                  <input type="hidden" name="status" value={l.status === "sold" ? "active" : "sold"} />
                  <button className="btn-secondary !px-3 !py-1.5 text-xs">
                    {l.status === "sold" ? "Ausstellen" : "Vergeben"}
                  </button>
                </form>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
