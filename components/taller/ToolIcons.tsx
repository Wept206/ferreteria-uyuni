// Íconos propios (24×24, trazo) para lo que lucide no trae.
type P = { size?: number | string; className?: string };
const base = (size: number | string) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
});

export function SawIcon({ size = 20, className }: P) {
  return (
    <svg {...base(size)} className={className}>
      <path d="M3 17 L15 7 h3 v4 L6 20 z" />
      <path d="M5 18.5l1-1.5M7.5 16.5l1-1.5M10 14.5l1-1.5M12.5 12.5l1-1.5" />
      <rect x="16" y="3" width="6" height="8" rx="2" />
    </svg>
  );
}

export function CrowbarIcon({ size = 20, className }: P) {
  return (
    <svg {...base(size)} className={className}>
      <path d="M5 20 C3 18 4 15 6.5 16 L19 4" />
      <path d="M19 4 l2 1" />
    </svg>
  );
}

export function PlankIcon({ size = 20, className }: P) {
  return (
    <svg {...base(size)} className={className}>
      <rect x="2" y="9" width="20" height="6" rx="1" />
      <path d="M6 12h5M13 12h4" strokeWidth="1.2" />
    </svg>
  );
}

export function BeamIcon({ size = 20, className }: P) {
  return (
    <svg {...base(size)} className={className}>
      <rect x="2" y="9.5" width="20" height="5" rx="1" />
      <circle cx="6" cy="12" r="0.8" fill="currentColor" />
      <circle cx="12" cy="12" r="0.8" fill="currentColor" />
      <circle cx="18" cy="12" r="0.8" fill="currentColor" />
    </svg>
  );
}

export function WheelIcon({ size = 20, className }: P) {
  return (
    <svg {...base(size)} className={className}>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M12 3v6.5M12 14.5V21M3 12h6.5M14.5 12H21" strokeWidth="1.4" />
    </svg>
  );
}

export function NutIcon({ size = 20, className }: P) {
  return (
    <svg {...base(size)} className={className}>
      <path d="M12 3 L19.8 7.5 V16.5 L12 21 L4.2 16.5 V7.5 Z" />
      <circle cx="12" cy="12" r="3.2" />
    </svg>
  );
}
