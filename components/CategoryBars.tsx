import { CATEGORIES } from '@/lib/constants';
import type { TASummary } from '@/lib/types';
import { formatAvg } from '@/lib/format';
import GradeMark from './GradeMark';
import GradeRail from './GradeRail';

/** Report-card subject rows: subject, patch grade, the shared F→A rail, and the score. */
export default function CategoryBars({ ta }: { ta: TASummary }) {
  return (
    <table className="w-full border-collapse text-sm">
      <thead>
        <tr className="caption text-left">
          <th className="pb-2 font-semibold">Subject</th>
          <th className="w-16 pb-2 text-center font-semibold">Grade</th>
          <th className="hidden pb-2 font-semibold sm:table-cell">On the scale</th>
          <th className="w-24 pb-2 text-right font-semibold">Avg</th>
        </tr>
      </thead>
      <tbody>
        {CATEGORIES.map((c, i) => {
          const v = ta[c.avgKey];
          return (
            <tr key={c.key} className="border-t border-navy-900/10 dark:border-paper/10">
              <td className="py-3 pr-3">
                <div className="font-serif text-[17px] font-bold uppercase tracking-[0.04em] text-navy-900 dark:text-paper">{c.label}</div>
                <div className="text-[13px] text-navy-500 dark:text-navy-200">{c.hint}</div>
                <GradeRail value={v} className="mt-2 sm:hidden" />
              </td>
              <td className="py-3 text-center">
                <GradeMark avg={v} size="sm" />
              </td>
              <td className="hidden w-[38%] px-2 py-3 sm:table-cell">
                <GradeRail value={v} showTicks={i === CATEGORIES.length - 1} />
              </td>
              <td className="py-3 text-right font-mono text-[14px] font-semibold text-navy-700 dark:text-navy-100">
                {formatAvg(v)}/5 <span className="font-medium text-navy-400">({ta.review_count})</span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
