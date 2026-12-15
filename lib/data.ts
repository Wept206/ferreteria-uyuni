import type { Product } from "./types";

// =============================================================
// ✏️ CATÁLOGO DE PRODUCTOS (datos de ejemplo, genéricos)
// -------------------------------------------------------------
// Edita, agrega o quita productos libremente. Cada uno necesita:
// id (único), title, description, category (slug), categoryName
// (texto que se muestra), price, stock, rating, brand.
//
// Las imágenes son ilustraciones genéricas (SVG) guardadas en
// /public/productos/<nombre>.svg. Cada producto indica cuál usar
// con `image`. Para producción, cambia `thumbnail`/`images` por
// fotos reales de tus productos (súbelas a /public o a tu CMS).
// Desde el Dashboard también puedes agregar productos nuevos con
// una ilustración genérica, una foto subida o una URL.
// =============================================================

// Ilustraciones disponibles en /public/productos (las usa también
// el formulario "Agregar producto" del Dashboard).
export const GENERIC_IMAGES = [
  "taladro", "rotomartillo", "esmeriladora", "sierra", "martillo",
  "desarmador", "llave", "cinta-metrica", "nivel", "tubo", "valvula",
  "teflon", "cable", "apagador", "foco", "pintura", "brocha", "rodillo",
  "manguera", "tijeras", "candado", "cerradura", "casco", "guantes", "caja",
] as const;

export function genericImage(name: string) {
  return `/productos/${name}.svg`;
}

// Ilustración por defecto según la categoría (para productos nuevos)
export const CATEGORY_DEFAULT_IMAGE: Record<string, string> = {
  "herramientas-electricas": "taladro",
  "herramientas-manuales": "martillo",
  plomeria: "tubo",
  electricidad: "foco",
  pintura: "pintura",
  jardin: "manguera",
  cerrajeria: "candado",
  seguridad: "casco",
};

type RawProduct = Omit<Product, "thumbnail" | "images"> & { categoryName: string; image: string };

