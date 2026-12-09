import { MIN_REVIEWS_FOR_AVERAGE } from '@/lib/constants';
import { formatAvg, reviewCountLabel } from '@/lib/format';
import GradeMark from './GradeMark';
import Stars from './Stars';

/** Letter grade with its star equivalent and review count, or "Not enough reviews yet." below the threshold. */
export default function RatingBadge({ avg, count, size = 'md' }: { avg: number | null; count: number; size?: 'md' | 'lg' }) {
  if (avg == null || count < MIN_REVIEWS_FOR_AVERAGE) {
    return (
      <div className={size === 'lg' ? 'text-right' : ''}>
        <div className="font-pen text-xl font-semibold leading-tight text-navy-400 dark:text-navy-300">Incomplete</div>
        <div className="caption normal-case tracking-normal">Not enough reviews yet · {reviewCountLabel(count)}</div>
      </div>
    );
  }
  const big = size === 'lg';
  return (
    <div className={`flex items-center ${big ? 'gap-4' : 'gap-2.5'}`}>
      <GradeMark avg={avg} size={big ? 'lg' : 'md'} />
      <div className="leading-tight">
        <Stars value={avg} size={big ? 18 : 13} />
        <div className={`mt-0.5 font-mono ${big ? 'text-sm' : 'text-[11px]'} text-navy-600 dark:text-navy-200`}>
          {formatAvg(avg)}/5 · {reviewCountLabel(count)}
        </div>
      </div>
    </div>
  );
}
