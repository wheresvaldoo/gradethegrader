import Link from 'next/link';
import { getSessionInfo } from '@/lib/supabase/server';
import { signOut } from '@/app/actions';
import ThemeToggle from './ThemeToggle';
import MobileMenu from './MobileMenu';

export default async function Navbar() {
  const { user, isAdmin, isVerified } = await getSessionInfo();

  const links = [
    { href: '/search', label: 'Browse TAs' },
    { href: '/review/new', label: 'Write a review' },
    { href: '/ta/new', label: 'Add a TA' },
    ...(isAdmin ? [{ href: '/admin', label: 'Admin' }] : []),
  ];

  return (
    <header className="relative z-40">
      <div className="felt">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-3 px-4">
          <Link href="/" className="font-display text-[22px] leading-none tracking-[0.01em] text-gold-400 hover:text-gold-300 sm:text-2xl">
            GradeTheGrader
          </Link>

          <nav className="ml-8 hidden items-center gap-6 md:flex">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="font-serif text-[15px] font-semibold uppercase tracking-[0.06em] text-navy-100 underline-offset-[6px] hover:text-white hover:underline hover:decoration-gold-400 hover:decoration-2"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <div className="hidden items-center gap-3 md:flex">
              {user ? (
                <>
                  <span className="max-w-[200px] truncate text-[13px] text-navy-200" title={user.email ?? ''}>
                    {user.email}
                    {!isVerified && <span className="ml-1 text-gold-300">(unverified)</span>}
                  </span>
                  <form action={signOut}>
                    <button className="font-serif text-[15px] font-semibold uppercase tracking-[0.06em] text-navy-100 hover:text-white hover:underline">Log out</button>
                  </form>
                </>
              ) : (
                <>
                  <Link href="/login" className="font-serif text-[15px] font-semibold uppercase tracking-[0.06em] text-navy-100 hover:text-white hover:underline">
                    Log in
                  </Link>
                  <Link href="/signup" className="btn-gold px-3.5 py-1.5">Sign up</Link>
                </>
              )}
            </div>
            <MobileMenu links={links} email={user?.email ?? null} signOutAction={signOut} />
          </div>
        </div>
      </div>
      <div className="cuff" />
    </header>
  );
}
