import Link from 'next/link';

export default function GuidelinesBanner() {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-gold-300 bg-gold-50 px-4 py-3 text-sm text-gold-700 dark:border-gold-600/50 dark:bg-gold-600/10 dark:text-gold-200">
      <svg className="mt-0.5 shrink-0" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 8v4M12 16h.01" />
      </svg>
      <p>
        <strong>Keep reviews about teaching, not personal traits.</strong>{' '}
        <Link href="/guidelines" className="underline underline-offset-2">Community Guidelines</Link>
      </p>
    </div>
  );
}
