import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { ListingWithSeller } from "@/lib/types";
import { CardImage } from "./card-image";
import { ConditionBadge, LanguageBadge, ParallelBadge, RarityBadge } from "./badges";

export function ListingCard({ listing }: { listing: ListingWithSeller }) {
  const sold = listing.status === "sold";
  return (
    <Link
      href={`/card/${listing.id}`}
      className="group card flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative">
        <CardImage path={listing.image_path} alt={listing.card_name} />
        {sold && (
          <span className="absolute inset-0 grid place-items-center bg-black/50 text-lg font-black uppercase tracking-widest text-white">
            Vergeben
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <div className="flex flex-wrap gap-1">
          <RarityBadge value={listing.rarity} />
          <ConditionBadge value={listing.condition} />
          <LanguageBadge value={listing.language} />
          <ParallelBadge show={listing.is_parallel} />
        </div>
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug group-hover:text-pirate">
          {listing.card_name}
        </h3>
        {listing.card_code && (
          <p className="font-mono text-xs text-gray-500">{listing.card_code}</p>
        )}
        <div className="mt-auto flex items-end justify-between pt-1">
          <span className="text-lg font-bold text-navy-900">
            {listing.price != null ? formatPrice(listing.price) : <span className="text-sm font-medium text-gray-400">ohne Wert</span>}
          </span>
          <span className="text-xs text-gray-500">
            {listing.quantity > 1 ? `${listing.quantity}× · ` : ""}@{listing.seller?.username}
          </span>
        </div>
      </div>
    </Link>
  );
}
