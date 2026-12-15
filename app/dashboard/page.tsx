"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Trash2 } from "lucide-react";
import { sampleOrders } from "@/lib/data";
import { LOW_STOCK_THRESHOLD } from "@/lib/site-config";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";
import SectionHeading from "@/components/SectionHeading";
import StatCard from "@/components/StatCard";
import BarChart from "@/components/BarChart";
import Reveal from "@/components/Reveal";
import DashboardLogin from "@/components/DashboardLogin";
import AddProductForm from "@/components/AddProductForm";

const AUTH_KEY = "ferreteria_dashboard_auth";

export default function DashboardPage() {
  // "authed" empieza en null mientras se revisa sessionStorage, para no
  // mostrar el login un instante antes de confirmar que ya había sesión.
  const [authed, setAuthed] = useState<boolean | null>(null);

  useEffect(() => {
    try {
      setAuthed(sessionStorage.getItem(AUTH_KEY) === "true");
    } catch {
      // Si el navegador bloquea sessionStorage, simplemente pedimos login.
      setAuthed(false);
    }
  }, []);

  function handleSuccess() {
    try {
      sessionStorage.setItem(AUTH_KEY, "true");
    } catch {
      // No pasa nada si no se puede recordar la sesión: solo tocará
      // iniciar sesión de nuevo la próxima vez.
    }
    setAuthed(true);
  }

  if (authed === null) return null; // evita parpadeo mientras se verifica
  if (!authed) return <DashboardLogin onSuccess={handleSuccess} />;

  return <DashboardContent onLogout={() => {
    try { sessionStorage.removeItem(AUTH_KEY); } catch {}
    setAuthed(false);
  }} />;
}

