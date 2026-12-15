"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ImagePlus, Link2, Shapes, X, Check, Upload } from "lucide-react";
import { GENERIC_IMAGES, CATEGORY_DEFAULT_IMAGE, genericImage } from "@/lib/data";
import type { Category, Product } from "@/lib/types";
import { siteConfig } from "@/lib/site-config";

// -------------------------------------------------------------------------
// Formulario "Agregar producto" del Dashboard.
// Envía los datos a POST /api/products (ver app/api/products/route.ts).
// La imagen puede ser:
//   1) una ilustración genérica de /public/productos,
//   2) una foto subida desde la compu/celular (se achica a 800px y se
//      guarda como JPEG dentro del producto), o
//   3) una URL https de una imagen.
// -------------------------------------------------------------------------

type ImageMode = "generic" | "upload" | "url";
const NEW_CATEGORY = "__nueva__";

const inputCls =
  "mt-1.5 w-full rounded-md border border-steel-200 bg-white px-3 py-2.5 text-sm focus:border-brand-400 focus:outline-none";

export default function AddProductForm({
  onCreated,
  onClose,
}: {
  onCreated: (p: Product) => void;
  onClose: () => void;
}) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [category, setCategory] = useState("");
  const [newCategory, setNewCategory] = useState("");

  const [mode, setMode] = useState<ImageMode>("generic");
  const [generic, setGeneric] = useState<string>("caja");
  const [genericTouched, setGenericTouched] = useState(false);
  const [uploaded, setUploaded] = useState("");
  const [url, setUrl] = useState("");

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((d) => {
        const cats: Category[] = d.categories ?? [];
        setCategories(cats);
        if (cats[0]) setCategory(cats[0].slug);
      })
      .catch(() => setCategories([]));
  }, []);

  // Si no eligió ilustración a mano, se sugiere una según la categoría
  useEffect(() => {
    if (!genericTouched) setGeneric(CATEGORY_DEFAULT_IMAGE[category] ?? "caja");
  }, [category, genericTouched]);

  const previewSrc =
    mode === "generic" ? genericImage(generic) : mode === "upload" ? uploaded : url;

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("El archivo debe ser una imagen.");
      return;
    }
    try {
      setUploaded(await resizeImage(file, 800));
      setError("");
    } catch {
      setError("No se pudo leer la imagen. Prueba con otra.");
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);

    const isNew = category === NEW_CATEGORY;
    if (isNew && newCategory.trim().length < 3) {
      setError("Escribe el nombre de la nueva categoría.");
      return;
    }

    let image = "";
    if (mode === "generic") image = genericImage(generic);
    if (mode === "upload") {
      if (!uploaded) return setError("Sube una foto o elige otra opción de imagen.");
      image = uploaded;
    }
    if (mode === "url") {
      if (!/^https:\/\/\S+$/.test(url)) return setError("La URL debe empezar con https://");
      image = url;
    }

    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: f.get("title"),
          brand: f.get("brand"),
          description: f.get("description"),
          price: Number(f.get("price")),
          stock: Number(f.get("stock")),
          category: isNew ? newCategory : category,
          categoryName: isNew ? newCategory.trim() : undefined,
          image,
        }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error ?? "No se pudo guardar.");
      onCreated(d.product);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      onSubmit={handleSubmit}
      className="card mt-6 overflow-hidden"
    >
      <div className="flex items-center justify-between border-b border-steel-100 bg-steel-50 px-6 py-4">
        <h3 className="font-display uppercase tracking-tight text-steel-900">
          Agregar producto
        </h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar formulario"
          className="rounded-md p-1.5 text-steel-400 hover:bg-steel-100 hover:text-steel-700"
        >
          <X size={18} />
        </button>
      </div>

      <div className="grid gap-8 p-6 lg:grid-cols-[1fr_320px]">
        {/* ---------- Datos ---------- */}
        <div className="grid content-start gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="title" className="text-sm font-medium text-steel-700">
              Nombre del producto *
            </label>
            <input
              id="title"
              name="title"
              required
              minLength={3}
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Taladro inalámbrico 20V"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="brand" className="text-sm font-medium text-steel-700">
              Marca
            </label>
            <input id="brand" name="brand" placeholder="Ej. Truper" className={inputCls} />
          </div>

          <div>
            <label htmlFor="category" className="text-sm font-medium text-steel-700">
              Categoría *
            </label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputCls}
            >
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
              <option value={NEW_CATEGORY}>+ Nueva categoría…</option>
            </select>
            {category === NEW_CATEGORY && (
              <input
                autoFocus
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="Nombre de la categoría"
                className={inputCls}
              />
            )}
          </div>

          <div>
            <label htmlFor="price" className="text-sm font-medium text-steel-700">
              Precio ({siteConfig.currency}) *
            </label>
            <input
              id="price"
              name="price"
              type="number"
              required
              min="0.01"
              step="0.01"
              placeholder="0.00"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="stock" className="text-sm font-medium text-steel-700">
              Stock *
            </label>
            <input
              id="stock"
              name="stock"
              type="number"
              required
              min="0"
              step="1"
              defaultValue={10}
              className={inputCls}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="description" className="text-sm font-medium text-steel-700">
              Descripción
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              maxLength={1000}
              placeholder="Características, medidas, usos…"
              className={inputCls}
            />
          </div>
        </div>

        {/* ---------- Imagen ---------- */}
        <div>
          <p className="text-sm font-medium text-steel-700">Imagen</p>

          <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-md bg-steel-100 p-1 text-xs">
            {(
              [
                ["generic", "Genérica", Shapes],
                ["upload", "Subir foto", ImagePlus],
                ["url", "URL", Link2],
              ] as const
            ).map(([m, label, Icon]) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`flex items-center justify-center gap-1.5 rounded px-2 py-1.5 transition ${
                  mode === m
                    ? "bg-white font-medium text-brand-600 shadow-sm"
                    : "text-steel-500 hover:text-steel-800"
                }`}
              >
                <Icon size={14} /> {label}
              </button>
            ))}
          </div>

          {/* Vista previa como quedará en la tarjeta */}
          <div className="relative mt-3 aspect-square w-full overflow-hidden rounded-lg border border-steel-200 bg-steel-50">
            {previewSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewSrc}
                alt="Vista previa"
                className="h-full w-full object-cover"
                onError={() => mode === "url" && setError("No se pudo cargar esa URL.")}
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-steel-300">
                Sin imagen
              </div>
            )}
            {title && (
              <span className="absolute inset-x-0 bottom-0 truncate bg-steel-900/70 px-3 py-1.5 text-xs text-white">
                {title}
              </span>
            )}
          </div>

          <AnimatePresence mode="wait">
            {mode === "generic" && (
              <motion.div
                key="g"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="mt-3 grid max-h-40 grid-cols-5 gap-1.5 overflow-y-auto pr-1"
              >
                {GENERIC_IMAGES.map((name) => (
                  <button
                    key={name}
                    type="button"
                    title={name}
                    onClick={() => {
                      setGeneric(name);
                      setGenericTouched(true);
                    }}
                    className={`relative aspect-square overflow-hidden rounded border-2 bg-white ${
                      generic === name ? "border-brand-500" : "border-transparent hover:border-steel-200"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={genericImage(name)} alt={name} className="h-full w-full" />
                    {generic === name && (
                      <span className="absolute right-0.5 top-0.5 rounded-full bg-brand-500 p-0.5 text-white">
                        <Check size={10} />
                      </span>
                    )}
                  </button>
                ))}
              </motion.div>
            )}

            {mode === "upload" && (
              <motion.div key="u" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFile}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="btn-secondary mt-3 flex w-full items-center justify-center gap-2 text-sm"
                >
                  <Upload size={15} /> {uploaded ? "Cambiar foto" : "Elegir foto"}
                </button>
                <p className="mt-1.5 text-xs text-steel-400">
                  JPG, PNG o WEBP. Se ajusta sola a 800px.
                </p>
              </motion.div>
            )}

            {mode === "url" && (
              <motion.div key="l" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <input
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value.trim());
                    setError("");
                  }}
                  placeholder="https://…/foto.jpg"
                  className={inputCls}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-steel-100 px-6 py-4">
        {error && <p className="mr-auto text-sm text-red-600">{error}</p>}
        <button type="button" onClick={onClose} className="btn-secondary text-sm">
          Cancelar
        </button>
        <button type="submit" disabled={saving} className="btn-primary text-sm disabled:opacity-60">
          {saving ? "Guardando…" : "Guardar producto"}
        </button>
      </div>
    </motion.form>
  );
}

// Achica la foto en el navegador antes de enviarla (para no guardar fotos de 5 MB)
function resizeImage(file: File, max: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("canvas"));
        ctx.fillStyle = "#ffffff"; // fondo blanco para PNG con transparencia
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
