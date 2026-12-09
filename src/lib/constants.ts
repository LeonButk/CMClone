export const RARITIES = [
  { value: "L", label: "Leader" },
  { value: "C", label: "Common" },
  { value: "UC", label: "Uncommon" },
  { value: "R", label: "Rare" },
  { value: "SR", label: "Super Rare" },
  { value: "SEC", label: "Secret Rare" },
  { value: "SP", label: "Special Card" },
  { value: "P", label: "Promo" },
  { value: "TR", label: "Treasure Rare" },
  { value: "DON", label: "DON!!" },
] as const;

export const LANGUAGES = [
  { value: "EN", label: "Englisch" },
  { value: "JP", label: "Japanisch" },
  { value: "DE", label: "Deutsch" },
  { value: "FR", label: "Französisch" },
  { value: "CN", label: "Chinesisch" },
  { value: "KR", label: "Koreanisch" },
] as const;

// Zustände wie bei Cardmarket
export const CONDITIONS = [
  { value: "MT", label: "Mint", color: "bg-sky-600" },
  { value: "NM", label: "Near Mint", color: "bg-emerald-600" },
  { value: "EX", label: "Excellent", color: "bg-lime-600" },
  { value: "GD", label: "Good", color: "bg-yellow-500" },
  { value: "LP", label: "Light Played", color: "bg-orange-500" },
  { value: "PL", label: "Played", color: "bg-red-500" },
  { value: "PO", label: "Poor", color: "bg-red-800" },
] as const;

export const SORTS = [
  { value: "new", label: "Neueste zuerst" },
  { value: "price_asc", label: "Preis aufsteigend" },
  { value: "price_desc", label: "Preis absteigend" },
  { value: "name", label: "Name A–Z" },
] as const;

export const labelOf = (
  list: readonly { value: string; label: string }[],
  value: string | null | undefined,
) => list.find((x) => x.value === value)?.label ?? value ?? "–";
