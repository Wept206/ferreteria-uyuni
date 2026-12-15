import { promises as fs } from "fs";
import path from "path";
import { PRODUCTS, CATEGORY_NAMES, CATEGORY_DEFAULT_IMAGE, genericImage } from "./data";
import type { Product, Category, NewProductInput } from "./types";

// =============================================================
// 🔌 ÚNICO LUGAR donde "vive" el catálogo de productos.
// Tanto las páginas (Server Components) como las rutas /api/*
// llaman a estas funciones.
//
// El catálogo = productos base (lib/data.ts) + productos agregados
// desde el Dashboard. Los agregados se guardan en el archivo
// data/productos-agregados.json (se crea solo). Si borras ese
// archivo, el catálogo vuelve a quedar solo con los productos base.
//
// ⚠️ Guardar en un archivo funciona en tu computadora (npm run dev
// / npm start) o en un servidor propio. En hostings "serverless"
// como Vercel el disco es de solo lectura: ahí los productos
// agregados viven en memoria y se pierden al reiniciar. Para
// producción, reemplaza loadCustom/saveCustom por una base de
// datos (Supabase, Firebase, Postgres, etc.).
// =============================================================

const STORE_FILE = path.join(process.cwd(), "data", "productos-agregados.json");

// Se guarda en globalThis para que no se pierda con la recarga en caliente de `next dev`
const g = globalThis as unknown as { __customProducts?: Product[] };

async function loadCustom(): Promise<Product[]> {
  if (g.__customProducts) return g.__customProducts;
  try {
    const raw = await fs.readFile(STORE_FILE, "utf8");
    const parsed = JSON.parse(raw);
    g.__customProducts = Array.isArray(parsed) ? parsed : [];
  } catch {
    g.__customProducts = [];
  }
  return g.__customProducts;
}

async function saveCustom(list: Product[]) {
  g.__customProducts = list;
  try {
    await fs.mkdir(path.dirname(STORE_FILE), { recursive: true });
    await fs.writeFile(STORE_FILE, JSON.stringify(list, null, 2), "utf8");
  } catch {
    // Disco de solo lectura (p. ej. Vercel): queda solo en memoria.
  }
}

// Productos agregados primero (los más nuevos arriba) y luego los base
async function allProducts(): Promise<Product[]> {
  const custom = await loadCustom();
  return [...[...custom].reverse(), ...PRODUCTS];
}

export async function getProducts(params: {
  q?: string | null;
  category?: string | null;
  limit?: number;
  skip?: number;
}) {
  const { q, category, limit = 12, skip = 0 } = params;

  let filtered = await allProducts();

  if (q) {
    const needle = q.toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.title.toLowerCase().includes(needle) ||
        p.brand.toLowerCase().includes(needle) ||
        p.description.toLowerCase().includes(needle)
    );
  } else if (category && category !== "all") {
    filtered = filtered.filter((p) => p.category === category);
  }

  const total = filtered.length;
  const products = filtered.slice(skip, skip + limit);

  return { products, total, skip, limit };
}

export async function getProduct(id: string | number): Promise<Product | null> {
  const numericId = Number(id);
  const list = await allProducts();
  return list.find((p) => p.id === numericId) ?? null;
}

export async function getCategories(): Promise<Category[]> {
  const list = await allProducts();
  const names: Record<string, string> = { ...CATEGORY_NAMES };
  for (const p of list) {
    if (!names[p.category]) names[p.category] = p.categoryName ?? p.category;
  }
  const slugs = Array.from(new Set(list.map((p) => p.category)));
  return slugs.map((slug) => ({ slug, name: names[slug] ?? slug }));
}

// ---------- Alta y baja desde el Dashboard ----------

export function slugify(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const MAX_IMAGE_CHARS = 1_500_000; // ~1.1 MB de imagen en base64

export function validateNewProduct(body: unknown): { data?: NewProductInput; error?: string } {
  if (!body || typeof body !== "object") return { error: "Datos inválidos." };
  const b = body as Record<string, unknown>;
  const title = String(b.title ?? "").trim();
  const description = String(b.description ?? "").trim();
  const brand = String(b.brand ?? "").trim() || "Genérico";
  const categoryName = String(b.categoryName ?? "").trim();
  const category = slugify(String(b.category ?? "") || categoryName);
  const price = Number(b.price);
  const stock = Number(b.stock);
  const image = String(b.image ?? "").trim();

  if (title.length < 3) return { error: "El nombre debe tener al menos 3 caracteres." };
  if (title.length > 120) return { error: "El nombre es demasiado largo." };
  if (!category) return { error: "Elige o escribe una categoría." };
  if (!Number.isFinite(price) || price <= 0) return { error: "El precio debe ser mayor a 0." };
  if (!Number.isInteger(stock) || stock < 0) return { error: "El stock debe ser un número entero (0 o más)." };
  if (description.length > 1000) return { error: "La descripción es demasiado larga." };

  const imageOk =
    image === "" ||
    /^\/productos\/[a-z0-9-]+\.svg$/.test(image) ||
    /^https:\/\/\S+$/.test(image) ||
    /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(image);
  if (!imageOk) return { error: "La imagen no es válida." };
  if (image.length > MAX_IMAGE_CHARS) return { error: "La imagen es demasiado pesada (máx. ~1 MB)." };

  return {
    data: { title, description, brand, category, categoryName: categoryName || undefined, price, stock, image },
  };
}

export async function addProduct(input: NewProductInput): Promise<Product> {
  const custom = await loadCustom();
  const maxId = Math.max(0, ...PRODUCTS.map((p) => p.id), ...custom.map((p) => p.id));
  const img =
    input.image || genericImage(CATEGORY_DEFAULT_IMAGE[input.category] ?? "caja");

  const product: Product = {
    id: maxId + 1,
    title: input.title,
    description: input.description || "Producto agregado desde el panel.",
    category: input.category,
    categoryName: input.categoryName ?? CATEGORY_NAMES[input.category] ?? input.category,
    price: Math.round(input.price * 100) / 100,
    stock: input.stock,
    rating: 0,
    brand: input.brand,
    thumbnail: img,
    images: [img],
    custom: true,
  };

  await saveCustom([...custom, product]);
  return product;
}

export async function deleteProduct(id: number): Promise<boolean> {
  const custom = await loadCustom();
  const next = custom.filter((p) => p.id !== id);
  if (next.length === custom.length) return false; // no existe o es un producto base
  await saveCustom(next);
  return true;
}
