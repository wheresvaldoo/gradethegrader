import Link from 'next/link';
import type { TASummary } from '@/lib/types';
import RatingBadge from './RatingBadge';

/** One TA as a row on a roster. Use inside <TAList>. */
export default function TACard({ ta, index = 0 }: { ta: TASummary; index?: number }) {
  return (
    <li>
      <Link
        href={`/ta/${ta.id}`}
        className="group grid grid-cols-[1fr_auto] items-center gap-4 border-b border-cream-line bg-cream px-4 py-4 transition-colors hover:bg-cream-deep sm:px-5 dark:border-navy-600/70 dark:bg-navy-900 dark:hover:bg-navy-800"
      >
        <div className="min-w-0">
          <div className="break-words font-serif text-lg font-bold uppercase leading-tight sm:truncate sm:text-xl tracking-[0.02em] text-navy-900 group-hover:text-navy-700 dark:text-paper dark:group-hover:text-gold-400">
            {ta.name}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-navy-600 dark:text-navy-200">
            <span>{ta.department}</span>
            {ta.course_codes.slice(0, 4).map((c) => (
              <span key={c} className="chip">{c}</span>
            ))}
            {ta.course_codes.length > 4 && <span className="chip">+{ta.course_codes.length - 4}</span>}
          </div>
        </div>
        <RatingBadge avg={ta.avg_overall} count={ta.review_count} delay={200 + index * 120} />
      </Link>
    </li>
  );
}

export function TAList({ children }: { children: React.ReactNode }) {
  return <ul className="border border-navy-900/20 dark:border-navy-600/70 [&>li:last-child>a]:border-b-0">{children}</ul>;
}
