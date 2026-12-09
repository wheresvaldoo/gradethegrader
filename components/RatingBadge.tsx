import { MIN_REVIEWS_FOR_AVERAGE } from '@/lib/constants';
import { formatAvg, reviewCountLabel } from '@/lib/format';
import Stars from './Stars';

/** The average with its review count, or "Not enough reviews yet." under the threshold. */
export default function RatingBadge({ avg, count, size = 'md' }: { avg: number | null; count: number; size?: 'md' | 'lg' }) {
  if (avg == null || count < MIN_REVIEWS_FOR_AVERAGE) {
    return (
      <div className="text-sm">
        <div className="font-medium text-slate-500 dark:text-slate-400">Not enough reviews yet</div>
        <div className="text-xs text-slate-400">{reviewCountLabel(count)}</div>
      </div>
    );
  }
  const big = size === 'lg';
  return (
    <div className={`flex items-center ${big ? 'gap-4' : 'gap-3'}`}>
      <div
        className={`grid place-items-center rounded-xl bg-navy-800 font-extrabold tabular-nums text-gold-300 dark:bg-gold-400 dark:text-navy-950 ${
          big ? 'h-16 w-16 text-3xl' : 'h-11 w-11 text-lg'
        }`}
      >
        {formatAvg(avg)}
      </div>
      <div>
        <Stars value={avg} size={big ? 20 : 15} />
        <div className={`${big ? 'text-sm' : 'text-xs'} text-slate-500 dark:text-slate-400`}>{reviewCountLabel(count)}</div>
      </div>
    </div>
  );
}
