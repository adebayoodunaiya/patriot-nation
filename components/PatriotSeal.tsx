export function PatriotSeal({ size = 40, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label="The Patriot Nation seal"
    >
      <circle cx="32" cy="32" r="30" fill="#0F3D2E" stroke="#B8862E" strokeWidth="1.5" />
      <circle cx="32" cy="32" r="25" fill="none" stroke="#B8862E" strokeWidth="0.75" opacity="0.6" />
      <g stroke="#B8862E" strokeWidth="1.2" opacity="0.85">
        <line x1="32" y1="14" x2="32" y2="9" />
        <line x1="44" y1="18" x2="47.5" y2="14.5" />
        <line x1="20" y1="18" x2="16.5" y2="14.5" />
      </g>
      <path
        d="M32 18 L44 22 V33 C44 41 38.5 46.5 32 49 C25.5 46.5 20 41 20 33 V22 Z"
        fill="#FAF7EF"
        stroke="#B8862E"
        strokeWidth="1.25"
      />
      <path
        d="M32 26 L34.5 32 L41 32.5 L35.8 36.6 L37.5 43 L32 39.3 L26.5 43 L28.2 36.6 L23 32.5 L29.5 32 Z"
        fill="#1F7A4D"
      />
    </svg>
  );
}
