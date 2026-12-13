import Link from 'next/link';

export default function GuidelinesBanner() {
  return (
    <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1 border border-gold-500/50 bg-gold-100/70 px-4 py-2.5 text-sm text-navy-800 dark:border-gold-400/30 dark:bg-gold-400/10 dark:text-navy-100">
      <span className="font-serif text-[15px] font-bold uppercase tracking-[0.06em] text-navy-900 dark:text-gold-300">House rule</span>
      <span>Keep reviews about teaching, not personal traits.</span>
      <Link href="/guidelines" className="link whitespace-nowrap">Read the guidelines</Link>
    </p>
  );
}
