import Link from 'next/link';
import { getSessionInfo } from '@/lib/supabase/server';
import { signOut } from '@/app/actions';
import ThemeToggle from './ThemeToggle';
import MobileMenu from './MobileMenu';
import Logo from './Logo';

export default async function Navbar() {
  const { user, isAdmin, isGuest } = await getSessionInfo();
  // Students never log in; only a moderator's real account shows here.
  const account = user && !isGuest ? user : null;

  const links = [
    { href: '/search', label: 'Browse TAs' },
    { href: '/ta/new', label: 'Add a TA' },
    ...(isAdmin ? [{ href: '/admin', label: 'Admin' }] : []),
  ];
  const navLink = 'font-sans text-[15px] font-semibold text-navy-100 hover:text-gold-400';

  return (
    <header className="relative z-40 border-b border-navy-600 bg-navy-950">
      <div className="mx-auto flex h-16 max-w-5xl items-center gap-3 px-4">
        <Logo />

        <nav className="ml-10 hidden items-center gap-7 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={navLink}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <div className="hidden items-center gap-4 md:flex">
            {account && (
              <>
                <span className="max-w-[200px] truncate text-[13px] text-navy-200" title={account.email ?? ''}>
                  {account.email}
                </span>
                <form action={signOut}>
                  <button className={navLink}>Log out</button>
                </form>
              </>
            )}
            <Link href="/review/new" className="btn-gold py-2">
              Write a review
            </Link>
          </div>
          <MobileMenu links={links} email={account?.email ?? null} signOutAction={signOut} />
        </div>
      </div>
    </header>
  );
}
