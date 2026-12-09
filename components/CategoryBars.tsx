import { CATEGORIES } from '@/lib/constants';
import type { TASummary } from '@/lib/types';
import { formatAvg } from '@/lib/format';

export default function CategoryBars({ ta }: { ta: TASummary }) {
  return (
    <div className="space-y-4">
      {CATEGORIES.map((c) => {
        const v = ta[c.avgKey];
        return (
          <div key={c.key}>
            <div className="mb-1.5 flex items-baseline justify-between text-sm">
              <span className="font-medium text-slate-700 dark:text-slate-200">{c.label}</span>
              <span className="tabular-nums text-slate-600 dark:text-slate-300">
                <span className="font-semibold text-navy-800 dark:text-gold-300">{formatAvg(v)}</span> / 5
                <span className="ml-1.5 text-xs text-slate-400">({ta.review_count})</span>
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-navy-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-navy-600 to-gold-400 transition-all"
                style={{ width: `${((v ?? 0) / 5) * 100}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
