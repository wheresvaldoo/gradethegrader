import { GRADE_SCALE } from '@/lib/grades';
import Stars from './Stars';

/** The key that explains how letter grades relate to star ratings. */
export default function GradeScale({ compact = false }: { compact?: boolean }) {
  const whole = [
    { letter: 'A', stars: 5, label: 'Excellent' },
    { letter: 'B', stars: 4, label: 'Good' },
    { letter: 'C', stars: 3, label: 'Okay' },
    { letter: 'D', stars: 2, label: 'Weak' },
    { letter: 'F', stars: 1, label: 'Poor' },
  ];
  return (
    <div className="text-sm">
      <p className="mb-3 text-navy-700 dark:text-navy-100">
        Every rating is 1 to 5 stars. A TA’s grade is their average, converted like this:
      </p>
      <table className="w-full border-collapse">
        <thead>
          <tr className="caption text-left">
            <th className="border-b border-navy-900/20 pb-1.5 font-medium dark:border-paper/15">Grade</th>
            <th className="border-b border-navy-900/20 pb-1.5 font-medium dark:border-paper/15">Stars</th>
            <th className="border-b border-navy-900/20 pb-1.5 font-medium dark:border-paper/15">Means</th>
          </tr>
        </thead>
        <tbody>
          {whole.map((g) => (
            <tr key={g.letter} className="border-b border-dashed border-navy-900/10 last:border-0 dark:border-paper/10">
              <td className="py-1.5 font-pen text-2xl font-bold leading-none text-pen-600 dark:text-pen-400">{g.letter}</td>
              <td className="py-1.5"><Stars value={g.stars} size={14} /></td>
              <td className="py-1.5 text-navy-700 dark:text-navy-100">{g.label}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!compact && (
        <>
          <p className="mb-2 mt-4 text-navy-700 dark:text-navy-100">Pluses and minuses fill the gaps between whole stars (average out of 5):</p>
          <div className="grid grid-cols-2 gap-x-6 gap-y-1 font-mono text-xs text-navy-600 sm:grid-cols-3 dark:text-navy-200">
            {GRADE_SCALE.map((g) => (
              <div key={g.letter} className="flex justify-between gap-2">
                <span className="font-semibold text-pen-600 dark:text-pen-400">{g.letter}</span>
                <span>{g.min.toFixed(2)}–{g.max.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
