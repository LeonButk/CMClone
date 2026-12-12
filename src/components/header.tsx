import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/actions/auth";
import { NavLinks } from "./nav-links";
import { MobileMenu } from "./mobile-menu";
import { ThemeToggle } from "./theme-toggle";
import { Logo } from "./logo";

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
    <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4">
        <Link href="/" className="flex items-center gap-2.5 text-[17px] font-bold tracking-tight">
          <Logo />
          Flex Binder
        </Link>

        {user && !user.ban && <NavLinks links={links} />}

        <div className="ml-auto flex items-center gap-1 text-sm">
          <ThemeToggle />
          {user && user.ban && (
            <form action={logout}>
              <button className="rounded-lg px-3 py-2 text-muted hover:bg-soft hover:text-ink">Abmelden</button>
            </form>
          )}
          {user && !user.ban && (
            <>
              <Link
                href="/profile"
                className="hidden rounded-lg px-3 py-2 text-muted hover:bg-soft hover:text-ink md:block"
              >
                @{user.profile?.username ?? "profil"}
              </Link>
              <form action={logout} className="hidden md:block">
                <button className="rounded-lg px-3 py-2 text-muted hover:bg-soft hover:text-ink">Abmelden</button>
              </form>
              <MobileMenu
                links={[...links, { href: "/profile", label: `Profil (@${user.profile?.username ?? ""})` }]}
                logout={logout}
              />
            </>
          )}
        </div>
      </div>
    </header>
  );
}
