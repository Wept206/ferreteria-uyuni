import type { Metadata } from "next";
import { Oswald, Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Providers from "@/components/Providers";
import { siteConfig } from "@/lib/site-config";

const oswald = Oswald({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-oswald",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: `${siteConfig.name} — ${siteConfig.tagline}`,
  description:
    "Herramientas, materiales y asesoría para tu obra, taller o proyecto en casa.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        {/* Decide antes de pintar si se salta la intro de la persiana
            (ya vista en esta sesión o el sistema pide reducir movimiento). */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem("shutter-seen")||matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.dataset.shutter="skip"}}catch(e){}`,
          }}
        />
        <noscript>
          <style>{`.shutter-intro{display:none}`}</style>
        </noscript>
      </head>
      <body
        className={`${oswald.variable} ${inter.variable} font-body bg-white text-steel-800 antialiased`}
      >
        <Providers>
          <Navbar />
          {children}
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
