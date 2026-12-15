"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Hammer } from "lucide-react";

export default function HeroActions({ whatsapp }: { whatsapp: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="mt-8 flex flex-wrap gap-3"
    >
      {/* data-sparks: suelta chispas de esmeril al pasar el mouse (HeroSparks) */}
      <Link href="/productos" className="btn-primary" data-sparks>
        Ver catálogo
      </Link>
      <a href={whatsapp} className="btn-secondary">
        Cotizar por WhatsApp
      </a>
      <Link
        href="/taller"
        className="btn-secondary !border-steel-900 !bg-steel-900 !text-white hover:!bg-steel-800"
        data-sparks
      >
        <Hammer size={18} className="origin-bottom-left transition-transform group-hover:rotate-12" />
        Jugar en el taller
      </Link>
    </motion.div>
  );
}
