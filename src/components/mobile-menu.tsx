"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CountBadge, isActive } from "./nav-links";

type Props = {
  links: { href: string; label: string; badge?: number }[];
  logout: () => Promise<void>;
};

export function MobileMenu({ links, logout }: Props) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setOpen(false), [pathname]);
  const total = links.reduce((n, l) => n + (l.badge ?? 0), 0);

  return (
    <div className="md:hidden">
      <button
        aria-label="Menü"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex h-9 items-center gap-2 rounded-lg px-2 hover:bg-soft"
      >
        {!open && total > 0 && <CountBadge n={total} />}
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open && (
        <div className="absolute inset-x-0 top-16 border-b border-line bg-surface px-3 py-2">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`flex items-center justify-between rounded-lg px-3 py-3 text-sm font-medium ${
                isActive(pathname, l.href) ? "bg-action-soft text-action" : "hover:bg-soft"
              }`}
            >
              {l.label}
              {!!l.badge && <CountBadge n={l.badge} />}
            </Link>
          ))}
          <form action={logout}>
            <button className="w-full rounded-lg px-3 py-3 text-left text-sm text-muted hover:bg-soft">Abmelden</button>
          </form>
        </div>
      )}
    </div>
  );
}
