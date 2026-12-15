import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct } from "@/lib/products";
import { siteConfig } from "@/lib/site-config";
import { formatPrice } from "@/lib/format";
import Reveal from "@/components/Reveal";

export const dynamic = "force-dynamic";

export default async function ProductoDetalle({
  params,
}: {
  params: { id: string };
}) {
  const product = await getProduct(params.id);
  if (!product) notFound();

  const waMessage = encodeURIComponent(
    `Hola, me interesa este producto: ${product.title} (ID ${product.id})`
  );

  return (
    <main className="section py-16">
      <Link href="/productos" className="text-sm text-steel-400 hover:text-brand-600">
        ← Volver al catálogo
      </Link>

      <Reveal className="mt-6 grid gap-10 lg:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-lg bg-steel-50">
          {product.thumbnail && (
            <Image
              src={product.thumbnail}
              alt={product.title}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              unoptimized={!product.thumbnail.startsWith("/")}
              className="object-cover"
            />
          )}
        </div>

        <div>
          <span className="text-sm uppercase tracking-wide text-steel-400">
            {product.brand} · {product.category}
          </span>
          <h1 className="mt-1 font-display text-3xl uppercase tracking-tight text-steel-900">
            {product.title}
          </h1>
          <p className="mt-4 font-display text-3xl text-brand-600">
            {formatPrice(product.price)}
          </p>

          <p className="mt-5 text-steel-600">{product.description}</p>

          <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
            <div className="card p-4">
              <dt className="text-steel-400">Disponibilidad</dt>
              <dd className="mt-1 font-medium text-steel-800">
                {product.stock > 0 ? `${product.stock} en stock` : "Agotado"}
              </dd>
            </div>
            <div className="card p-4">
              <dt className="text-steel-400">Calificación</dt>
              <dd className="mt-1 font-medium text-steel-800">
                {product.rating > 0 ? `★ ${product.rating.toFixed(1)} / 5` : "Sin reseñas aún"}
              </dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={`${siteConfig.contact.whatsapp}?text=${waMessage}`}
              className="btn-primary"
            >
              Cotizar por WhatsApp
            </a>
            <Link href="/contacto" className="btn-secondary">
              Preguntar por este producto
            </Link>
          </div>
        </div>
      </Reveal>
    </main>
  );
}
