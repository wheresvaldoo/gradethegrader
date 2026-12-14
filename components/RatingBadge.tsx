import { MIN_REVIEWS_FOR_AVERAGE } from '@/lib/constants';
import { formatAvg, reviewCountLabel } from '@/lib/format';
import GradeMark, { IncompleteMark } from './GradeMark';
import Stars from './Stars';

/** Handwritten, circled letter grade with its star equivalent and review count, or "Incomplete" below the threshold. */
export default function RatingBadge({
  avg,
  count,
  size = 'md',
  delay = 0,
  stacked = false,
}: {
  avg: number | null;
  count: number;
  size?: 'md' | 'lg' | 'xl';
  delay?: number;
  /** Put the stars and count under the grade instead of beside it. */
  stacked?: boolean;
}) {
  const big = size !== 'md';
  const wrap = stacked ? 'flex flex-row items-center gap-4 sm:flex-col sm:items-center sm:gap-2 sm:text-center' : `flex items-center ${big ? 'gap-5' : 'gap-3'}`;
  if (avg == null || count < MIN_REVIEWS_FOR_AVERAGE) {
    return (
      <div className={wrap}>
        <IncompleteMark size={size} delay={delay} />
        <div className="leading-tight">
          {!big && <div className="font-serif text-base font-bold text-navy-700 dark:text-navy-100">Incomplete</div>}
          <div className={`text-navy-500 dark:text-navy-300 ${big ? 'text-sm' : 'text-[13px]'}`}>Not enough reviews yet · {reviewCountLabel(count)}</div>
        </div>
      </div>
    );
  }
  return (
    <div className={wrap}>
      <GradeMark avg={avg} size={size} delay={delay} />
      <div className="leading-tight">
        <Stars value={avg} size={big ? 20 : 14} className={stacked ? 'sm:justify-center' : ''} />
        <div className={`mt-1.5 font-sans font-semibold sm:whitespace-nowrap ${big ? 'text-lg' : 'text-[13px]'} text-navy-700 dark:text-navy-100`}>
          {formatAvg(avg)}/5 · {reviewCountLabel(count)}
        </div>
      </div>
    </div>
  );
}
