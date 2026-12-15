# Ferretería Uyuni 🧰

Sitio completo para una ferretería, hecho con **Next.js 14 (App Router)**,
**TypeScript**, **Tailwind CSS** y **Framer Motion**.

## Qué incluye
- **Inicio** (`/`): hero, departamentos/servicios, productos destacados y testimonios.
- **Catálogo** (`/productos`): búsqueda, filtro por categoría y paginación.
- **Detalle de producto** (`/productos/[id]`).
- **Contacto** (`/contacto`): formulario con validación + datos de la tienda + mapa de Uyuni.
- **Dashboard** (`/dashboard`): protegido con usuario y contraseña, estadísticas de
  inventario y pedidos de ejemplo.
- **El Taller** (`/taller`): minijuego sandbox con herramientas y física real
  (ver abajo). Se abre desde el menú ("Taller"), el botón "Jugar en el taller"
  del hero y la sección "El Taller de Uyuni" del inicio.

## Animaciones de ferretería (v2)
Todas son ligeras y respetan "reducir movimiento" del sistema
(`MotionConfig reducedMotion="user"` en `components/Providers.tsx`).

| Animación | Dónde | Archivo |
|---|---|---|
| Persiana metálica con candado que se abre al entrar (una vez por sesión, clic para saltar) | Inicio | `components/fx/ShutterIntro.tsx` |
| Chispas de amoladora al hacer clic y al pasar sobre "Ver catálogo" | Hero | `components/fx/HeroSparks.tsx` |
| Perno y tuerca que giran con el scroll | Hero | `components/fx/SpinningBolt.tsx` |
| Cursor de llave inglesa | Hero | `.cursor-wrench` en `app/globals.css` |
| Cinta métrica que se extiende con el scroll (marca los metros) | Barra de navegación | `components/fx/TapeMeasureProgress.tsx` |
| Títulos subrayados por una sierra circular que deja franjas de seguridad | Todas las secciones | `components/SectionHeading.tsx` |
| Tornillos en las esquinas que se aprietan al pasar el mouse | Tarjetas del hero y de servicios | `components/fx/Screws.tsx` |
| Etiqueta de precio colgante que se balancea | Tarjetas de producto | `.price-tag` en `app/globals.css` |
| Banco de trabajo animado (martillo, sierra, aserrín, tuerca rodando) | Inicio | `components/TallerTeaser.tsx` |
| Regla de carpintero | Footer | `components/Footer.tsx` |
| Letrero "404 · Fuera de stock" colgado de cadenas | Página 404 | `app/not-found.tsx` |

## El Taller (`/taller`)
Un banco de trabajo con física 2D ([matter-js](https://brm.io/matter-js/),
que solo se descarga al abrir esa página).

**Herramientas** (teclas 1–7): Mano (arrastrar y lanzar), Martillo (clava dos
piezas donde se tocan, o una pieza a la pared), Taladro (mantén presionado:
atornilla una bisagra que gira; en el centro de una rueda le pone eje), Sierra
(arrastra una línea para cortar), Brocha (pinta), Imán (atrae metal) y Barreta
(retira piezas).

**Materiales** (teclas T, V, L, C, R, N): tabla y viga (arrastra para dibujarlas
del largo que quieras), ladrillo, caja, rueda y un puñado de tuercas.

**Controles:** P pausa, G cambia la gravedad (Tierra, Luna, cero), M sonido,
"Armar carretilla" arma un ejemplo y "Limpiar" vacía el banco.
Hay 8 retos (logros) y un récord de altura de torre que se guardan en el
navegador (`localStorage`).

| Qué quieres cambiar | Archivo |
|---|---|
| Herramientas, materiales, textos de ayuda | `components/taller/Workshop.tsx` |
| Física, escena inicial, reglas | `components/taller/engine.ts` |
| Dibujo del fondo, texturas y herramientas | `components/taller/art.ts` |
| Retos | `components/taller/achievements.ts` |
| Sonidos (sintetizados, sin archivos) | `components/taller/sfx.ts` |

## De dónde salen los datos
El catálogo (productos genéricos de ferretería: herramientas, plomería,
electricidad, pintura, jardín, cerrajería y seguridad) vive en
**`lib/data.ts`** — edítalo libremente. Cada producto usa una
**ilustración genérica** (SVG) de `public/productos/` — hay 25
(taladro, martillo, llave, tubo, foco, pintura, candado, casco, caja…).
Cámbialas por fotos reales cuando las tengas.

### Agregar productos desde el Dashboard
En `/dashboard` → **Agregar producto**: nombre, marca, categoría (o una
nueva), precio, stock, descripción e imagen. La imagen puede ser una
ilustración genérica, una **foto subida** (se achica a 800px en el
navegador) o una **URL https**. Los productos agregados aparecen primero
en el catálogo y en el inicio, y se pueden eliminar desde la tabla
"Productos" del panel (los de `lib/data.ts` no se borran desde ahí).

Se guardan en `data/productos-agregados.json` (se crea solo; bórralo
para volver al catálogo original). ⚠️ En hostings serverless como Vercel
el disco es de solo lectura: ahí viven solo en memoria y se pierden al
reiniciar. Para producción usa una base de datos (Supabase, Firebase…)
en `lib/products.ts` y protege `POST/DELETE /api/products` con
autenticación real.

Toda la lógica de "catálogo" pasa por **`lib/products.ts`**: es el único
archivo que necesitas reescribir si conectas tu propio inventario,
WooCommerce, Shopify, Airtable, etc. El resto del sitio no cambia.

## Acceso al Dashboard
- **Usuario:** `admin`
- **Contraseña:** `123`

⚠️ Es solo una cortina de acceso para esta demo (`components/DashboardLogin.tsx`):
la validación ocurre en el navegador, así que **no es segura para producción**.
Antes de publicar el sitio de verdad, cambia esto por autenticación real
(por ejemplo [NextAuth.js](https://next-auth.js.org), Clerk o Auth0).

## Dónde personalizar (busca los comentarios ✏️)
| Qué quieres cambiar | Archivo |
|---|---|
| Nombre, teléfono, dirección, horario, redes, menú, moneda | `lib/site-config.ts` |
| Usuario/contraseña del dashboard | `lib/site-config.ts` (`DASHBOARD_CREDENTIALS`) |
| Colores de marca (naranja/gris) | `tailwind.config.ts` |
| Productos, departamentos y testimonios | `lib/data.ts` |
| Conectar tu propia API/inventario | `lib/products.ts` |
| Envío real del formulario de contacto | `components/ContactForm.tsx` |
| Textos del hero y CTA final | `app/page.tsx` |
| Quitar la intro de la persiana | borra `<ShutterIntro />` en `app/page.tsx` |

## Ejecutar en local
```bash
npm install
npm run dev
```
Abre http://localhost:3000

## Desplegar en Vercel
Instrucciones completas al final de la respuesta de Claude.
# ferreteria-uyuni
# ferreteria-uyuni
