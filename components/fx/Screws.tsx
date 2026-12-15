// 🪛 Cuatro tornillos en las esquinas para que una tarjeta parezca una placa
// atornillada. El padre necesita las clases `relative group`; al pasar el
// mouse, los tornillos giran (CSS puro, ver .screw en globals.css).
const ANGLES = [20, 75, -35, 110];

export function ScrewHead({ angle = 0, className = "" }: { angle?: number; className?: string }) {
  return (
    <span aria-hidden className={`screw ${className}`} style={{ ["--a" as string]: `${angle}deg` }}>
      <svg viewBox="0 0 12 12" className="h-full w-full">
        <circle cx="6" cy="6" r="5.4" fill="#d9dade" stroke="#8d919b" strokeWidth="0.8" />
        <circle cx="4.6" cy="4.4" r="2" fill="#fff" opacity="0.55" />
        <rect x="1.8" y="5.25" width="8.4" height="1.5" rx="0.5" fill="#53565f" />
        <rect x="5.25" y="1.8" width="1.5" height="8.4" rx="0.5" fill="#53565f" />
      </svg>
    </span>
  );
}

export default function CornerScrews({ inset = "0.55rem" }: { inset?: string }) {
  const pos = [
    { top: inset, left: inset },
    { top: inset, right: inset },
    { bottom: inset, left: inset },
    { bottom: inset, right: inset },
  ];
  return (
    <>
      {pos.map((p, i) => (
        <span key={i} className="pointer-events-none absolute h-3 w-3" style={p}>
          <ScrewHead angle={ANGLES[i]} className="h-3 w-3" />
        </span>
      ))}
    </>
  );
}
