"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/format";

export default function ProductCard({ product }: { product: Product }) {
  const lowStock = product.stock > 0 && product.stock <= 5;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="card group flex h-full flex-col overflow-hidden"
    >
      <Link href={`/productos/${product.id}`} className="flex h-full flex-col">
        <div className="relative aspect-square w-full overflow-hidden bg-steel-50">
          {product.thumbnail ? (
            <Image
              src={product.thumbnail}
              alt={product.title}
              fill
              sizes="(max-width: 768px) 50vw, 25vw"
              // Fotos subidas (data:) o de otros dominios no pasan por el optimizador
              unoptimized={!product.thumbnail.startsWith("/")}
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-steel-300">
              Sin imagen
            </div>
          )}
          {lowStock && (
            <span className="absolute left-2 top-2 rounded bg-brand-500 px-2 py-0.5 text-xs font-medium text-white">
              ¡Últimas piezas!
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col p-4">
          <span className="text-xs uppercase tracking-wide text-steel-400">
            {product.brand}
          </span>
          <h3 className="mt-1 line-clamp-2 flex-1 font-medium text-steel-800">
            {product.title}
          </h3>
          <div className="mt-3 flex items-center justify-between">
            {/* Etiqueta colgante: se balancea al pasar el mouse (ver .price-tag) */}
            <span className="price-tag font-display text-lg text-brand-600">
              {formatPrice(product.price)}
            </span>
            <span className="text-xs text-steel-400">
              {product.rating > 0 ? `★ ${product.rating.toFixed(1)}` : "Nuevo"}
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
