import type { Metadata } from "next";
import Workshop from "@/components/taller/Workshop";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: `El Taller — minijuego | ${siteConfig.name}`,
  description:
    "Banco de trabajo con física: clava, atornilla, corta, pinta y construye con las herramientas de la ferretería.",
};

export default function TallerPage() {
  return (
    <main className="bg-steel-50">
      <Workshop />
    </main>
  );
}
