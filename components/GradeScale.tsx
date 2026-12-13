import { GRADE_SCALE } from '@/lib/grades';
import GradeMark from './GradeMark';
import Stars from './Stars';

const WHOLE = [
  { letter: 'A', stars: 5, label: 'Excellent' },
  { letter: 'B', stars: 4, label: 'Good' },
  { letter: 'C', stars: 3, label: 'Okay' },
  { letter: 'D', stars: 2, label: 'Weak' },
  { letter: 'F', stars: 1, label: 'Poor' },
];

/** The key that explains how letter grades relate to star ratings. `felt` renders it on a navy panel. */
export default function GradeScale({ compact = false, felt = false }: { compact?: boolean; felt?: boolean }) {
  const text = felt ? 'text-navy-100' : 'text-navy-700 dark:text-navy-100';
  const rule = felt ? 'border-paper/15' : 'border-navy-900/10 dark:border-paper/10';
  return (
    <div className="text-sm">
      {!felt && <p className={`mb-3 ${text}`}>Every rating is 1 to 5 stars. A TA’s grade is their average, converted like this:</p>}
      <ul>
        {WHOLE.map((g) => (
          <li key={g.letter} className={`grid grid-cols-[44px_1fr_auto] items-center gap-3 border-b py-1.5 last:border-0 ${rule}`}>
            <GradeMark letter={g.letter} size="sm" />
            <Stars value={g.stars} size={15} onDark={felt} />
            <span className={`font-serif text-[15px] font-semibold uppercase tracking-[0.05em] ${felt ? 'text-paper' : 'text-navy-800 dark:text-paper'}`}>{g.label}</span>
          </li>
        ))}
      </ul>
      {!compact && (
        <>
          <p className={`mb-2 mt-4 ${text}`}>Pluses and minuses fill the gaps between whole stars (average out of 5):</p>
          <div className={`grid grid-cols-2 gap-x-6 gap-y-1 font-mono text-[14px] sm:grid-cols-3 ${felt ? 'text-navy-100' : 'text-navy-600 dark:text-navy-200'}`}>
            {GRADE_SCALE.map((g) => (
              <div key={g.letter} className="flex justify-between gap-2">
                <span className={`font-bold ${felt ? 'text-gold-300' : 'text-navy-900 dark:text-gold-300'}`}>{g.letter}</span>
                <span>{g.min.toFixed(2)}–{g.max.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
