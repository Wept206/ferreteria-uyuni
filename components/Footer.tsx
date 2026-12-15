import Link from "next/link";
import { siteConfig } from "@/lib/site-config";

export default function Footer() {
  return (
    <footer className="border-t border-steel-200 bg-steel-900 text-steel-200">
      {/* Regla de carpintero decorativa */}
      <div aria-hidden className="ruler relative h-6 overflow-hidden">
        {Array.from({ length: 40 }, (_, i) => (
          <span
            key={i}
            className="absolute bottom-0.5 font-display text-[10px] leading-none text-steel-900"
            style={{ left: i * 80 + 4 }}
          >
            {i * 10}
          </span>
        ))}
      </div>
      <div className="section grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <span className="font-display text-xl uppercase tracking-tight text-white">
            {siteConfig.name}
          </span>
          <p className="mt-3 text-sm text-steel-400">{siteConfig.tagline}</p>
          <div className="mt-4 flex gap-3 text-sm">
            {siteConfig.social.facebook && (
              <a href={siteConfig.social.facebook} className="hover:text-brand-400">
                Facebook
              </a>
            )}
            {siteConfig.social.instagram && (
              <a href={siteConfig.social.instagram} className="hover:text-brand-400">
                Instagram
              </a>
            )}
            {siteConfig.social.tiktok && (
              <a href={siteConfig.social.tiktok} className="hover:text-brand-400">
                TikTok
              </a>
            )}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-steel-400">
            Navegación
          </h3>
          <ul className="mt-4 space-y-2 text-sm">
            {siteConfig.nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-brand-400">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-steel-400">
            Contacto
          </h3>
          <ul className="mt-4 space-y-2 text-sm text-steel-300">
            <li>{siteConfig.contact.address}</li>
            <li>{siteConfig.contact.phone}</li>
            <li>{siteConfig.contact.email}</li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-steel-400">
            Horario
          </h3>
          <ul className="mt-4 space-y-2 text-sm text-steel-300">
            {siteConfig.hours.map((h) => (
              <li key={h.day} className="flex justify-between gap-4">
                <span>{h.day}</span>
                <span className="text-steel-400">{h.time}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-steel-800 py-5 text-center text-xs text-steel-500">
        © {new Date().getFullYear()} {siteConfig.name}. Todos los derechos reservados.
      </div>
    </footer>
  );
}
