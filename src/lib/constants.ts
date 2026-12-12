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
  { value: "MT", label: "Mint" },
  { value: "NM", label: "Near Mint" },
  { value: "EX", label: "Excellent" },
  { value: "GD", label: "Good" },
  { value: "LP", label: "Light Played" },
  { value: "PL", label: "Played" },
  { value: "PO", label: "Poor" },
] as const;

export const SORTS = [
  { value: "new", label: "Neueste zuerst" },
  { value: "price_asc", label: "Wert aufsteigend" },
  { value: "price_desc", label: "Wert absteigend" },
  { value: "name", label: "Name A–Z" },
] as const;

export const labelOf = (
  list: readonly { value: string; label: string }[],
  value: string | null | undefined,
) => list.find((x) => x.value === value)?.label ?? value ?? "–";
