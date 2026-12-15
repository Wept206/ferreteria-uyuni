"use client";

import { motion } from "framer-motion";

export interface BarChartDatum {
  label: string;
  value: number;
}

// Gráfica de barras horizontal hecha a mano (sin librería externa),
// pensada para pocos elementos como "productos por categoría".
export default function BarChart({ data }: { data: BarChartDatum[] }) {
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="space-y-3">
      {data.map((d, i) => (
        <div key={d.label}>
          <div className="mb-1 flex justify-between text-sm">
            <span className="text-steel-600">{d.label}</span>
            <span className="font-medium text-steel-800">{d.value}</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-steel-100">
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: `${(d.value / max) * 100}%` }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.05, ease: "easeOut" }}
              className="h-full rounded-full bg-brand-500"
            />
          </div>
        </div>
      ))}
    </div>
  );
}
