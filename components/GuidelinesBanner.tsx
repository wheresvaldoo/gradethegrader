import Link from 'next/link';

export default function GuidelinesBanner() {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[2px] border border-gold-500 bg-gold-50 px-4 py-2.5 text-sm text-navy-900 dark:border-gold-400/60 dark:bg-navy-950 dark:text-navy-100">
      <span className="bg-gold-400 px-1.5 py-0.5 rounded-[2px] font-sans text-[12px] font-bold uppercase tracking-[0.1em] text-navy-950">House rule</span>
      <span>Keep reviews about teaching, not personal traits.</span>
      <Link href="/guidelines" className="link whitespace-nowrap">Read the guidelines</Link>
    </p>
  );
}
