import { gradeTone, letterGrade } from '@/lib/grades';

const SIZES = {
  sm: { box: 'h-9 w-11', text: 'text-[26px]', stroke: 2.2 },
  md: { box: 'h-12 w-14', text: 'text-[34px]', stroke: 2.2 },
  lg: { box: 'h-24 w-28', text: 'text-[64px]', stroke: 2.6 },
};

/** A letter grade written in red pen, with a hand-drawn circle around it. */
export default function GradeMark({ avg, size = 'md', className = '' }: { avg: number | null; size?: keyof typeof SIZES; className?: string }) {
  const letter = letterGrade(avg);
  const s = SIZES[size];
  if (!letter) return null;
  return (
    <span
      className={`relative inline-grid shrink-0 place-items-center ${s.box} ${gradeTone(letter)} ${className}`}
      role="img"
      aria-label={`Grade ${letter.replace('−', ' minus').replace('+', ' plus')}`}
    >
      <svg viewBox="0 0 100 80" className="absolute inset-0 h-full w-full" fill="none" aria-hidden>
        {/* Slightly open, overlapping loop, like a quick pen circle */}
        <path
          d="M78 14 C 62 3, 25 4, 11 22 C -2 40, 14 70, 47 73 C 80 76, 97 55, 90 33 C 86 20, 74 11, 58 9"
          stroke="currentColor"
          strokeWidth={s.stroke}
          strokeLinecap="round"
        />
      </svg>
      <span className={`relative -rotate-6 font-pen font-bold leading-none ${s.text}`}>{letter}</span>
    </span>
  );
}
