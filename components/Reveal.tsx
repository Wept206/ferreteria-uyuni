"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

// Envuelve cualquier sección/bloque para que aparezca con un
// fundido + deslizamiento sutil cuando entra en pantalla.
// Úsalo así: <Reveal><TuComponente /></Reveal>
// `delay` te permite escalonar varios elementos (ver ProductCard).
export default function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
