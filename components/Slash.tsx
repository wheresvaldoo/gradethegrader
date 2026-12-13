/** The one diagonal: the only off-grid mark in the system. */
export default function Slash({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden>
      <line x1="1" y1="15" x2="15" y2="1" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}
