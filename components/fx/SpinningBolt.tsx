"use client";

import { motion, useScroll, useTransform } from "framer-motion";

// 🔩 Perno y tuerca decorativos que giran al hacer scroll (como si los
// estuvieras ajustando con la llave). Puro SVG, sin imágenes.
export function BoltHead({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeWidth="6" />
      <circle cx="100" cy="100" r="84" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3 7" />
      <polygon
        points="100,22 167.5,61 167.5,139 100,178 32.5,139 32.5,61"
        fill="currentColor"
        fillOpacity="0.35"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <circle cx="100" cy="100" r="58" fill="none" stroke="currentColor" strokeWidth="3" />
      <text
        x="100"
        y="112"
        textAnchor="middle"
        fontSize="34"
        fontWeight="700"
        fill="currentColor"
        style={{ fontFamily: "var(--font-oswald)" }}
      >
        8.8
      </text>
    </svg>
  );
}

export function Nut({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      <polygon
        points="100,10 178,55 178,145 100,190 22,145 22,55"
        fill="currentColor"
        fillOpacity="0.3"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <circle cx="100" cy="100" r="44" fill="none" stroke="currentColor" strokeWidth="6" />
      <circle cx="100" cy="100" r="34" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
    </svg>
  );
}

export default function SpinningBolt() {
  const { scrollY } = useScroll();
  const rotate = useTransform(scrollY, [0, 900], [0, 300]);
  const rotateBack = useTransform(scrollY, [0, 900], [0, -420]);
  const y = useTransform(scrollY, [0, 900], [0, 120]);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div
        style={{ rotate, y }}
        className="absolute -right-28 -top-24 h-[440px] w-[440px] text-steel-900/[0.07]"
      >
        <BoltHead className="h-full w-full" />
      </motion.div>
      <motion.div
        style={{ rotate: rotateBack }}
        className="absolute -bottom-16 -left-14 h-56 w-56 text-brand-500/[0.12]"
      >
        <Nut className="h-full w-full" />
      </motion.div>
    </div>
  );
}
