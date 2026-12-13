import Link from 'next/link';
import { getSessionInfo } from '@/lib/supabase/server';
import { signOut } from '@/app/actions';
import ThemeToggle from './ThemeToggle';
import MobileMenu from './MobileMenu';
import Logo from './Logo';
import Slash from './Slash';

export default async function Navbar() {
  const { user, isAdmin, isVerified } = await getSessionInfo();

  const links = [
    { href: '/search', label: 'Browse TAs' },
    { href: '/review/new', label: 'Write a review' },
    { href: '/ta/new', label: 'Add a TA' },
    ...(isAdmin ? [{ href: '/admin', label: 'Admin' }] : []),
  ];
  const navLink = 'font-serif text-[15px] font-semibold uppercase tracking-[0.06em] text-navy-100 hover:text-gold-400';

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
            {user ? (
              <>
                <span className="max-w-[200px] truncate text-[13px] text-navy-200" title={user.email ?? ''}>
                  {user.email}
                  {!isVerified && <span className="ml-1 text-gold-300">(unverified)</span>}
                </span>
                <form action={signOut}>
                  <button className={navLink}>Log out</button>
                </form>
              </>
            ) : (
              <>
                <Link href="/login" className={navLink}>Log in</Link>
                <Link href="/signup" className="btn-gold py-2">
                  Sign up <Slash className="h-3.5 w-3.5" />
                </Link>
              </>
            )}
          </div>
          <MobileMenu links={links} email={user?.email ?? null} signOutAction={signOut} />
        </div>
      </div>
    </header>
  );
}
