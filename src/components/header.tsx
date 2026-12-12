import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/actions/auth";
import { NavLinks } from "./nav-links";
import { MobileMenu } from "./mobile-menu";

export async function Header() {
  const user = await getCurrentUser();

  let openRequests = 0;
  if (user && !user.ban) {
    const supabase = await createClient();
    const [{ count: requests }, { count: offers }] = await Promise.all([
      supabase
        .from("purchase_requests")
        .select("id, listings!listing_id!inner(seller_id)", { count: "exact", head: true })
        .eq("status", "pending")
        .eq("listings.seller_id", user.id),
      supabase
        .from("wanted_offers")
        .select("id, wanted_cards!inner(user_id)", { count: "exact", head: true })
        .eq("status", "pending")
        .eq("wanted_cards.user_id", user.id),
    ]);
    openRequests = (requests ?? 0) + (offers ?? 0);
  }

  const links = [
    { href: "/", label: "Ausstellen" },
    { href: "/wanted", label: "Ich suche" },
    { href: "/binder", label: "Mein Binder" },
    { href: "/requests", label: "Anfragen", badge: openRequests },
    ...(user?.profile?.is_admin && !user.ban ? [{ href: "/admin", label: "Admin" }] : []),
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-8 px-4">
        <Link href="/" className="text-base font-bold tracking-tight">
          Flex Binder
        </Link>

        {user && user.ban && (
          <form action={logout} className="ml-auto">
            <button className="text-sm text-muted hover:text-ink">Abmelden</button>
          </form>
        )}

        {user && !user.ban && (
          <>
            <NavLinks links={links} />
            <div className="ml-auto hidden items-center gap-5 text-sm md:flex">
              <Link href="/profile" className="text-muted hover:text-ink">
                @{user.profile?.username ?? "profil"}
              </Link>
              <form action={logout}>
                <button className="text-muted hover:text-ink">Abmelden</button>
              </form>
            </div>
            <MobileMenu
              links={[...links, { href: "/profile", label: `Profil (@${user.profile?.username ?? ""})` }]}
              logout={logout}
            />
          </>
        )}
      </div>
    </header>
  );
}
