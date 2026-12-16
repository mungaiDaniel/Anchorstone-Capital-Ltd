/** Success mark: the circle draws, then the tick (CSS, ~0.8s; static under reduced motion). */
export function SuccessCheck({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" fill="none" strokeLinecap="round" strokeLinejoin="round" className={`size-12 text-brand ${className}`}>
      <circle cx="24" cy="24" r="21" stroke="currentColor" strokeWidth="2" pathLength="1" className="check-circle" />
      <path d="M14.5 24.5l6.5 6.5 12.5-13.5" stroke="currentColor" strokeWidth="2.5" pathLength="1" className="check-tick" />
    </svg>
  );
}
