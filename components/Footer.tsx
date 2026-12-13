import Link from 'next/link';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-navy-600 bg-navy-950 py-10 text-sm">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Logo size="sm" />
          <p className="mt-3 max-w-sm text-navy-200">Made by students, for students. Not affiliated with Vanderbilt University.</p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 font-serif text-[15px] font-semibold uppercase tracking-[0.06em] text-navy-100">
          <Link href="/about" className="hover:text-gold-400">About</Link>
          <Link href="/guidelines" className="hover:text-gold-400">Guidelines</Link>
          <Link href="/privacy" className="hover:text-gold-400">Privacy</Link>
          <Link href="/terms" className="hover:text-gold-400">Terms</Link>
        </nav>
      </div>
    </footer>
  );
}
