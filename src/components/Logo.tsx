export function Logo({ size = 36 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="flex items-center justify-center rounded-xl bg-gold" style={{ width: size, height: size }}>
        <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24" fill="none" stroke="#1A1408" strokeWidth="2.4" aria-hidden="true">
          <path d="M5 18l6-6 4 4 6-8" />
          <path d="M15 8h6v6" />
        </svg>
      </span>
      <span className="font-display text-xl font-bold tracking-tight">Impulsa</span>
    </span>
  );
}