function DashboardContent({ onLogout }: { onLogout: () => void }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [toast, setToast] = useState("");

  const load = useCallback(() => {
    return fetch("/api/products?limit=500", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        setProducts(d.products ?? []);
        setTotal(d.total ?? 0);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function flash(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  async function handleCreated(p: Product) {
    setShowForm(false);
    await load();
    flash(`"${p.title}" se agregó al catálogo.`);
  }

  async function handleDelete(p: Product) {
    if (!confirm(`¿Eliminar "${p.title}" del catálogo?`)) return;
    const res = await fetch(`/api/products/${p.id}`, { method: "DELETE" });
    if (res.ok) {
      await load();
      flash(`"${p.title}" se eliminó.`);
    } else {
      flash("No se pudo eliminar.");
    }
  }

  // Los productos nuevos (sin reseñas) no cuentan para el promedio
  const rated = products.filter((p) => p.rating > 0);
  const avgRating = rated.reduce((sum, p) => sum + p.rating, 0) / (rated.length || 1);

  const lowStock = products.filter((p) => p.stock <= LOW_STOCK_THRESHOLD);

  const byCategory = Object.entries(
    products.reduce<Record<string, number>>((acc, p) => {
      const name = p.categoryName ?? p.category;
      acc[name] = (acc[name] ?? 0) + 1;
      return acc;
    }, {})
  )
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
  const categoryCount = byCategory.length;
  const topCategories = byCategory.slice(0, 6);

  return (
    <main className="section py-16">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <SectionHeading
          title="Dashboard"
          description="Vista general de inventario y pedidos. Inventario, alta de productos y pedidos. Los pedidos son de ejemplo."
        />
        <div className="flex gap-2">
          <button
            onClick={() => setShowForm((v) => !v)}
            className="btn-primary flex items-center gap-1.5 text-sm"
          >
            <Plus size={16} /> Agregar producto
          </button>
          <button onClick={onLogout} className="btn-secondary text-sm">
            Cerrar sesión
          </button>
        </div>
      </div>

      {/* ⚠️ Este panel usa un login de DEMO (ver components/DashboardLogin.tsx).
          Antes de usarlo en producción, protégelo con autenticación real
          (por ejemplo NextAuth) y conéctalo a tu sistema de ventas/inventario. */}
      <div className="mt-3 inline-block rounded-md bg-brand-50 px-3 py-1.5 text-xs text-brand-700">
        Demo — agrega autenticación real antes de publicar este panel
      </div>

      <AnimatePresence>
        {showForm && (
          <AddProductForm onCreated={handleCreated} onClose={() => setShowForm(false)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-50 rounded-md bg-steel-900 px-4 py-3 text-sm text-white shadow-lg"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {loading ? (
        <p className="mt-10 text-steel-400">Cargando estadísticas…</p>
      ) : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Productos en catálogo" value={total} />
            <StatCard label="Categorías activas" value={categoryCount} />
            <div className="card p-5">
              <p className="text-sm text-steel-500">Calificación promedio</p>
              <p className="mt-1 font-display text-3xl text-steel-900">
                {avgRating.toFixed(1)}
                <span className="text-lg text-steel-400">/5</span>
              </p>
            </div>
            <StatCard label="Con poco inventario" value={lowStock.length} />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-5">
            <Reveal className="card p-6 lg:col-span-3">
              <h3 className="font-display uppercase tracking-tight text-steel-900">
                Productos por categoría
              </h3>
              <div className="mt-5">
                <BarChart data={topCategories} />
              </div>
            </Reveal>

            <Reveal delay={0.1} className="card p-6 lg:col-span-2">
              <h3 className="font-display uppercase tracking-tight text-steel-900">
                Poco inventario
              </h3>
              <ul className="mt-4 space-y-3">
                {lowStock.slice(0, 6).map((p) => (
                  <li key={p.id} className="flex items-center justify-between text-sm">
                    <span className="line-clamp-1 text-steel-600">{p.title}</span>
                    <span className="font-medium text-brand-600">{p.stock} u.</span>
                  </li>
                ))}
                {lowStock.length === 0 && (
                  <li className="text-sm text-steel-400">Todo con buen stock.</li>
                )}
              </ul>
            </Reveal>
          </div>

          <Reveal delay={0.12} className="card mt-6 overflow-x-auto p-6">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-display uppercase tracking-tight text-steel-900">
                Productos ({total})
              </h3>
              <button
                onClick={() => setShowForm(true)}
                className="text-sm font-medium text-brand-600 hover:text-brand-700"
              >
                + Agregar
              </button>
            </div>
            <div className="mt-4 max-h-[460px] overflow-y-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="sticky top-0 bg-white">
                  <tr className="border-b border-steel-200 text-steel-400">
                    <th className="py-2 pr-4 font-medium">Producto</th>
                    <th className="py-2 pr-4 font-medium">Categoría</th>
                    <th className="py-2 pr-4 font-medium">Precio</th>
                    <th className="py-2 pr-4 font-medium">Stock</th>
                    <th className="py-2 font-medium" />
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id} className="border-b border-steel-100 last:border-0">
                      <td className="py-2 pr-4">
                        <Link href={`/productos/${p.id}`} className="flex items-center gap-3 hover:text-brand-600">
                          <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded bg-steel-50">
                            <Image
                              src={p.thumbnail}
                              alt=""
                              fill
                              sizes="40px"
                              unoptimized={!p.thumbnail.startsWith("/")}
                              className="object-cover"
                            />
                          </span>
                          <span className="line-clamp-1 text-steel-800">{p.title}</span>
                          {p.custom && (
                            <span className="shrink-0 rounded bg-brand-50 px-1.5 py-0.5 text-[10px] font-medium uppercase text-brand-700">
                              Nuevo
                            </span>
                          )}
                        </Link>
                      </td>
                      <td className="py-2 pr-4 text-steel-500">{p.categoryName ?? p.category}</td>
                      <td className="py-2 pr-4 text-steel-800">{formatPrice(p.price)}</td>
                      <td className={`py-2 pr-4 ${p.stock <= LOW_STOCK_THRESHOLD ? "font-medium text-brand-600" : "text-steel-800"}`}>
                        {p.stock}
                      </td>
                      <td className="py-2 text-right">
                        {p.custom && (
                          <button
                            onClick={() => handleDelete(p)}
                            aria-label={`Eliminar ${p.title}`}
                            className="rounded p-1.5 text-steel-400 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
        </>
      )}

      <Reveal delay={0.15} className="card mt-6 overflow-x-auto p-6">
        <h3 className="font-display uppercase tracking-tight text-steel-900">
          Pedidos recientes (ejemplo)
        </h3>
        <table className="mt-4 w-full min-w-[480px] text-left text-sm">
          <thead>
            <tr className="border-b border-steel-200 text-steel-400">
              <th className="py-2 pr-4 font-medium">Pedido</th>
              <th className="py-2 pr-4 font-medium">Cliente</th>
              <th className="py-2 pr-4 font-medium">Total</th>
              <th className="py-2 font-medium">Estado</th>
            </tr>
          </thead>
          <tbody>
            {sampleOrders.map((o) => (
              <tr key={o.id} className="border-b border-steel-100 last:border-0">
                <td className="py-2.5 pr-4 text-steel-500">{o.id}</td>
                <td className="py-2.5 pr-4 text-steel-800">{o.client}</td>
                <td className="py-2.5 pr-4 text-steel-800">{formatPrice(o.total)}</td>
                <td className="py-2.5">
                  <span className="rounded-full bg-steel-100 px-2.5 py-1 text-xs text-steel-600">
                    {o.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Reveal>
    </main>
  );
}
