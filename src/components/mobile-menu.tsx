"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { isActive } from "./nav-links";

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
    <div className="ml-auto md:hidden">
      <button
        aria-label="Menü"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 p-2 text-sm"
      >
        {!open && total > 0 && <span className="font-semibold text-alert">{total}</span>}
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open && (
        <div className="absolute inset-x-0 top-14 border-b border-line bg-white px-4 pb-2">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`flex items-center justify-between border-b border-line py-3 text-sm ${
                isActive(pathname, l.href) ? "font-semibold" : ""
              }`}
            >
              {l.label}
              {!!l.badge && <span className="font-semibold text-alert">{l.badge}</span>}
            </Link>
          ))}
          <form action={logout}>
            <button className="py-3 text-sm text-muted">Abmelden</button>
          </form>
        </div>
      )}
    </div>
  );
}
