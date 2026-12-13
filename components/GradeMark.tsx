import { gradeCells } from '@/lib/cells';
import { letterGrade, spokenGrade } from '@/lib/grades';

const HEIGHTS = { xs: 'h-6', sm: 'h-9', md: 'h-12', lg: 'h-24', xl: 'h-[132px]' };
const UNIT = 10; // cell pitch in SVG units
const GAP = 1.6;

/**
 * A letter grade built from gold cells on its construction grid.
 * The filled cells assemble one at a time; `delay` offsets the start (ms) so a list builds in sequence.
 */
export default function GradeMark({
  avg,
  letter: given,
  size = 'md',
  delay = 0,
  className = '',
}: {
  avg?: number | null;
  letter?: string;
  size?: keyof typeof HEIGHTS;
  delay?: number;
  className?: string;
}) {
  const letter = given ?? letterGrade(avg ?? null);
  if (!letter) return null;
  const { cells, cols, rows } = gradeCells(letter);
  const showGrid = size !== 'xs' && size !== 'sm';
  let n = 0;
  return (
    <svg
      viewBox={`0 0 ${cols * UNIT} ${rows * UNIT}`}
      className={`inline-block w-auto shrink-0 ${HEIGHTS[size]} ${className}`}
      role="img"
      aria-label={`Grade ${spokenGrade(letter)}`}
    >
      {showGrid &&
        cells.map((c) => (
          <rect
            key={`g${c.x}-${c.y}`}
            x={c.x * UNIT + GAP / 2}
            y={c.y * UNIT + GAP / 2}
            width={UNIT - GAP}
            height={UNIT - GAP}
            fill="none"
            stroke="currentColor"
            strokeOpacity={0.16}
            strokeWidth={0.8}
          />
        ))}
      {cells.map((c) => {
        if (!c.on) return null;
        const i = n++;
        return (
          <rect
            key={`c${c.x}-${c.y}`}
            className="cell-build fill-gold-400 stroke-navy-900 dark:stroke-transparent"
            strokeWidth={0.9}
            style={{ animationDelay: `${delay + i * 24}ms` }}
            x={c.x * UNIT + GAP / 2}
            y={c.y * UNIT + GAP / 2}
            width={UNIT - GAP}
            height={UNIT - GAP}
          />
        );
      })}
    </svg>
  );
}

/** The unbuilt state: the construction grid with no cells filled, marked INC. */
export function IncompleteMark({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' | 'xl' }) {
  const h = { sm: 'h-9', md: 'h-12', lg: 'h-24', xl: 'h-[132px]' }[size];
  const cells = Array.from({ length: 35 }, (_, i) => ({ x: i % 5, y: Math.floor(i / 5) }));
  return (
    <span className={`relative inline-grid shrink-0 place-items-center text-navy-400 dark:text-navy-300 ${h}`} aria-hidden>
      <svg viewBox="0 0 50 70" className="h-full w-auto">
        {cells.map((c) => (
          <rect key={`${c.x}-${c.y}`} x={c.x * 10 + 0.8} y={c.y * 10 + 0.8} width={8.4} height={8.4} fill="none" stroke="currentColor" strokeOpacity={0.45} strokeWidth={0.8} strokeDasharray="2 1.6" />
        ))}
      </svg>
      <span className="absolute bg-cream px-1 font-mono text-[12px] font-bold uppercase tracking-[0.08em] text-navy-600 dark:bg-navy-900 dark:text-navy-200">Inc.</span>
    </span>
  );
}
