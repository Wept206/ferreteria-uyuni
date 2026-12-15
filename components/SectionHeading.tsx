"use client";

import { motion } from "framer-motion";

// Sierra circular (SVG) generada por código: 18 dientes alrededor de un disco.
function SawBlade({ className = "" }: { className?: string }) {
  const teeth = 18;
  const pts: string[] = [];
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const a1 = ((i + 0.55) / teeth) * Math.PI * 2;
    pts.push(`${12 + Math.cos(a0) * 8.6},${12 + Math.sin(a0) * 8.6}`);
    pts.push(`${12 + Math.cos(a1) * 11.6},${12 + Math.sin(a1) * 11.6}`);
  }
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <polygon points={pts.join(" ")} fill="#8d919b" stroke="#53565f" strokeWidth="0.6" />
      <circle cx="12" cy="12" r="6.2" fill="#d9dade" />
      <circle cx="12" cy="12" r="2" fill="#f15a0f" />
    </svg>
  );
}

export default function SectionHeading({
  title,
  description,
  align = "left",
  tone = "light",
}: {
  title: string;
  description?: string;
  align?: "left" | "center";
  tone?: "light" | "dark";
}) {
  const center = align === "center";
  return (
    <div className={center ? "text-center" : "text-left"}>
      <h2
        className={`font-display text-3xl sm:text-4xl uppercase tracking-tight ${
          tone === "dark" ? "text-white" : "text-steel-900"
        }`}
      >
        {title}
      </h2>

      {/* Subrayado "cortado" por una sierra circular que pasa una vez */}
      <div aria-hidden className={`relative mt-3 h-6 w-28 ${center ? "mx-auto" : ""}`}>
        <motion.span
          className="hazard-stripes absolute left-0 top-1/2 block h-1.5 w-full origin-left -translate-y-1/2 rounded-full"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.9, ease: "easeInOut" }}
        />
        <motion.span
          className="absolute -left-3 top-0 block h-6 w-6"
          initial={{ x: 0, rotate: 0, opacity: 1 }}
          whileInView={{ x: 112, rotate: 1080, opacity: [1, 1, 0] }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.9, ease: "easeInOut", opacity: { times: [0, 0.8, 1], duration: 1.1 } }}
        >
          <SawBlade className="h-6 w-6" />
        </motion.span>
      </div>

      {description && (
        <p
          className={`mt-2 max-w-xl ${tone === "dark" ? "text-steel-300" : "text-steel-500"} ${
            center ? "mx-auto" : ""
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
