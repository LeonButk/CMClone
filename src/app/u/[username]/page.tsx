import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/format";
import type { ListingWithSeller, Profile, WantedWithUser } from "@/lib/types";
import { ListingCard } from "@/components/listing-card";
import { WantedCardTile } from "@/components/wanted-card";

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

  const { data: wantedData } = await supabase
    .from("wanted_cards")
    .select("*, user:profiles(id, username, display_name, city, contact)")
    .eq("user_id", profile.id)
    .eq("status", "active")
    .order("created_at", { ascending: false });
  const wanted = (wantedData ?? []) as WantedWithUser[];

  const name = profile.display_name || profile.username;

  return (
    <div className="space-y-10">
      <div className="card flex items-center gap-4 p-5">
        <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-action-soft text-xl font-bold text-action">
          {name.slice(0, 1).toUpperCase()}
        </div>
        <div>
        <h1 className="page-title">{name}</h1>
        <p className="page-intro">
          @{profile.username}
          {profile.city && `, ${profile.city}`}. Dabei seit {formatDate(profile.created_at)}.
        </p>
        {profile.contact && <p className="mt-1 text-sm text-muted">Kontakt: {profile.contact}</p>}
        </div>
      </div>

      <section>
        <h2 className="mb-3 text-lg font-bold">Binder ({listings.length})</h2>
        {listings.length === 0 ? (
          <p className="card p-6 text-sm text-muted">Noch keine Karten ausgestellt.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {listings.map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </div>
        )}
      </section>

      {wanted.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-bold">Sucht noch ({wanted.length})</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {wanted.map((w) => (
              <WantedCardTile key={w.id} wanted={w} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
