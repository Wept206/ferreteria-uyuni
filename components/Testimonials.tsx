import { testimonials } from "@/lib/data";
import Reveal from "./Reveal";

export default function Testimonials() {
  return (
    <div className="grid gap-6 sm:grid-cols-3">
      {testimonials.map((t, i) => (
        <Reveal key={t.name} delay={i * 0.1}>
          <figure className="card h-full p-6">
            <blockquote className="text-steel-600">“{t.quote}”</blockquote>
            <figcaption className="mt-4 text-sm">
              <span className="font-medium text-steel-900">{t.name}</span>
              <span className="text-steel-400"> — {t.role}</span>
            </figcaption>
          </figure>
        </Reveal>
      ))}
    </div>
  );
}
