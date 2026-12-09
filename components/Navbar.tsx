import Link from 'next/link';
import { getSessionInfo } from '@/lib/supabase/server';
import { signOut } from '@/app/actions';
import ThemeToggle from './ThemeToggle';
import MobileMenu from './MobileMenu';

export default async function Navbar() {
  const { user, isAdmin, isVerified } = await getSessionInfo();

  const links = [
    { href: '/search', label: 'Browse TAs' },
    { href: '/review/new', label: 'Write a Review' },
    { href: '/ta/new', label: 'Add a TA' },
    ...(isAdmin ? [{ href: '/admin', label: 'Admin' }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 bg-navy-800 text-white shadow-md dark:bg-navy-900">
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-3 px-4">
        <Link href="/" className="flex items-center gap-2 text-lg font-extrabold tracking-tight">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gold-400 text-sm text-navy-950">GG</span>
          <span>
            GradeThe<span className="text-gold-400">Grader</span>
          </span>
        </Link>

        <nav className="ml-6 hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-lg px-3 py-1.5 text-sm text-navy-100 hover:bg-white/10 hover:text-white">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <ThemeToggle />
          <div className="hidden items-center gap-2 md:flex">
            {user ? (
              <>
                <span className="max-w-[180px] truncate text-xs text-navy-200" title={user.email ?? ''}>
                  {user.email}
                  {!isVerified && <span className="ml-1 text-gold-300">(unverified)</span>}
                </span>
                <form action={signOut}>
                  <button className="rounded-lg px-3 py-1.5 text-sm text-navy-100 hover:bg-white/10">Log out</button>
                </form>
              </>
            ) : (
              <>
                <Link href="/login" className="rounded-lg px-3 py-1.5 text-sm text-navy-100 hover:bg-white/10">
                  Log in
                </Link>
                <Link href="/signup" className="btn-gold px-3 py-1.5">
                  Sign up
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
