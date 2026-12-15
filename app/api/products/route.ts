import { NextRequest, NextResponse } from "next/server";
import { getProducts, addProduct, validateNewProduct } from "@/lib/products";

// -------------------------------------------------------------------------
// GET: usado por el catálogo (/productos) y el Dashboard para buscar/filtrar.
// POST: agrega un producto (formulario del Dashboard).
// La lógica real vive en lib/products.ts.
// -------------------------------------------------------------------------
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q");
  const category = searchParams.get("category");
  const limit = Number(searchParams.get("limit") ?? "12");
  const skip = Number(searchParams.get("skip") ?? "0");

  try {
    const data = await getProducts({ q, category, limit, skip });
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "No se pudo consultar el catálogo de productos." },
      { status: 500 }
    );
  }
}

// ⚠️ DEMO: esta ruta no verifica quién la llama (el login del Dashboard
// es solo del lado del navegador). Antes de publicar, protégela con
// autenticación real en el servidor (NextAuth, Clerk, Supabase Auth…).
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Datos inválidos." }, { status: 400 });
  }

  const { data, error } = validateNewProduct(body);
  if (!data) return NextResponse.json({ error }, { status: 400 });

  try {
    const product = await addProduct(data);
    return NextResponse.json({ product }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "No se pudo guardar el producto." }, { status: 500 });
  }
}
