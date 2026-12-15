import { NextRequest, NextResponse } from "next/server";
import { getProduct, deleteProduct } from "@/lib/products";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const product = await getProduct(params.id);
  if (!product) {
    return NextResponse.json({ error: "Producto no encontrado." }, { status: 404 });
  }
  return NextResponse.json({ product });
}

// Solo elimina productos agregados desde el Dashboard (no los de lib/data.ts).
// ⚠️ DEMO: igual que el POST, protégela con autenticación real antes de publicar.
export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const ok = await deleteProduct(Number(params.id));
  if (!ok) {
    return NextResponse.json(
      { error: "Solo se pueden eliminar productos agregados desde el panel." },
      { status: 404 }
    );
  }
  return NextResponse.json({ ok: true });
}
