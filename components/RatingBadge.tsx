import { MIN_REVIEWS_FOR_AVERAGE } from '@/lib/constants';
import { formatAvg, reviewCountLabel } from '@/lib/format';
import GradeMark, { IncompleteMark } from './GradeMark';
import Stars from './Stars';

/** Letter grade with its star equivalent and review count, or "Incomplete" below the threshold. */
export default function RatingBadge({ avg, count, size = 'md' }: { avg: number | null; count: number; size?: 'md' | 'lg' }) {
  const big = size === 'lg';
  if (avg == null || count < MIN_REVIEWS_FOR_AVERAGE) {
    return (
      <div className={`flex items-center ${big ? 'gap-4' : 'gap-3'}`}>
        <IncompleteMark size={big ? 'lg' : 'md'} />
        <div className="leading-tight">
          <div className={`font-serif font-bold uppercase tracking-[0.04em] text-navy-600 dark:text-navy-200 ${big ? 'text-xl' : 'text-base'}`}>Incomplete</div>
          <div className={`text-navy-500 dark:text-navy-300 ${big ? 'text-sm' : 'text-[13px]'}`}>Not enough reviews yet · {reviewCountLabel(count)}</div>
        </div>
      </div>
    );
  }
  return (
    <div className={`flex items-center ${big ? 'gap-4' : 'gap-3'}`}>
      <GradeMark avg={avg} size={big ? 'lg' : 'md'} />
      <div className="leading-tight">
        <Stars value={avg} size={big ? 18 : 14} />
        <div className={`mt-1 font-mono font-semibold ${big ? 'text-base' : 'text-[13px]'} text-navy-600 dark:text-navy-200`}>
          {formatAvg(avg)}/5 · {reviewCountLabel(count)}
        </div>
      </div>
    </div>
  );
}
