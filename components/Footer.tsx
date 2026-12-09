import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white py-8 text-sm dark:border-navy-800 dark:bg-navy-900">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-4 sm:flex-row">
        <p className="text-slate-500 dark:text-slate-400">
          © {new Date().getFullYear()} GradeTheGrader · Not affiliated with Vanderbilt University.
        </p>
        <nav className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-slate-600 dark:text-slate-300">
          <Link href="/about" className="hover:text-navy-700 dark:hover:text-gold-300">About</Link>
          <Link href="/guidelines" className="hover:text-navy-700 dark:hover:text-gold-300">Community Guidelines</Link>
          <Link href="/privacy" className="hover:text-navy-700 dark:hover:text-gold-300">Privacy</Link>
          <Link href="/terms" className="hover:text-navy-700 dark:hover:text-gold-300">Terms</Link>
        </nav>
      </div>
    </footer>
  );
}
