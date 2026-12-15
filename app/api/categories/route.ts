import { NextResponse } from "next/server";
import { getCategories } from "@/lib/products";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const categories = await getCategories();
    return NextResponse.json({ categories });
  } catch {
    return NextResponse.json(
      { error: "No se pudieron cargar las categorías." },
      { status: 500 }
    );
  }
}
