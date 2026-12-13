import { CATEGORIES } from '@/lib/constants';
import type { TASummary } from '@/lib/types';
import { formatAvg } from '@/lib/format';
import GradeMark from './GradeMark';
import GradeRail from './GradeRail';

/** Subject rows: subject, cell-built grade, the shared F→A cell bar, and the score. */
export default function CategoryBars({ ta }: { ta: TASummary }) {
  return (
    <table className="w-full border-collapse text-sm">
      <thead>
        <tr className="caption text-left">
          <th className="pb-3 font-semibold">Subject</th>
          <th className="w-16 pb-3 text-center font-semibold">Grade</th>
          <th className="hidden pb-3 font-semibold sm:table-cell">On the F–A scale</th>
          <th className="w-24 pb-3 text-right font-semibold">Avg</th>
        </tr>
      </thead>
      <tbody>
        {CATEGORIES.map((c, i) => {
          const v = ta[c.avgKey];
          const start = 500 + i * 220;
          return (
            <tr key={c.key} className="border-t border-navy-900/10 dark:border-navy-600/60">
              <td className="py-3.5 pr-3">
                <div className="font-serif text-[17px] font-bold uppercase tracking-[0.03em] text-navy-900 dark:text-paper">{c.label}</div>
                <div className="text-[13px] text-navy-500 dark:text-navy-300">{c.hint}</div>
                <GradeRail value={v} delay={start} className="mt-2.5 sm:hidden" />
              </td>
              <td className="py-3.5 text-center">
                <GradeMark avg={v} size="sm" delay={start} />
              </td>
              <td className="hidden w-[40%] px-3 py-3.5 sm:table-cell">
                <GradeRail value={v} delay={start} showTicks={i === CATEGORIES.length - 1} />
              </td>
              <td className="py-3.5 text-right font-mono text-[15px] font-semibold text-navy-800 dark:text-paper">
                {formatAvg(v)}/5 <span className="text-[13px] font-medium text-navy-400 dark:text-navy-300">({ta.review_count})</span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
