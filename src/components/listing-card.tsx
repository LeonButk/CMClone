import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { ListingWithSeller } from "@/lib/types";
import { CardImage } from "./card-image";
import { CardAttributes } from "./badges";

export function ListingCard({ listing }: { listing: ListingWithSeller }) {
  const sold = listing.status === "sold";
  return (
    <Link href={`/card/${listing.id}`} className="group flex flex-col">
      <div className="relative">
        <CardImage path={listing.image_path} alt={listing.card_name} className={sold ? "opacity-40" : ""} />
        {sold && (
          <span className="absolute left-2 top-2 rounded-sm bg-white px-1.5 py-0.5 text-xs font-medium">
            Vergeben
          </span>
        )}
      </div>
      <div className="mt-2 flex flex-1 flex-col">
        <h3 className="line-clamp-2 text-sm font-medium leading-snug group-hover:underline">{listing.card_name}</h3>
        <CardAttributes
          className="mt-0.5"
          code={listing.card_code}
          rarity={listing.rarity}
          condition={listing.condition}
          language={listing.language}
          parallel={listing.is_parallel}
        />
        <div className="mt-auto flex items-baseline justify-between gap-2 pt-1.5 text-sm">
          <span className="font-semibold tabular-nums">
            {listing.price != null ? formatPrice(listing.price) : <span className="font-normal text-faint">ohne Wert</span>}
          </span>
          <span className="truncate text-xs text-muted">
            {listing.quantity > 1 ? `${listing.quantity}×, ` : ""}@{listing.seller?.username}
          </span>
        </div>
      </div>
    </Link>
  );
}
