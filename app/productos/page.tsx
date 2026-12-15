"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import ProductCard from "@/components/ProductCard";
import CategoryFilter from "@/components/CategoryFilter";
import SectionHeading from "@/components/SectionHeading";
import type { Product, Category } from "@/lib/types";

const PAGE_SIZE = 12;

export default function ProductosPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [skip, setSkip] = useState(0);
  const [loading, setLoading] = useState(true);

  // Carga categorías una sola vez
  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((d) => setCategories(d.categories ?? []))
      .catch(() => setCategories([]));
  }, []);

  // Debounce simple de la búsqueda para no disparar un fetch por cada tecla
  const debouncedQuery = useDebounce(query, 350);

  // Carga productos cuando cambia categoría o búsqueda (reinicia paginación)
  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ limit: String(PAGE_SIZE), skip: "0" });
    if (debouncedQuery) params.set("q", debouncedQuery);
    else if (category !== "all") params.set("category", category);

    fetch(`/api/products?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        setProducts(d.products ?? []);
        setTotal(d.total ?? 0);
        setSkip(PAGE_SIZE);
      })
      .finally(() => setLoading(false));
  }, [category, debouncedQuery]);

  function loadMore() {
    setLoading(true);
    const params = new URLSearchParams({ limit: String(PAGE_SIZE), skip: String(skip) });
    if (debouncedQuery) params.set("q", debouncedQuery);
    else if (category !== "all") params.set("category", category);

    fetch(`/api/products?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        setProducts((prev) => [...prev, ...(d.products ?? [])]);
        setSkip((s) => s + PAGE_SIZE);
      })
      .finally(() => setLoading(false));
  }

  const canLoadMore = products.length < total;

  return (
    <main className="section py-16">
      <SectionHeading
        title="Catálogo"
        description="Herramientas y materiales para tu obra, taller y hogar. Busca o filtra por categoría."
      />

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <CategoryFilter
          categories={categories}
          active={category}
          onChange={(slug) => {
            setQuery("");
            setCategory(slug);
          }}
        />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar producto…"
          className="w-full rounded-md border border-steel-200 px-4 py-2 sm:w-64 focus:border-brand-400 focus:outline-none"
        />
      </div>

      {loading && products.length === 0 ? (
        <SkeletonGrid />
      ) : products.length === 0 ? (
        <p className="mt-16 text-center text-steel-400">
          No encontramos productos con esos filtros.
        </p>
      ) : (
        <motion.div
          layout
          className="mt-10 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4"
        >
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </motion.div>
      )}

      {canLoadMore && !loading && products.length > 0 && (
        <div className="mt-10 text-center">
          <button onClick={loadMore} className="btn-secondary">
            Cargar más productos
          </button>
        </div>
      )}
    </main>
  );
}

function SkeletonGrid() {
  return (
    <div className="mt-10 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-square rounded-lg bg-steel-100" />
          <div className="mt-3 h-3 w-2/3 rounded bg-steel-100" />
          <div className="mt-2 h-3 w-1/3 rounded bg-steel-100" />
        </div>
      ))}
    </div>
  );
}

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}
