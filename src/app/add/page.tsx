import { requireUser } from "@/lib/auth";
import { createListing } from "@/app/actions/listings";
import { ListingForm } from "@/components/listing-form";
import type { Listing } from "@/lib/types";

export const metadata = { title: "Karte ausstellen" };

export default async function AddPage({ searchParams }: PageProps<"/add">) {
  const user = await requireUser();
  const sp = await searchParams;
  const str = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);

  // Vorbelegung, z.B. über „Ich hab sie“ bei einer Suche
  const defaults: Partial<Listing> = {
    card_name: str("card_name"),
    card_code: str("card_code") ?? null,
    set_name: str("set_name") ?? null,
    rarity: str("rarity") ?? null,
    language: str("language"),
    is_parallel: str("is_parallel") === "1",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Karte ausstellen</h1>
        <p className="text-sm text-gray-600">Leg eine Karte aus deiner Sammlung in deinen Binder.</p>
      </div>
      <div className="card p-5 sm:p-6">
        <ListingForm userId={user.id} defaults={defaults} action={createListing} />
      </div>
    </div>
  );
}
