import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // 🎨 PALETA DE MARCA — cámbiala aquí y se actualiza en todo el sitio.
        // "brand" = naranja (acento principal: botones, enlaces activos, precios)
        brand: {
          50: "#fff3eb",
          100: "#ffe3cf",
          200: "#ffc498",
          300: "#ff9d5c",
          400: "#fb7a2e",
          500: "#f15a0f", // naranja principal
          600: "#d6480a",
          700: "#b1380c",
          800: "#8c2e10",
          900: "#722810",
        },
        // "steel" = gris (texto, fondos secundarios, bordes)
        steel: {
          50: "#f7f7f8",
          100: "#eeeef0",
          200: "#d9dade",
          300: "#b7b9c0",
          400: "#8d919b",
          500: "#6b6f7a",
          600: "#53565f",
          700: "#42444c",
          800: "#2c2e34",
          900: "#1b1c20",
        },
      },
      fontFamily: {
        // Encabezados: condensada/industrial. Cuerpo: neutra y legible.
        display: ["var(--font-oswald)", "sans-serif"],
        body: ["var(--font-inter)", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(27,28,32,0.06), 0 8px 24px -12px rgba(27,28,32,0.15)",
      },
    },
  },
  plugins: [],
};
export default config;
