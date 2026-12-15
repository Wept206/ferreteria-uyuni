import Link from "next/link";
import { Hammer, Drill, Magnet, PaintbrushVertical } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import Reveal from "@/components/Reveal";

// 🧰 Sección del inicio que invita al minijuego /taller.
// La escena de la derecha es un SVG animado solo con CSS (ver globals.css).
const FEATURES = [
  { icon: Hammer, text: "Clava piezas con el martillo" },
  { icon: Drill, text: "Atornilla bisagras y ruedas" },
  { icon: Magnet, text: "Atrae tuercas con el imán" },
  { icon: PaintbrushVertical, text: "Corta, pinta y construye" },
];

function WorkbenchScene() {
  return (
    <svg viewBox="0 0 360 240" className="h-auto w-full" aria-hidden>
      {/* banco */}
      <rect x="10" y="180" width="340" height="18" rx="3" fill="#8c5a2b" />
      <rect x="10" y="180" width="340" height="5" rx="2" fill="#a8703b" />
      <rect x="30" y="198" width="14" height="40" fill="#5f3d1d" />
      <rect x="316" y="198" width="14" height="40" fill="#5f3d1d" />

      {/* tabla + clavo + martillo */}
      <rect x="40" y="150" width="140" height="30" rx="2" fill="#c98a4b" />
      <path d="M48 160h120M52 170h110" stroke="#a86d33" strokeWidth="2" opacity="0.7" />
      <g className="anim-nail">
        <rect x="104" y="118" width="4" height="34" fill="#b7b9c0" />
        <rect x="99" y="115" width="14" height="5" rx="2" fill="#8d919b" />
      </g>
      <circle className="anim-impact" cx="106" cy="114" r="14" fill="none" stroke="#fcd34d" strokeWidth="3" />
      <g className="anim-hammer">
        <rect x="46" y="91" width="62" height="8" rx="4" fill="#f15a0f" />
        <rect x="46" y="91" width="20" height="8" rx="4" fill="#1b1c20" />
        <rect x="96" y="80" width="20" height="33" rx="3" fill="#53565f" />
        <rect x="96" y="80" width="20" height="6" rx="2" fill="#8d919b" />
      </g>

      {/* serrucho sobre otra tabla */}
      <rect x="200" y="160" width="130" height="20" rx="2" fill="#d79a5b" />
      <path d="M262 160v20" stroke="#7a4b20" strokeWidth="2" strokeDasharray="3 3" />
      <g className="anim-saw">
        <path d="M222 118 L300 118 L300 136 L226 158 Z" fill="#d9dade" stroke="#8d919b" strokeWidth="1.5" />
        <path
          d="M226 158 l4 -4 l3 3 l4 -4 l3 3 l4 -4 l3 3 l4 -4 l3 3 l4 -4 l3 3 l4 -4 l3 3 l4 -4 l3 3 l4 -4 l3 3"
          fill="none"
          stroke="#8d919b"
          strokeWidth="1.5"
        />
        <rect x="296" y="108" width="36" height="34" rx="8" fill="#1b1c20" />
        <rect x="304" y="116" width="20" height="16" rx="5" fill="#d79a5b" />
      </g>
      {[0, 1, 2, 3, 4].map((i) => (
        <circle
          key={i}
          className="anim-dust"
          cx={258 + i * 2}
          cy={180}
          r={1.8}
          fill="#e7b57d"
          style={{ animationDelay: `${i * 0.28}s`, ["--dx" as string]: `${(i - 2) * 5}px` }}
        />
      ))}

      {/* tuerca rodando */}
      <g className="anim-roll">
        <polygon points="40,150 48,145 56,150 56,160 48,165 40,160" fill="#8d919b" transform="translate(150 -20)" />
        <circle cx="198" cy="135" r="3.5" fill="#1b1c20" />
      </g>
    </svg>
  );
}

export default function TallerTeaser() {
  return (
    <section className="pegboard relative overflow-hidden py-20 text-white">
      <div className="section grid items-center gap-12 lg:grid-cols-2">
        <Reveal>
          <span className="inline-flex items-center gap-2 rounded-sm bg-brand-500 px-2 py-1 text-xs font-semibold uppercase tracking-widest">
            Nuevo · Minijuego
          </span>
          <div className="mt-4">
            <SectionHeading
              tone="dark"
              title="El Taller de Uyuni"
              description="Un banco de trabajo con física de verdad: elige una herramienta y arma lo que se te ocurra. Sin registro, sin descargas, gratis."
            />
          </div>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {FEATURES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm text-steel-200">
                <span className="flex h-9 w-9 items-center justify-center rounded-md bg-white/10 text-brand-400">
                  <Icon size={18} />
                </span>
                {text}
              </li>
            ))}
          </ul>
          <Link href="/taller" className="btn-primary mt-8">
            <Hammer size={18} /> Entrar al taller
          </Link>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="rounded-xl border border-white/10 bg-white/5 p-4 shadow-2xl">
            <WorkbenchScene />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
