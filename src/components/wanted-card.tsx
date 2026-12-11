import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { WantedWithUser } from "@/lib/types";
import { CardImage } from "./card-image";
import { ConditionBadge, LanguageBadge, ParallelBadge, RarityBadge } from "./badges";

export function WantedCardTile({ wanted }: { wanted: WantedWithUser }) {
  const found = wanted.status === "found";
  return (
    <Link
      href={`/wanted/${wanted.id}`}
      className="group card flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative">
        <CardImage path={wanted.image_path} alt={wanted.card_name} />
        <span className="absolute left-2 top-2 rounded-full bg-straw px-2 py-0.5 text-[11px] font-bold text-navy-950 shadow">
          Gesucht
        </span>
        {found && (
          <span className="absolute inset-0 grid place-items-center bg-black/50 text-lg font-black uppercase tracking-widest text-white">
            Gefunden
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <div className="flex flex-wrap gap-1">
          <RarityBadge value={wanted.rarity} />
          {wanted.min_condition && <ConditionBadge value={wanted.min_condition} />}
          {wanted.language && <LanguageBadge value={wanted.language} />}
          <ParallelBadge show={wanted.is_parallel} />
        </div>
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug group-hover:text-pirate">
          {wanted.card_name}
        </h3>
        {wanted.card_code && <p className="font-mono text-xs text-gray-500">{wanted.card_code}</p>}
        <div className="mt-auto flex items-end justify-between pt-1">
          <span className="text-sm font-semibold text-navy-900">
            {wanted.max_value != null ? `bis ${formatPrice(wanted.max_value)}` : "Wert offen"}
          </span>
          <span className="text-xs text-gray-500">
            {wanted.quantity > 1 ? `${wanted.quantity}× · ` : ""}@{wanted.user?.username}
          </span>
        </div>
      </div>
    </Link>
  );
}
