import { CONDITIONS, LANGUAGES, RARITIES, labelOf } from "@/lib/constants";

/** Kartenattribute als schlichte Textzeile, ausgeschriebene Bedeutung als Tooltip. */
export function CardAttributes({
  code,
  rarity,
  condition,
  language,
  parallel,
  className = "",
}: {
  code?: string | null;
  rarity?: string | null;
  condition?: string | null;
  language?: string | null;
  parallel?: boolean;
  className?: string;
}) {
  const parts: { text: string; title?: string }[] = [];
  if (code) parts.push({ text: code });
  if (rarity) parts.push({ text: rarity, title: labelOf(RARITIES, rarity) });
  if (condition) parts.push({ text: condition, title: labelOf(CONDITIONS, condition) });
  if (language) parts.push({ text: language, title: labelOf(LANGUAGES, language) });
  if (parallel) parts.push({ text: "Parallel" });
  if (!parts.length) return null;
  return (
    <p className={`flex flex-wrap gap-x-2 text-xs text-muted tabular-nums ${className}`}>
      {parts.map((p) => (
        <span key={p.text} title={p.title}>
          {p.text}
        </span>
      ))}
    </p>
  );
}
