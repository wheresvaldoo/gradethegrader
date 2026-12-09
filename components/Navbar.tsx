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
    <header className="relative z-40 border-t-[6px] border-navy-800 bg-paper dark:border-gold-400 dark:bg-navy-950">
      <div className="mx-auto flex h-16 max-w-5xl items-center gap-3 border-b-[3px] border-double border-navy-900/60 px-4 dark:border-paper/30">
        <Link href="/" className="group flex items-baseline gap-1.5">
          <span className="font-serif text-xl font-bold tracking-tight text-navy-900 dark:text-paper">
            Grade<span className="italic">the</span>Grader
          </span>
          <span className="-rotate-12 font-pen text-xl font-bold leading-none text-pen-600 transition-transform group-hover:-rotate-3 dark:text-pen-400" aria-hidden>
            A+
          </span>
        </Link>

        <nav className="ml-8 hidden items-center gap-6 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-sm font-medium text-navy-700 hover:text-navy-950 hover:underline hover:decoration-pen-500 hover:underline-offset-4 dark:text-navy-100 dark:hover:text-white">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <div className="hidden items-center gap-3 md:flex">
            {user ? (
              <>
                <span className="max-w-[200px] truncate font-mono text-xs text-navy-500 dark:text-navy-200" title={user.email ?? ''}>
                  {user.email}
                  {!isVerified && <span className="ml-1 text-pen-600">(unverified)</span>}
                </span>
                <form action={signOut}>
                  <button className="text-sm font-medium text-navy-700 hover:underline dark:text-navy-100">Log out</button>
                </form>
              </>
            ) : (
              <>
                <Link href="/login" className="text-sm font-medium text-navy-700 hover:underline dark:text-navy-100">Log in</Link>
                <Link href="/signup" className="btn-primary px-3.5 py-1.5">Sign up</Link>
              </>
            )}
          </div>
          <MobileMenu links={links} email={user?.email ?? null} signOutAction={signOut} />
        </div>
      </div>
    </header>
  );
}
