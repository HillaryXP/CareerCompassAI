export default function BrandMark({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className="brand-mark" fill="none">
      <circle cx="32" cy="32" r="30" stroke="var(--gold-500)" strokeWidth="1.5" opacity="0.4" />
      <path
        d="M32 8 L38.5 27.5 L58 32 L38.5 36.5 L32 56 L25.5 36.5 L6 32 L25.5 27.5 Z"
        fill="url(#ccGrad)"
      />
      <circle cx="32" cy="32" r="3.5" fill="var(--ink-900)" />
      <defs>
        <linearGradient id="ccGrad" x1="6" y1="8" x2="58" y2="56" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFD98E" />
          <stop offset="1" stopColor="#F5A524" />
        </linearGradient>
      </defs>
    </svg>
  );
}
