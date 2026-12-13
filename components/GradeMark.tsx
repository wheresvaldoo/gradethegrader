import { letterGrade, spokenGrade } from '@/lib/grades';

// Box sizes keep a 5:4 aspect so the circle's stroke scales evenly.
const SIZES = {
  xs: { box: 'h-6 w-[30px]', text: 'text-[17px]', mod: 'text-[12px]', stroke: 7 },
  sm: { box: 'h-9 w-[45px]', text: 'text-[25px]', mod: 'text-[16px]', stroke: 6.5 },
  md: { box: 'h-12 w-[60px]', text: 'text-[33px]', mod: 'text-[20px]', stroke: 5.5 },
  lg: { box: 'h-24 w-[120px]', text: 'text-[64px]', mod: 'text-[36px]', stroke: 4.2 },
  xl: { box: 'h-[132px] w-[165px]', text: 'text-[90px]', mod: 'text-[48px]', stroke: 3.8 },
};

// Hand-drawn loops in a 100x80 box. Each starts at the upper right and ends past where it began,
// the way a pen overshoots when someone circles a grade quickly.
const LOOPS = [
  'M72 9C44 1 9 12 6 40C3 66 36 79 61 75C86 71 98 52 94 32C90 14 66 5 40 11',
  'M66 7C36 4 5 19 7 44C9 69 42 78 66 73C90 68 97 47 92 29C87 12 62 3 35 13',
  'M75 12C50 -1 11 9 5 37C-1 64 31 79 58 77C85 75 99 55 95 35C91 17 70 6 44 8',
];

/**
 * A letter grade written by hand and circled in gold marker.
 * The circle draws itself on load; `delay` offsets the start (ms) so a list circles in sequence.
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
  size?: keyof typeof SIZES;
  delay?: number;
  className?: string;
}) {
  const letter = given ?? letterGrade(avg ?? null);
  if (!letter) return null;
  const s = SIZES[size];
  const base = letter[0];
  const mod = letter.slice(1) === '+' ? '+' : letter.length > 1 ? '–' : '';
  const loop = LOOPS[(base.charCodeAt(0) + letter.length) % LOOPS.length];
  return (
    <span
      role="img"
      aria-label={`Grade ${spokenGrade(letter)}`}
      className={`relative inline-flex shrink-0 items-center justify-center ${s.box} ${className}`}
    >
      <svg viewBox="0 0 100 80" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
        <path
          d={loop}
          pathLength={1}
          fill="none"
          strokeWidth={s.stroke}
          strokeLinecap="round"
          className="pen-draw stroke-gold-500 dark:stroke-gold-400"
          style={{ animationDelay: `${delay}ms` }}
        />
      </svg>
      <span aria-hidden className={`relative -mt-[0.06em] font-hand font-bold leading-none text-navy-800 dark:text-paper ${s.text}`}>
        {base}
        {mod && <span className={`relative -top-[0.5em] ml-[0.02em] align-baseline ${s.mod}`}>{mod}</span>}
      </span>
    </span>
  );
}

/** Not enough reviews to grade yet: an INCOMPLETE rubber stamp where the circled grade would go. */
export function IncompleteMark({ size = 'md', delay = 0 }: { size?: 'sm' | 'md' | 'lg' | 'xl'; delay?: number }) {
  const box = { sm: 'h-9 w-[45px]', md: 'h-12 w-[60px]', lg: 'h-24 w-[120px]', xl: 'h-[132px] w-[165px]' }[size];
  const big = size === 'lg' || size === 'xl';
  return (
    <span className={`inline-flex shrink-0 items-center justify-center ${box}`} aria-hidden>
      <span
        className={`stamp-in inline-block border-2 border-current font-sans font-bold uppercase leading-none text-navy-500 dark:text-navy-200 ${
          big ? 'px-2 py-1.5 text-[17px] tracking-[0.14em] outline outline-1 outline-offset-2 outline-current' : 'px-1 py-0.5 text-[11px] tracking-[0.1em]'
        }`}
        style={{ animationDelay: `${delay}ms` }}
      >
        {big ? 'Incomplete' : 'Inc.'}
      </span>
    </span>
  );
}
