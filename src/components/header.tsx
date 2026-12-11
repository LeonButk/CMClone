import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/actions/auth";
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
    <header className="sticky top-0 z-30 bg-navy-950 text-white shadow-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4">
        <Link href="/" className="flex items-center gap-2 font-bold tracking-tight">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-straw text-sm font-black text-navy-950">
            FB
          </span>
          <span className="text-lg">
            Flex <span className="text-straw">Binder</span>
          </span>
        </Link>

        {user && user.ban && (
          <form action={logout} className="ml-auto">
            <button className="rounded-md px-3 py-1.5 text-sm text-gray-400 hover:bg-white/10 hover:text-white">
              Abmelden
            </button>
          </form>
        )}

        {user && !user.ban && (
          <>
            <nav className="hidden flex-1 items-center gap-1 md:flex">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="relative rounded-md px-3 py-1.5 text-sm text-gray-200 hover:bg-white/10 hover:text-white"
                >
                  {l.label}
                  {!!l.badge && (
                    <span className="ml-1.5 rounded-full bg-pirate px-1.5 py-0.5 text-[10px] font-bold">
                      {l.badge}
                    </span>
                  )}
                </Link>
              ))}
            </nav>
            <div className="hidden items-center gap-2 md:flex">
              <Link
                href="/profile"
                className="rounded-md px-3 py-1.5 text-sm text-gray-200 hover:bg-white/10"
              >
                @{user.profile?.username ?? "profil"}
              </Link>
              <form action={logout}>
                <button className="rounded-md px-3 py-1.5 text-sm text-gray-400 hover:bg-white/10 hover:text-white">
                  Abmelden
                </button>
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
