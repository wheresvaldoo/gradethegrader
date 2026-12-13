import Link from 'next/link';
import { GLYPHS } from '@/lib/cells';

/** The mark: a G built from gold cells, struck by the one diagonal. Then the wordmark. */
export default function Logo({ size = 'md' }: { size?: 'md' | 'sm' }) {
  const rows = GLYPHS.G;
  let n = 0;
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label="GradeTheGrader home">
      <svg viewBox="0 0 64 70" className={size === 'sm' ? 'h-7 w-auto' : 'h-9 w-auto'} aria-hidden>
        {rows.flatMap((row, y) =>
          row.split('').map((ch, x) => {
            if (ch !== '#') return null;
            const i = n++;
            return (
              <rect key={`${x}-${y}`} className="cell-build fill-gold-400" style={{ animationDelay: `${i * 30}ms` }} x={x * 10 + 0.8} y={y * 10 + 0.8} width={8.4} height={8.4} />
            );
          }),
        )}
        <line x1="40" y1="68" x2="63" y2="22" stroke="currentColor" strokeWidth="3.2" className="slash-draw text-paper" style={{ ['--len' as string]: '52' }} />
      </svg>
      <span className="font-display text-[19px] font-bold uppercase leading-none tracking-[0.02em] text-paper sm:text-[21px]">
        Grade<span className="text-gold-400">the</span>Grader
      </span>
    </Link>
  );
}
