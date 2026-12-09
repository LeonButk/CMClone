import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/format";
import type { ListingWithSeller, Profile } from "@/lib/types";
import { ListingCard } from "@/components/listing-card";

export default async function UserPage({ params }: PageProps<"/u/[username]">) {
  const { username } = await params;
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .ilike("username", decodeURIComponent(username).replace(/[%_\\]/g, "\\$&"))
    .maybeSingle<Profile>();
  if (!profile) notFound();

  const { data } = await supabase
    .from("listings")
    .select("*, seller:profiles(id, username, display_name, city)")
    .eq("seller_id", profile.id)
    .eq("status", "active")
    .order("created_at", { ascending: false });
  const listings = (data ?? []) as ListingWithSeller[];

  return (
    <div className="space-y-6">
      <div className="card flex flex-wrap items-center gap-4 p-5">
        <div className="grid h-14 w-14 place-items-center rounded-full bg-navy-900 text-xl font-bold text-straw">
          {(profile.display_name || profile.username).slice(0, 1).toUpperCase()}
        </div>
        <div>
          <h1 className="text-xl font-bold">{profile.display_name || profile.username}</h1>
          <p className="text-sm text-gray-500">
            @{profile.username} · dabei seit {formatDate(profile.created_at)}
            {profile.city && ` · 📍 ${profile.city}`}
          </p>
          {profile.contact && <p className="text-sm text-gray-600">💬 {profile.contact}</p>}
        </div>
      </div>

      <h2 className="text-lg font-semibold">Aktive Angebote ({listings.length})</h2>
      {listings.length === 0 ? (
        <div className="card p-8 text-center text-sm text-gray-500">Gerade keine Karten im Angebot.</div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {listings.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </div>
      )}
    </div>
  );
}
