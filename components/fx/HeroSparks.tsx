"use client";

import { useEffect, useRef, type ReactNode } from "react";

// ✨ Chispas de esmeril/soldadura para el hero.
// - Un clic (o toque) en cualquier parte del hero lanza un chorro de chispas.
// - Los elementos con el atributo `data-sparks` sueltan chispas mientras el
//   mouse está encima, como si fueran un disco de corte.
// Es un <canvas> que solo dibuja mientras hay chispas vivas (cero costo en reposo)
// y se desactiva por completo con prefers-reduced-motion.

type Spark = { x: number; y: number; vx: number; vy: number; life: number; max: number };

export default function HeroSparks({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = wrap.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const sparks: Spark[] = [];
    let raf = 0;
    let dpr = 1;
    let emitter: HTMLElement | null = null;
    let last = performance.now();

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = el.getBoundingClientRect();
      cv.width = Math.round(r.width * dpr);
      cv.height = Math.round(r.height * dpr);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    const spawn = (x: number, y: number, n: number, angle: number, spread: number, speed: number) => {
      for (let i = 0; i < n && sparks.length < 500; i++) {
        const a = angle + (Math.random() - 0.5) * spread;
        const s = speed * (0.4 + Math.random() * 0.8);
        const max = 0.35 + Math.random() * 0.55;
        sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: max, max });
      }
      start();
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (emitter) {
        const r = emitter.getBoundingClientRect();
        const h = el.getBoundingClientRect();
        spawn(r.right - h.left - 6, r.bottom - h.top - 4, 3, Math.PI * 0.2, 0.9, 520);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.life -= dt;
        if (p.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        p.vy += 900 * dt;
        p.vx *= 0.985;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const t = p.life / p.max; // 1 → 0
        const color = t > 0.7 ? "255,250,220" : t > 0.4 ? "255,200,90" : "241,90,15";
        ctx.strokeStyle = `rgba(${color},${Math.min(1, t * 1.6)})`;
        ctx.lineWidth = 1 + 1.6 * t;
        ctx.beginPath();
        ctx.moveTo(p.x - p.vx * 0.025, p.y - p.vy * 0.025);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
      ctx.globalCompositeOperation = "source-over";
      if (sparks.length || emitter) raf = requestAnimationFrame(tick);
      else raf = 0;
    };

    function start() {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    }

    const onDown = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      spawn(x, y, 34, -Math.PI / 2, Math.PI * 1.3, 620);
    };
    const onOver = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const t = (e.target as HTMLElement).closest<HTMLElement>("[data-sparks]");
      if (t && t !== emitter) {
        emitter = t;
        start();
      }
    };
    const onOut = (e: PointerEvent) => {
      if (!emitter) return;
      const to = e.relatedTarget as Node | null;
      if (!to || !emitter.contains(to)) emitter = null;
    };

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerover", onOver);
    el.addEventListener("pointerout", onOut);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerover", onOver);
      el.removeEventListener("pointerout", onOut);
    };
  }, []);

  return (
    <div ref={wrap} className={`relative ${className}`}>
      {children}
      <canvas
        ref={canvas}
        aria-hidden
        className="pointer-events-none absolute inset-0 z-20 h-full w-full"
      />
    </div>
  );
}