const RAW_PRODUCTS: RawProduct[] = [
  { id: 1, image: "taladro", title: "Taladro percutor 710W", description: "Taladro percutor de 1/2\" con velocidad variable, ideal para concreto, madera y metal.", category: "herramientas-electricas", categoryName: "Herramientas eléctricas", price: 389.9, stock: 14, rating: 4.6, brand: "Truper" },
  { id: 2, image: "esmeriladora", title: "Esmeriladora angular 4 1/2\"", description: "Esmeriladora de 820W para corte y desbaste de metal, incluye disco de corte.", category: "herramientas-electricas", categoryName: "Herramientas eléctricas", price: 329.0, stock: 9, rating: 4.4, brand: "Bosch" },
  { id: 3, image: "rotomartillo", title: "Rotomartillo SDS-Plus", description: "Rotomartillo de 800W con 3 funciones: taladrar, percutir y cincelar.", category: "herramientas-electricas", categoryName: "Herramientas eléctricas", price: 745.0, stock: 5, rating: 4.8, brand: "Makita" },
  { id: 4, image: "sierra", title: "Sierra circular 7 1/4\"", description: "Sierra circular de 1400W con guía láser y ajuste de profundidad.", category: "herramientas-electricas", categoryName: "Herramientas eléctricas", price: 560.0, stock: 7, rating: 4.5, brand: "DeWalt" },
  { id: 5, image: "martillo", title: "Martillo de uña 16 oz", description: "Martillo de acero forjado con mango ergonómico antideslizante.", category: "herramientas-manuales", categoryName: "Herramientas manuales", price: 59.9, stock: 32, rating: 4.3, brand: "Truper" },
  { id: 6, image: "desarmador", title: "Juego de desarmadores (6 pzas)", description: "Set de desarmadores planos y de cruz, puntas templadas.", category: "herramientas-manuales", categoryName: "Herramientas manuales", price: 89.5, stock: 25, rating: 4.2, brand: "Urrea" },
  { id: 7, image: "llave", title: "Llave ajustable 10\"", description: "Llave perica de acero al cromo vanadio, apertura de hasta 30mm.", category: "herramientas-manuales", categoryName: "Herramientas manuales", price: 72.0, stock: 18, rating: 4.1, brand: "Pretul" },
  { id: 8, image: "cinta-metrica", title: "Cinta métrica 5m", description: "Flexómetro con carcasa de goma y freno automático.", category: "herramientas-manuales", categoryName: "Herramientas manuales", price: 35.0, stock: 40, rating: 4.4, brand: "Truper" },
  { id: 9, image: "nivel", title: "Nivel de burbuja 60cm", description: "Nivel de aluminio con 3 viales de alta precisión.", category: "herramientas-manuales", categoryName: "Herramientas manuales", price: 64.0, stock: 12, rating: 4.3, brand: "Stanley" },
  { id: 10, image: "tubo", title: "Tubo PVC 1/2\" x 6m", description: "Tubo de PVC hidráulico cédula 40, para instalaciones de agua fría.", category: "plomeria", categoryName: "Plomería", price: 28.5, stock: 60, rating: 4.0, brand: "Pavco" },
  { id: 11, image: "valvula", title: "Llave de paso 1/2\"", description: "Válvula de esfera de bronce para corte de agua.", category: "plomeria", categoryName: "Plomería", price: 42.0, stock: 22, rating: 4.2, brand: "Pretul" },
  { id: 12, image: "teflon", title: "Cinta teflón (10 pzas)", description: "Cinta selladora para roscas, paquete con 10 rollos.", category: "plomeria", categoryName: "Plomería", price: 18.0, stock: 50, rating: 4.1, brand: "Truper" },
  { id: 13, image: "cable", title: "Cable eléctrico THW #12 (rollo 100m)", description: "Cable de cobre calibre 12 AWG, aislamiento THW 600V.", category: "electricidad", categoryName: "Electricidad", price: 410.0, stock: 8, rating: 4.5, brand: "Condumex" },
  { id: 14, image: "apagador", title: "Apagador sencillo", description: "Apagador de 1 vía, acabado blanco, 10A.", category: "electricidad", categoryName: "Electricidad", price: 15.0, stock: 70, rating: 4.0, brand: "Volteck" },
  { id: 15, image: "foco", title: "Foco LED 9W luz cálida", description: "Foco LED rosca E27, equivalente a 60W incandescente.", category: "electricidad", categoryName: "Electricidad", price: 12.5, stock: 90, rating: 4.6, brand: "Philips" },
  { id: 16, image: "pintura", title: "Pintura vinílica blanca 4L", description: "Pintura vinílica mate para interior y exterior, alto rendimiento.", category: "pintura", categoryName: "Pintura y acabados", price: 165.0, stock: 20, rating: 4.3, brand: "Comex" },
  { id: 17, image: "brocha", title: "Brocha de cerda 3\"", description: "Brocha de cerda natural, ideal para esmaltes y barnices.", category: "pintura", categoryName: "Pintura y acabados", price: 22.0, stock: 35, rating: 4.0, brand: "Truper" },
  { id: 18, image: "rodillo", title: "Rodillo para pintura 9\"", description: "Rodillo de felpa con mango, incluye charola.", category: "pintura", categoryName: "Pintura y acabados", price: 38.0, stock: 28, rating: 4.1, brand: "Pretul" },
  { id: 19, image: "manguera", title: "Manguera de jardín 15m", description: "Manguera reforzada de 1/2\" con conectores incluidos.", category: "jardin", categoryName: "Jardín y exterior", price: 95.0, stock: 16, rating: 4.2, brand: "Truper" },
  { id: 20, image: "tijeras", title: "Tijeras para podar", description: "Tijeras de podar con hojas de acero inoxidable y mango antideslizante.", category: "jardin", categoryName: "Jardín y exterior", price: 68.0, stock: 10, rating: 4.4, brand: "Fiskars" },
  { id: 21, image: "candado", title: "Candado de seguridad 50mm", description: "Candado de acero endurecido con arco protegido.", category: "cerrajeria", categoryName: "Cerrajería", price: 48.0, stock: 24, rating: 4.3, brand: "Viro" },
  { id: 22, image: "cerradura", title: "Cerradura de pomo", description: "Cerradura para puerta interior, incluye llaves y herrajes.", category: "cerrajeria", categoryName: "Cerrajería", price: 110.0, stock: 13, rating: 4.1, brand: "Kwikset" },
  { id: 23, image: "casco", title: "Casco de seguridad", description: "Casco de protección industrial, ajuste con matraca.", category: "seguridad", categoryName: "Seguridad industrial", price: 75.0, stock: 19, rating: 4.2, brand: "3M" },
  { id: 24, image: "guantes", title: "Guantes de carnaza", description: "Guantes de carnaza reforzados para trabajo pesado.", category: "seguridad", categoryName: "Seguridad industrial", price: 32.0, stock: 45, rating: 4.0, brand: "Truper" },
];

