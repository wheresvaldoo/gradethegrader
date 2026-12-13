import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="mt-12">
      <div className="cuff" />
      <div className="felt py-8 text-sm">
        <div className="mx-auto flex max-w-5xl flex-col gap-5 px-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-display text-lg leading-none text-gold-400">GradeTheGrader</p>
            <p className="mt-2 max-w-sm text-navy-100">Made by students, for students. Not affiliated with Vanderbilt University.</p>
          </div>
          <nav className="flex flex-wrap gap-x-5 gap-y-2 font-serif text-[15px] font-semibold uppercase tracking-[0.06em] text-navy-100">
            <Link href="/about" className="hover:text-white hover:underline hover:decoration-gold-400">About</Link>
            <Link href="/guidelines" className="hover:text-white hover:underline hover:decoration-gold-400">Guidelines</Link>
            <Link href="/privacy" className="hover:text-white hover:underline hover:decoration-gold-400">Privacy</Link>
            <Link href="/terms" className="hover:text-white hover:underline hover:decoration-gold-400">Terms</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
