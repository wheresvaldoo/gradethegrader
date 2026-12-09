import Link from 'next/link';
import type { TASummary } from '@/lib/types';
import RatingBadge from './RatingBadge';

export default function TACard({ ta }: { ta: TASummary }) {
  return (
    <Link
      href={`/ta/${ta.id}`}
      className="card group flex items-center justify-between gap-4 p-4 transition hover:-translate-y-0.5 hover:border-gold-400 hover:shadow-md"
    >
      <div className="min-w-0">
        <h3 className="truncate font-semibold text-navy-900 group-hover:text-navy-700 dark:text-white dark:group-hover:text-gold-300">
          {ta.name}
        </h3>
        <p className="truncate text-sm text-slate-500 dark:text-slate-400">{ta.department}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {ta.course_codes.slice(0, 4).map((c) => (
            <span key={c} className="chip">{c}</span>
          ))}
          {ta.course_codes.length > 4 && <span className="chip">+{ta.course_codes.length - 4}</span>}
        </div>
      </div>
      <div className="shrink-0">
        <RatingBadge avg={ta.avg_overall} count={ta.review_count} />
      </div>
    </Link>
  );
}
