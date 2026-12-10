export default function Logo({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="11" fill="none" stroke="#f97316" strokeWidth="3" strokeDasharray="52 17" strokeLinecap="round" />
      <circle cx="16" cy="16" r="3" fill="#fb923c" />
    </svg>
  )
}
