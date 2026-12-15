"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

// Hace que todas las animaciones de Framer Motion respeten la preferencia
// del sistema "reducir movimiento" (prefers-reduced-motion).
export default function Providers({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
