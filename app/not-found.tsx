import Link from "next/link";

export default function NotFound() {
  return (
    <main className="section flex flex-col items-center py-24 text-center">
      {/* Cartel colgante que se balancea + un tornillo que se cae */}
      <div aria-hidden className="relative mb-6 h-48 w-64">
        <svg viewBox="0 0 256 60" className="absolute left-0 top-0 h-[60px] w-64">
          <line x1="70" y1="4" x2="96" y2="58" stroke="#8d919b" strokeWidth="2" strokeDasharray="4 3" />
          <line x1="186" y1="4" x2="160" y2="58" stroke="#8d919b" strokeWidth="2" strokeDasharray="4 3" />
          <circle cx="70" cy="4" r="4" fill="#53565f" />
          <circle cx="186" cy="4" r="4" fill="#53565f" />
        </svg>
        <div className="sign-swing absolute left-1/2 top-[52px] -ml-[88px] w-44 rounded-md border-4 border-steel-800 bg-brand-500 px-4 py-3 shadow-card">
          <p className="font-display text-6xl leading-none text-white">404</p>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-100">
            Fuera de stock
          </p>
        </div>
        <svg viewBox="0 0 12 24" className="screw-fall absolute left-[60%] top-[120px] h-6 w-3">
          <rect x="1" y="0" width="10" height="4" rx="1.5" fill="#53565f" />
          <path d="M3 4h6v14l-3 5-3-5z" fill="#8d919b" />
          <path d="M3 7l6 2M3 11l6 2M3 15l6 2" stroke="#53565f" strokeWidth="1" />
        </svg>
      </div>
      <h1 className="font-display text-2xl uppercase tracking-tight text-steel-900">
        No encontramos esta página
      </h1>
      <p className="mt-2 text-steel-500">
        Puede que el producto ya no esté disponible o el enlace esté mal escrito.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary">
          Volver al inicio
        </Link>
        <Link href="/taller" className="btn-secondary">
          Desestresarte en el taller
        </Link>
      </div>
    </main>
  );
}
