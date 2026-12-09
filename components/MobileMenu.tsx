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
        className="grid h-9 w-9 place-items-center rounded-lg hover:bg-white/10"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open && (
        <div className="absolute inset-x-0 top-14 border-t border-white/10 bg-navy-800 px-4 pb-4 pt-2 shadow-lg dark:bg-navy-900">
          <nav className="flex flex-col">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="rounded-lg px-3 py-3 text-base hover:bg-white/10">
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="mt-2 border-t border-white/10 pt-3">
            {email ? (
              <div className="flex items-center justify-between gap-2 px-3">
                <span className="truncate text-sm text-navy-200">{email}</span>
                <form action={signOutAction}>
                  <button className="btn-gold px-3 py-1.5">Log out</button>
                </form>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link href="/login" className="btn border border-white/20 text-white">Log in</Link>
                <Link href="/signup" className="btn-gold">Sign up</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
