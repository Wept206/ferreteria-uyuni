import { siteConfig } from "@/lib/site-config";
import ContactForm from "@/components/ContactForm";
import SectionHeading from "@/components/SectionHeading";
import Reveal from "@/components/Reveal";

export default function ContactoPage() {
  return (
    <main className="section py-16">
      <SectionHeading
        title="Contacto"
        description="Escríbenos, llámanos o pasa directo al mostrador."
      />

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <Reveal>
          <div className="card p-6 sm:p-8">
            <ContactForm />
          </div>
        </Reveal>

        <Reveal delay={0.1} className="space-y-6">
          <div className="card p-6">
            <h3 className="font-display uppercase tracking-tight text-steel-900">
              Dirección
            </h3>
            <p className="mt-2 text-steel-500">{siteConfig.contact.address}</p>
            <p className="mt-1 text-steel-500">{siteConfig.contact.phone}</p>
            <p className="text-steel-500">{siteConfig.contact.email}</p>
          </div>

          <div className="card p-6">
            <h3 className="font-display uppercase tracking-tight text-steel-900">
              Horario
            </h3>
            <ul className="mt-2 space-y-1 text-steel-500">
              {siteConfig.hours.map((h) => (
                <li key={h.day} className="flex justify-between gap-4">
                  <span>{h.day}</span>
                  <span>{h.time}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* ✏️ Cambia mapsEmbedUrl en lib/site-config.ts por tu ubicación real */}
          <div className="card overflow-hidden">
            <iframe
              src={siteConfig.contact.mapsEmbedUrl}
              width="100%"
              height="260"
              style={{ border: 0 }}
              loading="lazy"
              title="Ubicación de la ferretería"
            />
          </div>
        </Reveal>
      </div>
    </main>
  );
}
