// Tipo de producto normalizado que usa todo el sitio.
// Si cambias de API (ver lib/site-config.ts), ajusta aquí los campos
// y el "normalizador" en app/api/products/route.ts.
export interface Product {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  rating: number;
  brand: string;
  thumbnail: string;
  images: string[];
  // true = agregado desde el Dashboard (se puede eliminar desde ahí)
  custom?: boolean;
  // Nombre legible de la categoría (solo en productos agregados)
  categoryName?: string;
}

// Datos que envía el formulario "Agregar producto" del Dashboard
export interface NewProductInput {
  title: string;
  description: string;
  category: string;
  categoryName?: string;
  price: number;
  stock: number;
  brand: string;
  image: string; // ruta /productos/x.svg, URL https o data:image/... (foto subida)
}

export interface Category {
  slug: string;
  name: string;
}
