"use client";

import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { DASHBOARD_CREDENTIALS } from "@/lib/site-config";

// -------------------------------------------------------------------------
// ⚠️ Esto es solo una cortina de acceso para una DEMO, no autenticación
// real: la validación ocurre en el navegador y el usuario/contraseña
// viven en lib/site-config.ts (DASHBOARD_CREDENTIALS), visibles para
// quien revise el código del sitio. No protege datos sensibles de verdad.
//
// 👉 PARA PRODUCCIÓN: usa autenticación real en el servidor, por ejemplo
// NextAuth.js (https://next-auth.js.org), Clerk o Auth0.
// -------------------------------------------------------------------------
export default function DashboardLogin({ onSuccess }: { onSuccess: () => void }) {
  const [error, setError] = useState("");

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const username = String(data.get("username") ?? "");
    const password = String(data.get("password") ?? "");

    if (
      username === DASHBOARD_CREDENTIALS.username &&
      password === DASHBOARD_CREDENTIALS.password
    ) {
      setError("");
      onSuccess();
    } else {
      setError("Usuario o contraseña incorrectos.");
    }
  }

  return (
    <main className="section flex min-h-[70vh] items-center justify-center py-16">
      <motion.form
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSubmit}
        className="card w-full max-w-sm p-8"
      >
        <h1 className="font-display text-2xl uppercase tracking-tight text-steel-900">
          Acceso al dashboard
        </h1>
        <p className="mt-1 text-sm text-steel-500">
          Solo personal autorizado. (Demo: usuario <strong>admin</strong>, contraseña{" "}
          <strong>123</strong>)
        </p>

        <div className="mt-6 space-y-4">
          <div>
            <label htmlFor="username" className="text-sm font-medium text-steel-700">
              Usuario
            </label>
            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              className="mt-1.5 w-full rounded-md border border-steel-200 px-3 py-2.5 focus:border-brand-400 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="password" className="text-sm font-medium text-steel-700">
              Contraseña
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              className="mt-1.5 w-full rounded-md border border-steel-200 px-3 py-2.5 focus:border-brand-400 focus:outline-none"
            />
          </div>
        </div>

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

        <button type="submit" className="btn-primary mt-6 w-full">
          Entrar
        </button>
      </motion.form>
    </main>
  );
}
