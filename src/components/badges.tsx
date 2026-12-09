import { CONDITIONS, LANGUAGES, RARITIES, labelOf } from "@/lib/constants";

export function ConditionBadge({ value }: { value: string }) {
  const c = CONDITIONS.find((x) => x.value === value);
  return (
    <span
      title={c?.label}
      className={`inline-flex rounded px-1.5 py-0.5 text-[11px] font-bold text-white ${c?.color ?? "bg-gray-500"}`}
    >
      {value}
    </span>
  );
}

export function LanguageBadge({ value }: { value: string }) {
  return (
    <span
      title={labelOf(LANGUAGES, value)}
      className="inline-flex rounded border border-gray-300 bg-gray-50 px-1.5 py-0.5 text-[11px] font-semibold text-gray-700"
    >
      {value}
    </span>
  );
}

export function RarityBadge({ value }: { value: string | null }) {
  if (!value) return null;
  return (
    <span
      title={labelOf(RARITIES, value)}
      className="inline-flex rounded bg-navy-900 px-1.5 py-0.5 text-[11px] font-bold text-straw"
    >
      {value}
    </span>
  );
}

export function ParallelBadge({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <span className="inline-flex rounded bg-gradient-to-r from-fuchsia-500 via-amber-400 to-sky-500 px-1.5 py-0.5 text-[11px] font-bold text-white">
      Parallel
    </span>
  );
}
