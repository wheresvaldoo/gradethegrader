import Link from 'next/link';

export default function GuidelinesBanner() {
  return (
    <p className="margin-rule bg-pen-500/[0.06] py-2.5 pl-4 pr-3 text-sm text-navy-800 dark:bg-pen-400/[0.08] dark:text-navy-100">
      <span className="mr-2 font-pen text-lg font-bold leading-none text-pen-600 dark:text-pen-400">Note:</span>
      Keep reviews about teaching, not personal traits.{' '}
      <Link href="/guidelines" className="link whitespace-nowrap">Read the guidelines</Link>
    </p>
  );
}
