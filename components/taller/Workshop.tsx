"use client";

import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Hand,
  Hammer,
  Drill,
  PaintbrushVertical,
  Magnet,
  BrickWall,
  Box,
  Pause,
  Play,
  Volume2,
  VolumeX,
  Trash2,
  ShoppingCart,
  Trophy,
  Lock,
  Orbit,
} from "lucide-react";
import { SawIcon, CrowbarIcon, PlankIcon, BeamIcon, WheelIcon, NutIcon } from "./ToolIcons";
import { ACHIEVEMENTS, STORAGE_KEY, type AchievementId } from "./achievements";
import type { GravityMode, ItemId, Stats, Workshop as Engine } from "./engine";

// Lista de herramientas/materiales para la barra lateral.
// `key` es el atajo de teclado; `hint` es la ayuda que aparece abajo del lienzo.
type Entry = { id: ItemId; label: string; key: string; Icon: ComponentType<{ size?: number | string; className?: string }>; hint: string };

const TOOLS: Entry[] = [
  { id: "mano", label: "Mano", key: "1", Icon: Hand, hint: "Arrastra cualquier pieza para moverla o lanzarla." },
  { id: "martillo", label: "Martillo", key: "2", Icon: Hammer, hint: "Clic donde se tocan dos piezas para clavarlas (unión rígida). Sobre una pieza suelta, la clavas a la pared." },
  { id: "taladro", label: "Taladro", key: "3", Icon: Drill, hint: "Mantén presionado donde se tocan dos piezas: el tornillo hace una bisagra que gira. En el centro de una rueda, le pone eje." },
  { id: "sierra", label: "Sierra", key: "4", Icon: SawIcon, hint: "Arrastra una línea que atraviese una pieza de lado a lado para cortarla." },
  { id: "brocha", label: "Brocha", key: "5", Icon: PaintbrushVertical, hint: "Pasa la brocha por encima de las piezas para pintarlas. Elige el color abajo." },
  { id: "iman", label: "Imán", key: "6", Icon: Magnet, hint: "Mantén presionado para atraer tuercas, pernos y vigas de metal." },
  { id: "barreta", label: "Barreta", key: "7", Icon: CrowbarIcon, hint: "Clic sobre una pieza para retirarla del banco." },
];

const MATERIALS: Entry[] = [
  { id: "tabla", label: "Tabla", key: "T", Icon: PlankIcon, hint: "Arrastra para dibujar una tabla del largo y ángulo que quieras (o haz clic para una estándar)." },
  { id: "viga", label: "Viga", key: "V", Icon: BeamIcon, hint: "Arrastra para dibujar una viga de metal (pesada, el imán la atrae)." },
  { id: "ladrillo", label: "Ladrillo", key: "L", Icon: BrickWall, hint: "Clic para poner un ladrillo. ¿Hasta dónde puedes apilar?" },
  { id: "caja", label: "Caja", key: "C", Icon: Box, hint: "Clic para poner una caja de madera." },
  { id: "rueda", label: "Rueda", key: "R", Icon: WheelIcon, hint: "Clic para poner una rueda. Atorníllala a una tabla para armar un carrito." },
  { id: "tuercas", label: "Tuercas", key: "N", Icon: NutIcon, hint: "Clic para soltar un puñado de tuercas, pernos y arandelas." },
];

const PAINT_NAMES: Record<string, string> = {
  "#f15a0f": "Naranja",
  "#2563eb": "Azul",
  "#dc2626": "Rojo",
  "#16a34a": "Verde",
  "#facc15": "Amarillo",
  "#f7f7f8": "Blanco",
  "#1b1c20": "Negro",
};

const GRAVITY_LABEL: Record<GravityMode, string> = { tierra: "Tierra", luna: "Luna", cero: "Cero G" };
const NEXT_GRAVITY: Record<GravityMode, GravityMode> = { tierra: "luna", luna: "cero", cero: "tierra" };

type Toast = { id: number; text: string; trophy?: boolean };

