import { letterGrade } from '@/lib/grades';

const TICKS = [
  { at: 1, l: 'F' }, { at: 2, l: 'D' }, { at: 3, l: 'C' }, { at: 4, l: 'B' }, { at: 5, l: 'A' },
];

/** One F→A rail, shared by every average on the site, so all grades read on the same scale. */
export default function GradeRail({ value, showTicks = false, className = '' }: { value: number | null; showTicks?: boolean; className?: string }) {
  const pct = value == null ? 0 : ((Math.max(1, Math.min(5, value)) - 1) / 4) * 100;
  return (
    <div className={`w-full ${className}`} aria-hidden>
      <div className="relative h-2.5 bg-navy-900/10 dark:bg-paper/10">
        {TICKS.slice(1, -1).map((t) => (
          <span key={t.l} className="absolute inset-y-0 w-px bg-paper dark:bg-navy-900" style={{ left: `${((t.at - 1) / 4) * 100}%` }} />
        ))}
        {value != null && (
          <>
            <div className="absolute inset-y-0 left-0 bg-navy-700 dark:bg-gold-400" style={{ width: `${pct}%` }} />
            <span
              className="absolute -top-1 h-[18px] w-[5px] -translate-x-1/2 bg-gold-400 ring-2 ring-navy-900 dark:ring-paper"
              style={{ left: `${pct}%` }}
              title={letterGrade(value) ?? undefined}
            />
          </>
        )}
      </div>
      {showTicks && (
        <div className="relative mt-1 h-4 font-mono text-[12px] font-semibold text-navy-400 dark:text-navy-300">
          {TICKS.map((t) => (
            <span key={t.l} className="absolute -translate-x-1/2 first:translate-x-0 last:-translate-x-full" style={{ left: `${((t.at - 1) / 4) * 100}%` }}>
              {t.l}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
