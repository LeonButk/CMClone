"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type Props = {
  links: { href: string; label: string; badge?: number }[];
  logout: () => Promise<void>;
};

export function MobileMenu({ links, logout }: Props) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="ml-auto md:hidden">
      <button
        aria-label="Menü"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="rounded-md p-2 hover:bg-white/10"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open && (
        <div className="absolute inset-x-0 top-14 border-t border-white/10 bg-navy-950 px-4 pb-4 shadow-lg">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="flex items-center justify-between border-b border-white/5 py-3 text-sm">
              {l.label}
              {!!l.badge && (
                <span className="rounded-full bg-pirate px-2 py-0.5 text-xs font-bold">{l.badge}</span>
              )}
            </Link>
          ))}
          <form action={logout}>
            <button className="py-3 text-sm text-gray-400">Abmelden</button>
          </form>
        </div>
      )}
    </div>
  );
}
