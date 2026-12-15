"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { siteConfig } from "@/lib/site-config";
import TapeMeasureProgress from "@/components/fx/TapeMeasureProgress";

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-steel-200 bg-white/90 backdrop-blur">
      <div className="section flex h-16 items-center justify-between">
        {/* ✏️ Logo: cambia el texto o sustitúyelo por tu <Image> con tu logo */}
        <Link href="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <span className="flex h-8 w-8 items-center justify-center rounded bg-brand-500 font-display text-lg text-white">
            {siteConfig.name.charAt(0)}
          </span>
          <span className="font-display text-lg uppercase tracking-tight text-steel-900">
            {siteConfig.name}
          </span>
        </Link>

        {/* Menú de escritorio */}
        <nav className="hidden items-center gap-6 md:flex lg:gap-8">
          {siteConfig.nav.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative py-2 text-sm font-medium transition-colors ${
                  active ? "text-brand-600" : "text-steel-600 hover:text-steel-900"
                }`}
              >
                {item.label}
                {item.badge && (
                  <span className="ml-1.5 rounded-sm bg-brand-500 px-1.5 py-0.5 align-middle text-[10px] font-semibold uppercase tracking-wide text-white">
                    {item.badge}
                  </span>
                )}
                {active && (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute -bottom-[1px] left-0 h-[2px] w-full bg-brand-500"
                  />
                )}
              </Link>
            );
          })}
          <a href={siteConfig.contact.whatsapp} className="btn-primary !py-2 !px-4 text-sm">
            Cotizar por WhatsApp
          </a>
        </nav>

        {/* Botón hamburguesa (móvil) */}
        <button
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="flex h-10 w-10 items-center justify-center rounded-md border border-steel-200 md:hidden"
        >
          <span className="relative block h-3.5 w-5">
            <motion.span
              className="absolute left-0 top-0 h-[2px] w-5 bg-steel-800"
              animate={{ rotate: open ? 45 : 0, y: open ? 6 : 0 }}
            />
            <motion.span
              className="absolute left-0 top-1.5 h-[2px] w-5 bg-steel-800"
              animate={{ opacity: open ? 0 : 1 }}
            />
            <motion.span
              className="absolute left-0 top-3 h-[2px] w-5 bg-steel-800"
              animate={{ rotate: open ? -45 : 0, y: open ? -6 : 0 }}
            />
          </span>
        </button>
      </div>

      {/* Menú móvil desplegable */}
      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden border-t border-steel-200 bg-white md:hidden"
          >
            <div className="section flex flex-col gap-1 py-4">
              {siteConfig.nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`rounded-md px-3 py-2.5 text-sm font-medium ${
                    pathname === item.href
                      ? "bg-brand-50 text-brand-600"
                      : "text-steel-700"
                  }`}
                >
                  {item.label}
                  {item.badge && (
                    <span className="ml-2 rounded-sm bg-brand-500 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                      {item.badge}
                    </span>
                  )}
                </Link>
              ))}
              <a
                href={siteConfig.contact.whatsapp}
                className="btn-primary mt-2 text-sm"
              >
                Cotizar por WhatsApp
              </a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>

      {/* 📏 Cinta métrica que se estira con el scroll */}
      <TapeMeasureProgress />
    </header>
  );
}
