import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { ListingWithSeller } from "@/lib/types";
import { CardImage } from "./card-image";
import { CardAttributes } from "./badges";

export function ListingCard({ listing }: { listing: ListingWithSeller }) {
  const sold = listing.status === "sold";
  return (
    <Link
      href={`/card/${listing.id}`}
      className="group card flex flex-col p-2 transition-colors hover:border-action"
    >
      <div className="relative">
        <CardImage path={listing.image_path} alt={listing.card_name} className={sold ? "opacity-40" : ""} />
        {sold && <span className="chip absolute left-2 top-2 bg-ink text-bg">Vergeben</span>}
        {listing.quantity > 1 && !sold && (
          <span className="chip absolute right-2 top-2 bg-surface text-ink">{listing.quantity}×</span>
        )}
      </div>
      <div className="flex flex-1 flex-col px-1 pb-1 pt-2.5">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug group-hover:text-action">{listing.card_name}</h3>
        {listing.card_code && <p className="mt-0.5 text-xs text-muted tabular-nums">{listing.card_code}</p>}
        <CardAttributes
          className="mt-1.5"
          rarity={listing.rarity}
          condition={listing.condition}
          language={listing.language}
          parallel={listing.is_parallel}
        />
        <div className="mt-auto flex items-baseline justify-between gap-2 pt-2.5">
          <span className="font-bold tabular-nums">
            {listing.price != null ? formatPrice(listing.price) : <span className="text-sm font-normal text-faint">ohne Wert</span>}
          </span>
          <span className="truncate text-xs text-muted">@{listing.seller?.username}</span>
        </div>
      </div>
    </Link>
  );
}
