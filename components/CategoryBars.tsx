import { CATEGORIES } from '@/lib/constants';
import type { TASummary } from '@/lib/types';
import { formatAvg } from '@/lib/format';
import { letterGrade } from '@/lib/grades';

/** Report-card style subject rows: subject, letter grade, score, and a plain bar. */
export default function CategoryBars({ ta }: { ta: TASummary }) {
  return (
    <table className="w-full border-collapse text-sm">
      <thead>
        <tr className="caption text-left">
          <th className="pb-2 font-medium">Subject</th>
          <th className="w-14 pb-2 text-center font-medium">Grade</th>
          <th className="hidden pb-2 font-medium sm:table-cell" />
          <th className="w-24 pb-2 text-right font-medium">Avg</th>
        </tr>
      </thead>
      <tbody>
        {CATEGORIES.map((c) => {
          const v = ta[c.avgKey];
          return (
            <tr key={c.key} className="border-t border-navy-900/10 dark:border-paper/10">
              <td className="py-2.5 pr-3">
                <div className="font-semibold text-navy-900 dark:text-paper">{c.label}</div>
                <div className="text-xs text-navy-500 dark:text-navy-200">{c.hint}</div>
              </td>
              <td className="py-2.5 text-center font-pen text-3xl font-bold leading-none text-pen-600 dark:text-pen-400">{letterGrade(v)}</td>
              <td className="hidden w-1/3 py-2.5 sm:table-cell">
                <div className="h-1.5 bg-navy-900/10 dark:bg-paper/10">
                  <div className="h-full bg-navy-700 dark:bg-gold-400" style={{ width: `${((v ?? 0) / 5) * 100}%` }} />
                </div>
              </td>
              <td className="py-2.5 text-right font-mono text-xs text-navy-600 dark:text-navy-200">
                {formatAvg(v)}/5 <span className="text-navy-400">({ta.review_count})</span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
