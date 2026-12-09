import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { updateListing } from "@/app/actions/listings";
import { ListingForm } from "@/components/listing-form";
import type { Listing } from "@/lib/types";

export const metadata = { title: "Angebot bearbeiten" };

export default async function EditListingPage({ params }: PageProps<"/listing/[id]/edit">) {
  const { id } = await params;
  const user = await requireUser();
  const supabase = await createClient();
  const { data: listing } = await supabase
    .from("listings")
    .select("*")
    .eq("id", Number(id))
    .eq("seller_id", user.id)
    .maybeSingle<Listing>();
  if (!listing) notFound();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Angebot bearbeiten</h1>
      <div className="card p-5 sm:p-6">
        <ListingForm userId={user.id} listing={listing} action={updateListing} />
      </div>
    </div>
  );
}
