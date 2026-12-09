const eur = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });

export const formatPrice = (value: number | string | null | undefined) =>
  value === null || value === undefined ? "–" : eur.format(Number(value));

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" });

export const imageUrl = (path: string | null | undefined) =>
  path
    ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/card-images/${path}`
    : null;

/** "12,50" oder "12.50" → 12.5 */
export const parsePrice = (raw: FormDataEntryValue | null) => {
  if (raw === null || String(raw).trim() === "") return null;
  const n = Number(String(raw).replace(",", ".").trim());
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : NaN;
};
