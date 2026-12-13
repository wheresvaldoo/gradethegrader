import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <p className="font-display text-6xl text-gold-500">404</p>
      <h1 className="mt-2 font-display text-2xl leading-none text-navy-900 dark:text-paper">Page not found</h1>
      <p className="mt-1 text-sm text-navy-500">That page or TA doesn’t exist (or hasn’t been approved yet).</p>
      <Link href="/" className="btn-primary mt-6">Go home</Link>
    </div>
  );
}
