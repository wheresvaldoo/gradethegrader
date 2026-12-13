import Link from 'next/link';

/** The crest: a navy shield ruled in gold, an open book with a circled A on its right page, three stars. Then the wordmark. */
export function Crest({ className = 'h-11 w-auto' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 56" className={className} aria-hidden>
      <path d="M4 3.5H44V26C44 40 34.5 48.5 24 53C13.5 48.5 4 40 4 26Z" fill="#1a3080" stroke="#ffc72c" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M7.6 7H40.4V25.8C40.4 37.6 32.6 44.8 24 48.8C15.4 44.8 7.6 37.6 7.6 25.8Z" fill="none" stroke="#ffc72c" strokeWidth="0.7" opacity="0.7" />
      <path d="M10.5 15.5C15.5 13.4 20 14.4 23.3 17V32.4C20 30.2 15.5 29.7 10.5 31.4Z" fill="#fbf3df" />
      <path d="M37.5 15.5C32.5 13.4 28 14.4 24.7 17V32.4C28 30.2 32.5 29.7 37.5 31.4Z" fill="#fbf3df" />
      <path d="M13 19.2C16 18.3 18.6 18.6 21 19.8M13 22.4C16 21.5 18.6 21.8 21 23M13 25.6C16 24.7 18.6 25 21 26.2" stroke="#4a63bd" strokeWidth="0.9" fill="none" strokeLinecap="round" />
      <text x="31.2" y="27.4" textAnchor="middle" fontWeight="700" fontSize="11" fill="#122463" style={{ fontFamily: 'var(--font-hand)' }}>
        A
      </text>
      <path
        d="M35.2 19.3C32 17.4 27 18.4 26.7 22.8C26.4 27.2 30.6 29.4 33.6 28.3C36.6 27.2 37 22.6 34.4 20.2"
        pathLength={1}
        fill="none"
        stroke="#c99400"
        strokeWidth="1.3"
        strokeLinecap="round"
        className="pen-draw"
        style={{ animationDelay: '200ms' }}
      />
      <g fill="#ffc72c">
        <path d="M17 39.5l1 2 2.2.3-1.6 1.5.4 2.2-2-1.1-2 1.1.4-2.2-1.6-1.5 2.2-.3z" />
        <path d="M24 41.2l1 2 2.2.3-1.6 1.5.4 2.2-2-1.1-2 1.1.4-2.2-1.6-1.5 2.2-.3z" />
        <path d="M31 39.5l1 2 2.2.3-1.6 1.5.4 2.2-2-1.1-2 1.1.4-2.2-1.6-1.5 2.2-.3z" />
      </g>
    </svg>
  );
}

export default function Logo({ size = 'md' }: { size?: 'md' | 'sm' }) {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label="GradeTheGrader home">
      <Crest className={size === 'sm' ? 'h-10 w-auto' : 'h-11 w-auto transition-transform group-hover:-rotate-3'} />
      <span className={`font-serif font-bold leading-none tracking-[-0.01em] text-paper ${size === 'sm' ? 'text-[19px]' : 'text-[21px] sm:text-[23px]'}`}>
        Grade<i className="pr-[2px] font-semibold text-gold-400">the</i>Grader
      </span>
    </Link>
  );
}
