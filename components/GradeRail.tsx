/** One F→A scale shared by every average: a gold marker stroke along a ruled track. No average yet: a dashed empty track. */
export default function GradeRail({ value, showTicks = false, delay = 0, className = '' }: { value: number | null; showTicks?: boolean; delay?: number; className?: string }) {
  const pct = value == null ? 0 : ((Math.max(1, Math.min(5, value)) - 1) / 4) * 100;
  return (
    <div className={`w-full ${className}`} aria-hidden>
      <div
        className={`relative h-3 overflow-hidden rounded-[2px] border ${
          value == null ? 'border-dashed border-navy-900/30 dark:border-navy-400/60' : 'border-navy-900/20 bg-white/60 dark:border-navy-500/60 dark:bg-navy-950/60'
        }`}
      >
        {[25, 50, 75].map((t) => (
          <span key={t} className="absolute inset-y-0 w-px bg-navy-900/15 dark:bg-navy-400/30" style={{ left: `${t}%` }} />
        ))}
        {value != null && (
          <span
            className="rail-grow absolute inset-y-[1px] left-0 origin-left rounded-r-[3px] bg-gold-400/90 dark:bg-gold-400"
            style={{ width: `${pct}%`, animationDelay: `${delay}ms` }}
          />
        )}
      </div>
      {showTicks && (
        <div className="mt-1 grid grid-cols-5 font-hand text-[14px] font-bold text-navy-500 dark:text-navy-300">
          <span>F</span><span className="text-center">D</span><span className="text-center">C</span><span className="text-center">B</span><span className="text-right">A</span>
        </div>
      )}
    </div>
  );
}
