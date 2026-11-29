export function Logo({ size = 28 }: { size?: number }) {
  return (
    <span className="logo" style={{ fontSize: size * 0.72 }}>
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <linearGradient id="lg-strmu" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FF3D6E" />
            <stop offset="0.55" stopColor="#FF6A2B" />
            <stop offset="1" stopColor="#FFB627" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill="url(#lg-strmu)" />
        <path d="M18 16 v20 a14 14 0 0 0 28 0 v-20" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
        <path d="M28 27 L40 34.5 L28 42 Z" fill="#fff" />
      </svg>
      <span className="logo-word">
        STRM<b>U</b>
      </span>
    </span>
  );
}
