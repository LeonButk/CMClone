import { CONDITIONS, LANGUAGES, RARITIES, labelOf } from "@/lib/constants";

/** Ampel für den Zustand: gut = grün, mittel = orange, bespielt = rot */
const CONDITION_DOT: Record<string, string> = {
  MT: "bg-ok",
  NM: "bg-ok",
  EX: "bg-warn",
  GD: "bg-warn",
  LP: "bg-alert",
  PL: "bg-alert",
  PO: "bg-alert",
};

export function ConditionChip({ value, prefix = "" }: { value: string; prefix?: string }) {
  return (
    <span title={`${prefix}${labelOf(CONDITIONS, value)}`} className="chip bg-soft text-ink">
      <span className={`h-1.5 w-1.5 rounded-full ${CONDITION_DOT[value] ?? "bg-faint"}`} />
      {prefix}
      {value}
    </span>
  );
}

/** Kartenattribute als kleine Chips, ausgeschriebene Bedeutung als Tooltip. */
export function CardAttributes({
  code,
  rarity,
  condition,
  minCondition,
  language,
  parallel,
  className = "",
}: {
  code?: string | null;
  rarity?: string | null;
  condition?: string | null;
  minCondition?: string | null;
  language?: string | null;
  parallel?: boolean;
  className?: string;
}) {
  return (
    <div className={`flex flex-wrap items-center gap-1 ${className}`}>
      {code && <span className="mr-0.5 text-xs text-muted tabular-nums">{code}</span>}
      {rarity && (
        <span title={labelOf(RARITIES, rarity)} className="chip bg-action-soft text-action">
          {rarity}
        </span>
      )}
      {condition && <ConditionChip value={condition} />}
      {minCondition && <ConditionChip value={minCondition} prefix="ab " />}
      {language && (
        <span title={labelOf(LANGUAGES, language)} className="chip bg-soft text-muted">
          {language}
        </span>
      )}
      {parallel && <span className="chip bg-straw-soft text-straw-ink">Parallel</span>}
    </div>
  );
}
