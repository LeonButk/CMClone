"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavLink = { href: string; label: string; badge?: number };

export function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/" || pathname.startsWith("/card") || pathname === "/add";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function CountBadge({ n }: { n: number }) {
  return (
    <span
      aria-label={`${n} offen`}
      className="grid h-5 min-w-5 place-items-center rounded-full bg-[#e03131] px-1.5 text-[11px] font-bold text-white"
    >
      {n}
    </span>
  );
}

export function NavLinks({ links }: { links: NavLink[] }) {
  const pathname = usePathname();
  return (
    <nav className="hidden items-center gap-1 md:flex">
      {links.map((l) => {
        const active = isActive(pathname, l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium ${
              active ? "bg-action-soft text-action" : "text-muted hover:bg-soft hover:text-ink"
            }`}
          >
            {l.label}
            {!!l.badge && <CountBadge n={l.badge} />}
          </Link>
        );
      })}
    </nav>
  );
}
