'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

type Props = {
  links: { href: string; label: string }[];
  email: string | null;
  signOutAction: () => Promise<void>;
};

export default function MobileMenu({ links, email, signOutAction }: Props) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="md:hidden">
      <button
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="grid h-10 w-10 place-items-center text-paper hover:bg-paper/10"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open && (
        <div className="absolute inset-x-0 top-16 border-b border-navy-600 bg-navy-950 px-4 pb-4 pt-1">
          <nav className="flex flex-col">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="border-b border-navy-700 py-3 font-serif text-lg font-semibold uppercase tracking-[0.05em] text-paper hover:text-gold-400">
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="pt-4">
            {email ? (
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-[13px] text-navy-200">{email}</span>
                <form action={signOutAction}>
                  <button className="btn border border-navy-500 px-3 py-1.5 text-paper">Log out</button>
                </form>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link href="/login" className="btn border border-navy-500 text-paper">Log in</Link>
                <Link href="/signup" className="btn-gold">Sign up</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
