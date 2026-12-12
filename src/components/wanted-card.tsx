import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { WantedWithUser } from "@/lib/types";
import { CardImage } from "./card-image";
import { CardAttributes } from "./badges";

export function WantedCardTile({ wanted }: { wanted: WantedWithUser }) {
  const found = wanted.status === "found";
  return (
    <Link
      href={`/wanted/${wanted.id}`}
      className="group card flex flex-col p-2 transition-colors hover:border-action"
    >
      <div className="relative">
        <CardImage path={wanted.image_path} alt={wanted.card_name} className={found ? "opacity-40" : ""} />
        <span className={`chip absolute left-2 top-2 ${found ? "bg-ink text-bg" : "bg-straw text-black"}`}>
          {found ? "Gefunden" : "Gesucht"}
        </span>
        {wanted.quantity > 1 && (
          <span className="chip absolute right-2 top-2 bg-surface text-ink">{wanted.quantity}×</span>
        )}
      </div>
      <div className="flex flex-1 flex-col px-1 pb-1 pt-2.5">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug group-hover:text-action">{wanted.card_name}</h3>
        {wanted.card_code && <p className="mt-0.5 text-xs text-muted tabular-nums">{wanted.card_code}</p>}
        <CardAttributes
          className="mt-1.5"
          rarity={wanted.rarity}
          minCondition={wanted.min_condition}
          language={wanted.language}
          parallel={wanted.is_parallel}
        />
        <div className="mt-auto flex items-baseline justify-between gap-2 pt-2.5">
          <span className="text-sm font-semibold tabular-nums">
            {wanted.max_value != null ? `bis ${formatPrice(wanted.max_value)}` : <span className="font-normal text-faint">Wert offen</span>}
          </span>
          <span className="truncate text-xs text-muted">@{wanted.user?.username}</span>
        </div>
      </div>
    </Link>
  );
}
