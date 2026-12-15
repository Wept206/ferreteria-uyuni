import { siteConfig } from "./site-config";

// ✏️ Cambia el formato de precio aquí si lo necesitas (separadores,
// símbolo antes/después, etc.). La moneda se define en site-config.ts.
export function formatPrice(price: number) {
  return `${siteConfig.currency} ${price.toFixed(2)}`;
}
