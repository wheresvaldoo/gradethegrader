import Link from 'next/link';
import type { TASummary } from '@/lib/types';
import RatingBadge from './RatingBadge';

/** One TA as a row on a roster. Use inside <TAList>. */
export default function TACard({ ta }: { ta: TASummary }) {
  return (
    <li>
      <Link
        href={`/ta/${ta.id}`}
        className="group grid grid-cols-[1fr_auto] items-center gap-4 border-b border-navy-900/10 bg-white px-3 py-3.5 transition-colors hover:bg-gold-50 sm:px-4 dark:border-paper/10 dark:bg-navy-900 dark:hover:bg-navy-800"
      >
        <div className="min-w-0">
          <div className="truncate font-serif text-xl font-bold uppercase tracking-[0.03em] text-navy-900 group-hover:underline group-hover:decoration-gold-500 group-hover:decoration-2 group-hover:underline-offset-4 dark:text-paper">
            {ta.name}
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-navy-600 dark:text-navy-200">
            <span>{ta.department}</span>
            {ta.course_codes.slice(0, 4).map((c) => (
              <span key={c} className="chip">{c}</span>
            ))}
            {ta.course_codes.length > 4 && <span className="chip">+{ta.course_codes.length - 4}</span>}
          </div>
        </div>
        <RatingBadge avg={ta.avg_overall} count={ta.review_count} />
      </Link>
    </li>
  );
}

export function TAList({ children }: { children: React.ReactNode }) {
  return <ul className="border-t-[3px] border-navy-800 dark:border-gold-400">{children}</ul>;
}
