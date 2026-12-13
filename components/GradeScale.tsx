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

/** The key that explains how letter grades relate to star ratings. */
export default function GradeScale({ compact = false }: { compact?: boolean }) {
  return (
    <div className="text-sm">
      {!compact && <p className="mb-3 text-navy-700 dark:text-navy-100">Every rating is 1 to 5 stars. A TA’s grade is their average, converted like this:</p>}
      <ul>
        {WHOLE.map((g, i) => (
          <li key={g.letter} className="grid grid-cols-[36px_1fr_auto] items-center gap-3 border-b border-navy-900/10 py-2 last:border-0 dark:border-navy-600/60">
            <GradeMark letter={g.letter} size="sm" delay={300 + i * 140} />
            <Stars value={g.stars} size={15} />
            <span className="font-serif text-[15px] font-semibold uppercase tracking-[0.05em] text-navy-900 dark:text-paper">{g.label}</span>
          </li>
        ))}
      </ul>
      {!compact && (
        <>
          <p className="mb-2 mt-4 text-navy-700 dark:text-navy-100">Pluses and minuses fill the gaps between whole stars (average out of 5):</p>
          <div className="grid grid-cols-2 gap-x-6 gap-y-1 font-mono text-[14px] text-navy-700 sm:grid-cols-3 dark:text-navy-100">
            {GRADE_SCALE.map((g) => (
              <div key={g.letter} className="flex justify-between gap-2">
                <span className="font-bold text-navy-900 dark:text-gold-400">{g.letter}</span>
                <span>{g.min.toFixed(2)}–{g.max.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
