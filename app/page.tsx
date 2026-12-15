import Link from "next/link";
import { getProducts } from "@/lib/products";
import { services } from "@/lib/data";
import { siteConfig } from "@/lib/site-config";
import ProductCard from "@/components/ProductCard";
import ServiceCard from "@/components/ServiceCard";
import SectionHeading from "@/components/SectionHeading";
import Testimonials from "@/components/Testimonials";
import Reveal from "@/components/Reveal";
import HeroActions from "@/components/HeroActions";

// Siempre lee el catálogo actual (incluye productos agregados desde el Dashboard)
export const dynamic = "force-dynamic";
import HeroSparks from "@/components/fx/HeroSparks";
import SpinningBolt from "@/components/fx/SpinningBolt";
import ShutterIntro from "@/components/fx/ShutterIntro";
import CornerScrews from "@/components/fx/Screws";
import TallerTeaser from "@/components/TallerTeaser";

export default async function Home() {
  // Productos destacados: datos de muestra desde la API (ver lib/site-config.ts).
  const { products } = await getProducts({ limit: 8 });

  return (
    <main>
      {/* Persiana metálica que sube al entrar (una vez por sesión) */}
      <ShutterIntro />

      {/* ---------------------------------------------------------------- */}
      {/* HERO — ✏️ cambia el titular y la bajada según tu negocio          */}
      {/* Clic en cualquier parte = chispas; cursor de llave inglesa.       */}
      {/* ---------------------------------------------------------------- */}
      <HeroSparks className="cursor-wrench overflow-hidden border-b border-steel-200 bg-steel-50">
        <SpinningBolt />
        <div className="section relative grid items-center gap-10 py-20 lg:grid-cols-2 lg:py-28">
          <div>
            <h1 className="font-display text-4xl uppercase leading-[1.05] tracking-tight text-steel-900 sm:text-6xl">
              {siteConfig.tagline}
            </h1>
            <p className="mt-5 max-w-md text-lg text-steel-500">
              Herramientas, materiales y repuestos de las marcas en las que confías,
              con gente que conoce el oficio y te ayuda a elegir bien.
            </p>
            <HeroActions whatsapp={siteConfig.contact.whatsapp} />
            <p className="mt-6 text-sm text-steel-400">
              +18 años atendiendo obras, talleres y hogares · Entrega el mismo día
            </p>
            <p className="mt-2 hidden text-xs text-steel-400 sm:block">
              Psst… haz clic en cualquier parte para soltar chispas ✨
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {services.slice(0, 4).map((s) => (
              <div key={s.title} className="card group relative p-5">
                <CornerScrews inset="0.45rem" />
                <p className="font-display uppercase tracking-tight text-steel-800">
                  {s.title}
                </p>
                <p className="mt-1 text-sm text-steel-400">{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      </HeroSparks>

      {/* ---------------------------------------------------------------- */}
      {/* DEPARTAMENTOS / SERVICIOS — datos en lib/data.ts                  */}
      {/* ---------------------------------------------------------------- */}
      <section className="section py-20">
        <Reveal>
          <SectionHeading
            title="Lo que manejamos"
            description="Seis departamentos pensados para cubrir cualquier proyecto, de principio a fin."
          />
        </Reveal>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.06}>
              <ServiceCard {...s} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* PRODUCTOS DESTACADOS — vienen de la API (ver lib/products.ts)     */}
      {/* ---------------------------------------------------------------- */}
      <section className="border-y border-steel-200 bg-steel-50 py-20">
        <div className="section">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHeading
                title="Productos destacados"
                description="Catálogo de muestra conectado a una API — reemplázalo por tu inventario real cuando quieras."
              />
              <Link href="/productos" className="btn-secondary">
                Ver catálogo completo
              </Link>
            </div>
          </Reveal>

          <div className="mt-10 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((p, i) => (
              <Reveal key={p.id} delay={i * 0.05}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* TESTIMONIOS — datos en lib/data.ts                                */}
      {/* ---------------------------------------------------------------- */}
      <section className="section py-20">
        <Reveal>
          <SectionHeading
            align="center"
            title="Clientes que ya nos conocen"
            description="Contratistas, talleres y familias que vuelven por el mismo trato."
          />
        </Reveal>
        <div className="mt-10">
          <Testimonials />
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* EL TALLER — invitación al minijuego sandbox (/taller)             */}
      {/* ---------------------------------------------------------------- */}
      <TallerTeaser />

      {/* ---------------------------------------------------------------- */}
      {/* CTA FINAL                                                         */}
      {/* ---------------------------------------------------------------- */}
      <section className="section py-24">
        <Reveal>
          <div className="card flex flex-col items-center gap-6 bg-steel-900 p-10 text-center text-white sm:flex-row sm:justify-between sm:text-left">
            <div>
              <h2 className="font-display text-2xl uppercase tracking-tight">
                ¿No encuentras lo que buscas?
              </h2>
              <p className="mt-2 text-steel-300">
                Escríbenos y te decimos si lo tenemos en el mostrador o te lo conseguimos.
              </p>
            </div>
            <Link href="/contacto" className="btn-primary whitespace-nowrap">
              Hablar con nosotros
            </Link>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