export const PRODUCTS: Product[] = RAW_PRODUCTS.map(({ image, ...p }) => ({
  ...p,
  thumbnail: genericImage(image),
  images: [genericImage(image)],
}));

// Nombre legible de cada categoría (slug -> texto mostrado en la UI)
export const CATEGORY_NAMES: Record<string, string> = Object.fromEntries(
  RAW_PRODUCTS.map((p) => [p.category, p.categoryName])
);

// =============================================================
// ✏️ DEPARTAMENTOS / SERVICIOS que se muestran en el inicio
// =============================================================
export const services = [
  {
    title: "Herramientas eléctricas",
    description:
      "Taladros, rotomartillos, sierras y esmeriladoras de las marcas que ya conoces.",
    icon: "drill",
  },
  {
    title: "Plomería",
    description:
      "Tubería, conexiones, llaves y todo lo necesario para instalaciones hidráulicas.",
    icon: "pipe",
  },
  {
    title: "Electricidad",
    description:
      "Cableado, apagadores, contactos e iluminación para cualquier proyecto.",
    icon: "bolt",
  },
  {
    title: "Pintura y acabados",
    description: "Pinturas, selladores, brochas y rodillos para interior y exterior.",
    icon: "paint",
  },
  {
    title: "Jardín y exterior",
    description: "Herramientas de jardinería, mangueras y accesorios de riego.",
    icon: "leaf",
  },
  {
    title: "Cerrajería",
    description: "Candados, cerraduras, bisagras y herrajes para puertas y ventanas.",
    icon: "lock",
  },
];

export const testimonials = [
  {
    name: "Mario Delgado",
    role: "Contratista",
    quote:
      "Encuentro todo en un solo lugar y el personal siempre sabe recomendarme el material correcto para cada trabajo.",
  },
  {
    name: "Laura Nájera",
    role: "Dueña de taller de carpintería",
    quote:
      "Los precios son justos y el inventario rara vez falla. Ya es mi proveedor de cabecera.",
  },
  {
    name: "Esteban Quispe",
    role: "Cliente frecuente",
    quote:
      "Fui por un repuesto urgente un sábado y lo tenían. Además me explicaron cómo instalarlo.",
  },
];

// Pedidos de ejemplo para el Dashboard (NO son datos reales).
// En producción, esto debería venir de tu sistema de ventas/POS.
export const sampleOrders = [
  { id: "P-1042", client: "Constructora Salar", total: 4850, status: "Entregado" },
  { id: "P-1041", client: "Taller Hnos. Mamani", total: 1290, status: "En preparación" },
  { id: "P-1040", client: "María Fernanda Luna", total: 320, status: "Entregado" },
  { id: "P-1039", client: "Hotel de Sal Uyuni", total: 7640, status: "Pendiente de pago" },
  { id: "P-1038", client: "Carlos Jiménez", total: 560, status: "Entregado" },
];
