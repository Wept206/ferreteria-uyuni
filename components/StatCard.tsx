"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function StatCard({
  label,
  value,
  suffix = "",
}: {
  label: string;
  value: number;
  suffix?: string;
}) {
  const [display, setDisplay] = useState(0);

  // Anima el número desde 0 hasta `value` cuando el valor está disponible.
  useEffect(() => {
    let frame: number;
    const duration = 700;
    const start = performance.now();

    function tick(now: number) {
      const progress = Math.min((now - start) / duration, 1);
      setDisplay(Math.round(progress * value));
      if (progress < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-5"
    >
      <p className="text-sm text-steel-500">{label}</p>
      <p className="mt-1 font-display text-3xl text-steel-900">
        {display}
        {suffix}
      </p>
    </motion.div>
  );
}
