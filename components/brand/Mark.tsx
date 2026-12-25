/**
 * The logo: an M drawn in one stroke, like a rating chart, ending in a gold ball (D39). The line takes
 * the text colour around it; the ball is always gold.
 */
export function Mark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 60 48"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M7 41L19 12L30 30L42 9L52 34" stroke="currentColor" strokeWidth={7} />
      <circle cx={53} cy={40} r={6.5} fill="var(--gold)" />
    </svg>
  );
}
