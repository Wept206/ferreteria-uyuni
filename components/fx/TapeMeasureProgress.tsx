"use client";

import { useRef } from "react";
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "framer-motion";

// 📏 Barra de progreso de lectura con forma de cinta métrica.
// La cinta "sale" del estuche a medida que bajas por la página y la
// etiqueta muestra cuántos metros llevas recorridos (1 m = 100 px de scroll).
export default function TapeMeasureProgress() {
  const { scrollYProgress, scrollY } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 24, mass: 0.3 });
  const x = useTransform(progress, (v) => `${(v - 1) * 100}%`);
  const opacity = useTransform(progress, [0, 0.015], [0, 1]);
  const label = useRef<HTMLSpanElement>(null);

  useMotionValueEvent(scrollY, "change", (y) => {
    if (label.current) label.current.textContent = `${(y / 100).toFixed(2)} m`;
  });

  return (
    <motion.div
      aria-hidden
      style={{ opacity }}
      className="pointer-events-none absolute inset-x-0 top-full h-[9px] overflow-visible"
    >
      {/* Estuche de la cinta */}
      <div className="absolute -top-[3px] left-0 z-10 flex h-[15px] w-7 items-center justify-center rounded-r-md bg-brand-500 shadow">
        <span className="h-1.5 w-1.5 rounded-full bg-white/80" />
      </div>
      <div className="absolute inset-0 overflow-hidden">
        <motion.div style={{ x }} className="tape-measure absolute inset-0">
          {/* Gancho metálico de la punta + lectura en metros */}
          <span className="absolute -right-[3px] top-0 h-[13px] w-[4px] rounded-b-sm bg-steel-500" />
        </motion.div>
      </div>
      <motion.span
        style={{ left: useTransform(progress, (v) => `calc(${v * 100}% - 3.25rem)`) }}
        className="absolute top-[11px] rounded bg-steel-900 px-1.5 py-0.5 font-display text-[10px] tracking-wide text-amber-300 shadow"
      >
        <span ref={label}>0.00 m</span>
      </motion.span>
    </motion.div>
  );
}
