const CELLS = 16; // 4 cells per letter step, F→A

/** One F→A scale shared by every average. The average fills whole cells; the ticks name the letters. */
export default function GradeRail({ value, showTicks = false, delay = 0, className = '' }: { value: number | null; showTicks?: boolean; delay?: number; className?: string }) {
  const filled = value == null ? 0 : Math.round(((Math.max(1, Math.min(5, value)) - 1) / 4) * CELLS);
  return (
    <div className={`w-full ${className}`} aria-hidden>
      <div className="grid grid-cols-[repeat(16,minmax(0,1fr))] gap-[3px]">
        {Array.from({ length: CELLS }, (_, i) => (
          <span
            key={i}
            className={`h-3 ${i < filled ? 'cell-build bg-gold-500 dark:bg-gold-400' : 'border border-navy-900/15 dark:border-navy-500/60'} ${i % 4 === 3 && i < CELLS - 1 ? 'mr-[3px]' : ''}`}
            style={i < filled ? { animationDelay: `${delay + i * 30}ms` } : undefined}
          />
        ))}
      </div>
      {showTicks && (
        <div className="mt-1 grid grid-cols-5 font-mono text-[12px] font-semibold text-navy-400 dark:text-navy-300">
          <span>F</span><span className="text-center">D</span><span className="text-center">C</span><span className="text-center">B</span><span className="text-right">A</span>
        </div>
      )}
    </div>
  );
}
