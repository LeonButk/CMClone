"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavLink = { href: string; label: string; badge?: number };

export function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/" || pathname.startsWith("/card") || pathname === "/add";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function NavLinks({ links }: { links: NavLink[] }) {
  const pathname = usePathname();
  return (
    <nav className="hidden h-full items-stretch gap-6 md:flex">
      {links.map((l) => {
        const active = isActive(pathname, l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center border-b-2 pt-0.5 text-sm ${
              active ? "border-ink font-medium text-ink" : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {l.label}
            {!!l.badge && (
              <span className="ml-1.5 font-semibold text-alert" aria-label={`${l.badge} offen`}>
                {l.badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
