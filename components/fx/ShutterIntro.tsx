"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { siteConfig } from "@/lib/site-config";

// 🔒 Intro de "persiana metálica": al entrar al inicio, la cortina del local
// se destraba y sube enrollándose. Solo se ve una vez por sesión, se puede
// saltar con un clic y no aparece si el sistema pide reducir movimiento
// (ver el script en app/layout.tsx que marca <html data-shutter="skip">).
export default function ShutterIntro() {
  const [phase, setPhase] = useState<"closed" | "unlock" | "open" | "done">("closed");

  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.shutter === "skip") {
      setPhase("done");
      return;
    }
    try {
      sessionStorage.setItem("shutter-seen", "1");
    } catch {}
    const t1 = window.setTimeout(() => setPhase("unlock"), 280);
    const t2 = window.setTimeout(() => setPhase("open"), 780);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  if (phase === "done") return null;

  const finish = () => {
    document.documentElement.dataset.shutter = "skip";
    setPhase("done");
  };

  return (
    <motion.div
      aria-hidden
      onClick={() => setPhase("open")}
      initial={{ y: 0 }}
      animate={phase === "open" ? { y: "-102%" } : { y: 0 }}
      transition={{ duration: 0.8, ease: [0.7, 0, 0.2, 1] }}
      onAnimationComplete={() => phase === "open" && finish()}
      className="shutter-intro fixed inset-0 z-[100] flex cursor-pointer items-center justify-center"
    >
      <div className="shutter-slats absolute inset-0" />
      {/* Riel inferior con la manija */}
      <div className="absolute inset-x-0 bottom-0 h-7 bg-steel-800 shadow-[0_-4px_12px_rgba(0,0,0,0.35)]">
        <div className="hazard-stripes absolute inset-x-0 top-0 h-1.5" />
        <div className="absolute left-1/2 top-2.5 h-2 w-24 -translate-x-1/2 rounded-full bg-steel-500" />
      </div>

      {/* Cartel + candado */}
      <div className="relative flex flex-col items-center">
        <motion.svg
          width="64"
          height="78"
          viewBox="0 0 64 78"
          className="drop-shadow-lg"
          animate={phase === "closed" ? { rotate: 0 } : { rotate: [0, -8, 6, 0] }}
          transition={{ duration: 0.4 }}
        >
          <motion.path
            d="M16 34 V22 a16 16 0 0 1 32 0 V34"
            fill="none"
            stroke="#b7b9c0"
            strokeWidth="7"
            strokeLinecap="round"
            animate={phase === "closed" ? { y: 0 } : { y: -10 }}
            transition={{ type: "spring", stiffness: 300, damping: 12 }}
          />
          <rect x="6" y="32" width="52" height="42" rx="8" fill="#f15a0f" />
          <rect x="6" y="32" width="52" height="8" rx="4" fill="#fb7a2e" />
          <circle cx="32" cy="52" r="5" fill="#1b1c20" />
          <rect x="30" y="54" width="4" height="10" rx="2" fill="#1b1c20" />
        </motion.svg>
        <div className="mt-4 rounded-md border-2 border-steel-900 bg-white px-5 py-2 text-center shadow-xl">
          <p className="font-display text-xl uppercase tracking-tight text-steel-900">
            {siteConfig.name}
          </p>
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-brand-600">
            {phase === "closed" ? "Abriendo el local…" : "¡Abierto!"}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
