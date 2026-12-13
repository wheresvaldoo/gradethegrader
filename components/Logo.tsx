import Link from 'next/link';

/** The mark: a handwritten G circled in gold marker, then the printed wordmark with "the" written in. */
export default function Logo({ size = 'md' }: { size?: 'md' | 'sm' }) {
  return (
    <Link href="/" className="group flex items-center gap-2" aria-label="GradeTheGrader home">
      <span className={`relative inline-flex shrink-0 items-center justify-center ${size === 'sm' ? 'h-8 w-10' : 'h-10 w-[50px]'}`} aria-hidden>
        <svg viewBox="0 0 100 80" className="absolute inset-0 h-full w-full overflow-visible">
          <path
            d="M72 9C44 1 9 12 6 40C3 66 36 79 61 75C86 71 98 52 94 32C90 14 66 5 40 11"
            pathLength={1}
            fill="none"
            strokeWidth={7}
            strokeLinecap="round"
            className="pen-draw stroke-gold-400"
          />
        </svg>
        <span className={`relative font-hand font-bold leading-none text-paper ${size === 'sm' ? 'text-[22px]' : 'text-[27px]'}`}>G</span>
      </span>
      <span className={`font-serif font-bold leading-none tracking-[-0.01em] text-paper ${size === 'sm' ? 'text-[19px]' : 'text-[21px] sm:text-[23px]'}`}>
        Grade<span className="mx-[1px] font-hand text-[0.95em] font-bold text-gold-400">the</span>Grader
      </span>
    </Link>
  );
}
