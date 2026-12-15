import CornerScrews from "@/components/fx/Screws";
import { Wrench, Droplets, Zap, PaintRoller, Leaf, Lock, type LucideIcon } from "lucide-react";

// Mapa de ícono por nombre (ver lib/data.ts -> services[].icon)
// ✏️ Agrega más íconos aquí si agregas nuevos servicios.
const ICONS: Record<string, LucideIcon> = {
  drill: Wrench,
  pipe: Droplets,
  bolt: Zap,
  paint: PaintRoller,
  leaf: Leaf,
  lock: Lock,
};

export default function ServiceCard({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon: string;
}) {
  const Icon = ICONS[icon] ?? Wrench;

  return (
    <div className="card group relative h-full p-6 transition-colors hover:border-brand-300">
      {/* Placa atornillada: los tornillos giran en hover */}
      <CornerScrews />
      <div className="flex h-11 w-11 items-center justify-center rounded-md bg-brand-50 text-brand-600 transition-transform duration-500 group-hover:-rotate-12">
        <Icon size={22} strokeWidth={2} />
      </div>
      <h3 className="mt-4 font-display text-lg uppercase tracking-tight text-steel-900">
        {title}
      </h3>
      <p className="mt-2 text-sm text-steel-500">{description}</p>
    </div>
  );
}
