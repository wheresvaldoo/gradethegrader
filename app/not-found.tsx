import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <p className="text-6xl font-extrabold text-gold-400">404</p>
      <h1 className="mt-2 text-xl font-bold text-navy-900 dark:text-white">Page not found</h1>
      <p className="mt-1 text-sm text-slate-500">That page or TA doesn’t exist (or hasn’t been approved yet).</p>
      <Link href="/" className="btn-primary mt-6">Go home</Link>
    </div>
  );
}
