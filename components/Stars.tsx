/** Read-only gold stars, supports fractional values. */
export default function Stars({ value, size = 16, className = '', onDark = false }: { value: number | null; size?: number; className?: string; onDark?: boolean }) {
  const v = Math.max(0, Math.min(5, value ?? 0));
  return (
    <span className={`inline-flex items-center gap-px ${className}`} role="img" aria-label={value == null ? 'No rating' : `${v.toFixed(1)} out of 5 stars`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, v - i)) * 100;
        return (
          <span key={i} className="relative inline-block" style={{ width: size, height: size }}>
            <StarSvg size={size} className={`absolute inset-0 ${onDark ? 'text-paper/20' : 'text-navy-900/15 dark:text-paper/15'}`} />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill}%` }}>
              <StarSvg size={size} className={onDark ? 'text-gold-400' : 'text-gold-500 dark:text-gold-400'} />
            </span>
          </span>
        );
      })}
    </span>
  );
}

export function StarSvg({ size, className }: { size: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z" />
    </svg>
  );
}