export default function Workshop() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [item, setItem] = useState<ItemId>("mano");
  const [paint, setPaint] = useState("#f15a0f");
  const [paused, setPaused] = useState(false);
  const [gravity, setGravity] = useState<GravityMode>("tierra");
  const [sound, setSound] = useState(true);
  const [stats, setStats] = useState<Stats>({ piezas: 0, clavos: 0, tornillos: 0, cortes: 0, altura: 0, record: 0 });
  const [unlocked, setUnlocked] = useState<string[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [height, setHeight] = useState(520);

  const pushToast = useCallback((text: string, trophy = false) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, text, trophy }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), trophy ? 3600 : 2600);
  }, []);

  // Carga el motor (matter-js) solo en esta página, en el navegador.
  useEffect(() => {
    let cancelled = false;
    let ro: ResizeObserver | null = null;
    let saved: string[] = [];
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      setUnlocked(saved);
      if (localStorage.getItem("taller-sonido") === "0") setSound(false);
    } catch {}

    import("./engine")
      .then(({ Workshop: WorkshopEngine }) => {
        if (cancelled || !canvasRef.current || !wrapRef.current) return;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const eng = new WorkshopEngine(
          canvasRef.current,
          {
            onStats: setStats,
            onToast: (m) => pushToast(m),
            onAchievement: (id: AchievementId) => {
              setUnlocked((u) => {
                const next = u.includes(id) ? u : [...u, id];
                try {
                  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
                } catch {}
                return next;
              });
              const a = ACHIEVEMENTS.find((x) => x.id === id);
              if (a) pushToast(`Reto cumplido: ${a.title}`, true);
            },
          },
          { reduced, unlocked: saved },
        );
        try {
          if (localStorage.getItem("taller-sonido") === "0") eng.sfx.setEnabled(false);
        } catch {}
        engineRef.current = eng;

        const fit = () => {
          const el = wrapRef.current;
          if (!el) return;
          const w = Math.round(el.clientWidth);
          const h =
            w < 640
              ? Math.round(Math.min(Math.max(window.innerHeight * 0.62, 400), 560))
              : Math.round(Math.min(Math.max(w * 0.56, 440), 640));
          setHeight(h);
          eng.resize(w, h);
        };
        fit();
        ro = new ResizeObserver(() => fit());
        ro.observe(wrapRef.current);
        eng.start();
        setReady(true);
      })
      .catch(() => setFailed(true));

    return () => {
      cancelled = true;
      ro?.disconnect();
      engineRef.current?.destroy();
      engineRef.current = null;
    };
  }, [pushToast]);

  const choose = useCallback((id: ItemId) => {
    setItem(id);
    engineRef.current?.setItem(id);
  }, []);

  const togglePause = useCallback(() => {
    setPaused((p) => {
      engineRef.current?.setPaused(!p);
      return !p;
    });
  }, []);

  const cycleGravity = useCallback(() => {
    setGravity((g) => {
      const n = NEXT_GRAVITY[g];
      engineRef.current?.setGravity(n);
      return n;
    });
  }, []);

  const toggleSound = useCallback(() => {
    setSound((s) => {
      engineRef.current?.sfx.setEnabled(!s);
      try {
        localStorage.setItem("taller-sonido", s ? "0" : "1");
      } catch {}
      return !s;
    });
  }, []);

  // Atajos de teclado
  useEffect(() => {
    const all = [...TOOLS, ...MATERIALS];
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || t.closest("input, textarea, select")) return;
      const k = e.key.toUpperCase();
      const entry = all.find((x) => x.key === k);
      if (entry) choose(entry.id);
      else if (k === "P") togglePause();
      else if (k === "G") cycleGravity();
      else if (k === "M") toggleSound();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [choose, togglePause, cycleGravity, toggleSound]);

  const current = [...TOOLS, ...MATERIALS].find((x) => x.id === item)!;

  const btn = (e: Entry) => {
    const active = e.id === item;
    return (
      <button
        key={e.id}
        type="button"
        onClick={() => choose(e.id)}
        aria-pressed={active}
        title={`${e.label} (${e.key})`}
        className={`group relative flex shrink-0 items-center gap-2 rounded-md border px-2.5 py-2 text-left text-sm font-medium transition-all lg:w-full ${
          active
            ? "border-brand-500 bg-brand-500 text-white shadow-md"
            : "border-steel-200 bg-white text-steel-700 hover:border-brand-300 hover:text-steel-900"
        }`}
      >
        <e.Icon size={18} className={`shrink-0 transition-transform ${active ? "" : "group-hover:-rotate-12"}`} />
        <span className="whitespace-nowrap">{e.label}</span>
        <kbd
          className={`ml-auto hidden rounded px-1 font-mono text-[10px] lg:inline ${
            active ? "bg-white/20 text-white" : "bg-steel-100 text-steel-400"
          }`}
        >
          {e.key}
        </kbd>
      </button>
    );
  };

  const ctrl = "inline-flex items-center gap-1.5 rounded-md border border-steel-200 bg-white px-3 py-2 text-sm font-medium text-steel-700 transition-colors hover:border-steel-400";

  return (
    <div className="section py-8 lg:py-10">
      {/* Encabezado */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-600">Minijuego · Sandbox</p>
          <h1 className="font-display text-3xl uppercase tracking-tight text-steel-900 sm:text-4xl">
            El Taller de Uyuni
          </h1>
          <p className="mt-1 max-w-xl text-sm text-steel-500">
            Elige una herramienta o un material y construye lo que quieras. Todo tiene física: lo que no clavas, se cae.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={ctrl} onClick={togglePause} title="Pausa (P)">
            {paused ? <Play size={16} /> : <Pause size={16} />} {paused ? "Seguir" : "Pausa"}
          </button>
          <button type="button" className={ctrl} onClick={cycleGravity} title="Gravedad (G)">
            <Orbit size={16} /> Gravedad: {GRAVITY_LABEL[gravity]}
          </button>
          <button type="button" className={ctrl} onClick={toggleSound} title="Sonido (M)" aria-pressed={sound}>
            {sound ? <Volume2 size={16} /> : <VolumeX size={16} />}
            <span className="sr-only sm:not-sr-only">{sound ? "Sonido" : "Silencio"}</span>
          </button>
          <button type="button" className={ctrl} onClick={() => engineRef.current?.buildCart()}>
            <ShoppingCart size={16} /> Armar carretilla
          </button>
          <button type="button" className={`${ctrl} hover:!border-red-400 hover:text-red-600`} onClick={() => engineRef.current?.clear()}>
            <Trash2 size={16} /> Limpiar
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[170px_1fr]">
        {/* Barra de herramientas: vertical en escritorio, deslizable en móvil */}
        <aside className="min-w-0">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-steel-400">Herramientas</p>
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
            {TOOLS.map(btn)}
          </div>
          <p className="mb-2 mt-4 text-[11px] font-semibold uppercase tracking-widest text-steel-400">Materiales</p>
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
            {MATERIALS.map(btn)}
          </div>
        </aside>

        <div className="min-w-0">
          {/* Lienzo */}
          <div
            ref={wrapRef}
            className="relative overflow-hidden rounded-xl border-4 border-steel-800 bg-steel-800 shadow-card"
            style={{ height }}
          >
            <canvas
              ref={canvasRef}
              aria-label="Banco de trabajo interactivo"
              role="img"
              className={`block touch-none select-none ${item === "mano" ? "cursor-grab" : "cursor-none"} [@media(pointer:coarse)]:cursor-auto`}
            />

            {/* Contadores */}
            <div className="pointer-events-none absolute right-2 top-2 flex flex-wrap justify-end gap-1.5 text-[11px] font-medium sm:right-3 sm:top-3">
              {[
                ["Piezas", stats.piezas],
                ["Clavos", stats.clavos],
                ["Tornillos", stats.tornillos],
                ["Cortes", stats.cortes],
              ].map(([k, v]) => (
                <span key={k} className="rounded bg-steel-900/80 px-2 py-1 text-steel-200 backdrop-blur">
                  {k} <b className="font-display text-amber-300">{v}</b>
                </span>
              ))}
            </div>

            {/* Avisos */}
            <div className="pointer-events-none absolute inset-x-0 top-12 flex flex-col items-center gap-2 px-4 sm:top-14">
              <AnimatePresence>
                {toasts.map((t) => (
                  <motion.div
                    key={t.id}
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8 }}
                    className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium shadow-lg ${
                      t.trophy ? "bg-amber-300 text-steel-900" : "bg-white text-steel-800"
                    }`}
                  >
                    {t.trophy && <Trophy size={16} />}
                    {t.text}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Pausa */}
            {paused && (
              <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-md bg-steel-900/85 px-5 py-3 font-display text-2xl uppercase tracking-widest text-white">
                Pausa
              </div>
            )}

            {/* Cargando */}
            {!ready && (
              <div className="absolute inset-0 flex items-center justify-center bg-steel-800 text-steel-300">
                {failed ? "No se pudo cargar el taller. Recarga la página." : "Armando el taller…"}
              </div>
            )}
          </div>

          {/* Ayuda de la herramienta actual + colores */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="flex items-start gap-2 text-sm text-steel-600">
              <current.Icon size={18} className="mt-0.5 shrink-0 text-brand-600" />
              <span>
                <b className="text-steel-900">{current.label}:</b> {current.hint}
              </span>
            </p>
            {item === "brocha" && (
              <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Color de pintura">
                {Object.entries(PAINT_NAMES).map(([c, name]) => (
                  <button
                    key={c}
                    type="button"
                    role="radio"
                    aria-checked={paint === c}
                    aria-label={name}
                    title={name}
                    onClick={() => {
                      setPaint(c);
                      engineRef.current?.setPaint(c);
                    }}
                    className={`h-7 w-7 rounded-full border-2 transition-transform ${
                      paint === c ? "scale-110 border-steel-900" : "border-white shadow"
                    }`}
                    style={{ background: c }}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Retos */}
          <section className="mt-8">
            <div className="flex items-end justify-between gap-3">
              <h2 className="flex items-center gap-2 font-display text-xl uppercase tracking-tight text-steel-900">
                <Trophy size={20} className="text-brand-500" /> Retos del taller
              </h2>
              <span className="text-sm text-steel-500">
                {unlocked.length}/{ACHIEVEMENTS.length} · Récord de altura{" "}
                <b className="text-steel-800">{stats.record.toFixed(2)} m</b>
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-steel-200">
              <motion.div
                className="hazard-stripes h-full"
                initial={false}
                animate={{ width: `${(unlocked.length / ACHIEVEMENTS.length) * 100}%` }}
                transition={{ type: "spring", stiffness: 120, damping: 20 }}
              />
            </div>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {ACHIEVEMENTS.map((a) => {
                const done = unlocked.includes(a.id);
                return (
                  <li
                    key={a.id}
                    className={`rounded-lg border p-3 transition-colors ${
                      done ? "border-amber-300 bg-amber-50" : "border-steel-200 bg-white"
                    }`}
                  >
                    <p className={`flex items-center gap-1.5 font-display uppercase tracking-tight ${done ? "text-steel-900" : "text-steel-500"}`}>
                      {done ? <Trophy size={15} className="text-amber-500" /> : <Lock size={14} />}
                      {a.title}
                    </p>
                    <p className="mt-1 text-xs text-steel-500">{a.desc}</p>
                  </li>
                );
              })}
            </ul>
          </section>

          <p className="mt-8 text-sm text-steel-500">
            ¿Te dieron ganas de construir de verdad?{" "}
            <Link href="/productos" className="font-medium text-brand-600 hover:underline">
              Mira nuestras herramientas
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
