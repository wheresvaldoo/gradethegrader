import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="mt-8 border-t-[3px] border-double border-navy-900/60 py-8 text-sm dark:border-paper/30">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-serif font-bold text-navy-900 dark:text-paper">
            Grade<span className="italic">the</span>Grader
          </p>
          <p className="mt-1 max-w-sm text-navy-600 dark:text-navy-200">
            Made by students, for students. Not affiliated with Vanderbilt University.
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 text-navy-700 dark:text-navy-100">
          <Link href="/about" className="link">About</Link>
          <Link href="/guidelines" className="link">Community Guidelines</Link>
          <Link href="/privacy" className="link">Privacy</Link>
          <Link href="/terms" className="link">Terms</Link>
        </nav>
      </div>
    </footer>
  );
}
