import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { WantedWithUser } from "@/lib/types";
import { CardImage } from "./card-image";
import { CardAttributes } from "./badges";

export function WantedCardTile({ wanted }: { wanted: WantedWithUser }) {
  const found = wanted.status === "found";
  return (
    <Link href={`/wanted/${wanted.id}`} className="group flex flex-col">
      <div className="relative">
        <CardImage path={wanted.image_path} alt={wanted.card_name} className={found ? "opacity-40" : ""} />
        {found && (
          <span className="absolute left-2 top-2 rounded-sm bg-white px-1.5 py-0.5 text-xs font-medium">
            Gefunden
          </span>
        )}
      </div>
      <div className="mt-2 flex flex-1 flex-col">
        <h3 className="line-clamp-2 text-sm font-medium leading-snug group-hover:underline">{wanted.card_name}</h3>
        <CardAttributes
          className="mt-0.5"
          code={wanted.card_code}
          rarity={wanted.rarity}
          condition={wanted.min_condition ? `mind. ${wanted.min_condition}` : null}
          language={wanted.language}
          parallel={wanted.is_parallel}
        />
        <div className="mt-auto flex items-baseline justify-between gap-2 pt-1.5 text-sm">
          <span className="tabular-nums">
            {wanted.max_value != null ? `bis ${formatPrice(wanted.max_value)}` : <span className="text-faint">Wert offen</span>}
          </span>
          <span className="truncate text-xs text-muted">
            {wanted.quantity > 1 ? `${wanted.quantity}×, ` : ""}@{wanted.user?.username}
          </span>
        </div>
      </div>
    </Link>
  );
}
