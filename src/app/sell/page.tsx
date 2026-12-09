import { requireUser } from "@/lib/auth";
import { createListing } from "@/app/actions/listings";
import { ListingForm } from "@/components/listing-form";

export const metadata = { title: "Karte verkaufen" };

export default async function SellPage() {
  const user = await requireUser();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Karte verkaufen</h1>
        <p className="text-sm text-gray-600">Stelle eine Karte für deine Freunde online.</p>
      </div>
      <div className="card p-5 sm:p-6">
        <ListingForm userId={user.id} action={createListing} />
      </div>
    </div>
  );
}
