// =============================================================
// 🔧 CONFIGURACIÓN GENERAL DEL SITIO
// Este es el archivo PRINCIPAL para personalizar la ferretería:
// nombre, contacto, horarios, redes sociales y menú.
// Cambia los valores de abajo; no necesitas tocar los componentes.
// =============================================================

export type NavItem = { label: string; href: string; badge?: string };

export const siteConfig: {
  name: string;
  tagline: string;
  currency: string;
  contact: {
    phone: string;
    whatsapp: string;
    email: string;
    address: string;
    mapsEmbedUrl: string;
  };
  hours: { day: string; time: string }[];
  social: { facebook: string; instagram: string; tiktok: string };
  nav: NavItem[];
} = {
  // ✏️ Nombre de tu ferretería
  name: "Ferretería Uyuni",
  tagline: "Todo para tu obra, taller y hogar",
  // ✏️ Moneda mostrada en precios (ProductCard, detalle y dashboard)
  currency: "Bs",

  // ✏️ Datos de contacto — se usan en el footer, navbar y /contacto
  contact: {
    phone: "+591 2 693 4521",
    whatsapp: "https://wa.me/59126934521",
    email: "contacto@ferreteriauyuni.com",
    // 📍 Dirección de ejemplo (inventada) en Uyuni, Potosí, Bolivia.
    // Cámbiala por la dirección real de tu local.
    address: "Calle Avaroa esq. Arce, Uyuni, Potosí, Bolivia",
    // Mapa sin necesidad de API key: Google Maps "embed por búsqueda".
    // ✏️ Cambia el texto después de "q=" por tu dirección real.
    mapsEmbedUrl:
      "https://www.google.com/maps?q=" +
      encodeURIComponent("Calle Avaroa esq. Arce, Uyuni, Bolivia") +
      "&output=embed",
  },

  // ✏️ Horario de atención (se muestra en el footer y en /contacto)
  hours: [
    { day: "Lunes a viernes", time: "8:00 am – 7:00 pm" },
    { day: "Sábado", time: "9:00 am – 5:00 pm" },
    { day: "Domingo", time: "Cerrado" },
  ],

  // ✏️ Redes sociales — deja "" en las que no uses y no se mostrarán
  social: {
    facebook: "https://facebook.com/",
    instagram: "https://instagram.com/",
    tiktok: "",
  },

  // ✏️ Enlaces del menú principal (Navbar) — agrega/quita según necesites
  // `badge` (opcional) muestra una etiqueta pequeña junto al enlace.
  nav: [
    { label: "Inicio", href: "/" },
    { label: "Productos", href: "/productos" },
    { label: "Taller", href: "/taller", badge: "Juego" },
    { label: "Contacto", href: "/contacto" },
    { label: "Dashboard", href: "/dashboard" },
  ],
};

// =============================================================
// 🔌 CATÁLOGO DE PRODUCTOS
// -------------------------------------------------------------
// No existe una API pública de productos de ferretería, y la API
// genérica que se usaba antes (DummyJSON) devolvía artículos que no
// tenían nada que ver con un negocio de este tipo (celulares, ropa,
// maquillaje...), así que se quitó.
//
// El catálogo ahora vive en lib/data.ts (productos genéricos de
// ferretería, editables por ti) y se sirve a través de las rutas
// internas app/api/products y app/api/categories — así que el resto
// del sitio (catálogo, búsqueda, dashboard) sigue funcionando igual
// que si viniera de una API externa.
//
// Lo único que SÍ sigue siendo una API real es placehold.co, usada
// para generar las imágenes de cada producto (ver lib/data.ts).
//
// 👉 PARA PRODUCCIÓN: conecta tu propio inventario reescribiendo
// las funciones de lib/products.ts (getProducts, getProduct,
// getCategories) para que lean de tu backend, WooCommerce, Shopify,
// Airtable, una hoja de cálculo publicada, etc.
// =============================================================

// Umbral de inventario bajo usado en el Dashboard (unidades)
export const LOW_STOCK_THRESHOLD = 15;

// =============================================================
// 🔐 ACCESO AL DASHBOARD (demo)
// -------------------------------------------------------------
// Usuario y contraseña para entrar a /dashboard. Esto es solo una
// cortina de acceso simple para una demo: la validación ocurre en
// el navegador (components/DashboardLogin.tsx) y NO es segura para
// producción real, porque cualquiera puede ver el código fuente.
//
// 👉 PARA PRODUCCIÓN: reemplaza esto por autenticación real, por
// ejemplo NextAuth.js (https://next-auth.js.org) con usuarios en
// una base de datos, o un proveedor como Clerk o Auth0.
// =============================================================
export const DASHBOARD_CREDENTIALS = {
  username: "admin",
  password: "123",
};
