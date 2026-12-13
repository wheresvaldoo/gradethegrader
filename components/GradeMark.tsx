import { useId } from 'react';
import { letterGrade, spokenGrade } from '@/lib/grades';

const HEIGHTS = { xs: 'h-7', sm: 'h-10', md: 'h-12', lg: 'h-[88px]', xl: 'h-28' };

/**
 * A letter grade as a sewn chenille varsity letter: fuzzy gold body,
 * white felt border, navy outer border, and a running stitch between them.
 */
export default function GradeMark({
  avg,
  letter: given,
  size = 'md',
  className = '',
}: {
  avg?: number | null;
  letter?: string;
  size?: keyof typeof HEIGHTS;
  className?: string;
}) {
  const id = useId().replace(/:/g, '');
  const letter = given ?? letterGrade(avg ?? null);
  if (!letter) return null;
  const base = letter[0];
  const mod = letter.slice(1);
  const width = mod ? 150 : 104;

  const glyphs = (props: React.SVGProps<SVGGElement>) => (
    <g {...props}>
      <text x="52" y="88" textAnchor="middle" fontSize="92">{base}</text>
      {mod && <text x="120" y="56" textAnchor="middle" fontSize="60">{mod === '−' ? '–' : mod}</text>}
    </g>
  );

  return (
    <svg
      viewBox={`0 0 ${width} 104`}
      className={`inline-block w-auto shrink-0 overflow-visible ${HEIGHTS[size]} ${className}`}
      role="img"
      aria-label={`Grade ${spokenGrade(letter)}`}
      style={{ fontFamily: 'var(--font-display)' }}
    >
      <defs>
        <filter id={`fuzz-${id}`} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" result="d" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.32  0 0 0 0 0.02  0 0 0 0.55 0" result="g" />
          <feComposite in="g" in2="d" operator="in" result="gi" />
          <feMerge><feMergeNode in="d" /><feMergeNode in="gi" /></feMerge>
        </filter>
      </defs>
      {glyphs({ fill: '#111b31', stroke: '#111b31', strokeWidth: 17, strokeLinejoin: 'round' })}
      {glyphs({ fill: '#f7f8fb', stroke: '#f7f8fb', strokeWidth: 9, strokeLinejoin: 'round' })}
      {glyphs({ fill: 'none', stroke: '#7d5a0c', strokeWidth: 1.6, strokeDasharray: '3.2 2.4', strokeLinejoin: 'round' })}
      {glyphs({ fill: '#e9b632', filter: `url(#fuzz-${id})` })}
    </svg>
  );
}

/** The unearned state: an empty stitched outline where the patch will go. */
export function IncompleteMark({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const box = size === 'lg' ? 'h-[88px] w-[88px] text-[13px]' : size === 'sm' ? 'h-10 w-10 text-[9px]' : 'h-12 w-12 text-[10px]';
  return (
    <span
      className={`stitch inline-grid shrink-0 place-items-center rounded-[6px] text-navy-400 dark:text-navy-300 ${box}`}
      aria-hidden
    >
      <span className="font-mono font-semibold uppercase leading-none tracking-[0.08em]">Inc.</span>
    </span>
  );
}
