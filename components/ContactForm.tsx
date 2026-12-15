"use client";

import { useState, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Status = "idle" | "sending" | "sent" | "error";

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate(form: HTMLFormElement) {
    const data = new FormData(form);
    const nextErrors: Record<string, string> = {};

    if (!String(data.get("name") ?? "").trim()) {
      nextErrors.name = "Dinos tu nombre.";
    }
    const email = String(data.get("email") ?? "").trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      nextErrors.email = "Escribe un correo válido.";
    }
    if (!String(data.get("message") ?? "").trim()) {
      nextErrors.message = "Cuéntanos qué necesitas.";
    }
    return nextErrors;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setStatus("sending");

    // -----------------------------------------------------------------
    // ✏️ AQUÍ VA TU ENVÍO REAL. Ahora mismo solo se simula con un delay.
    // Opciones sencillas sin backend propio:
    //   - Formspree (https://formspree.io)
    //   - Resend (https://resend.com) desde un API route de Next.js
    //   - EmailJS (https://www.emailjs.com)
    // Ejemplo con Formspree:
    //   await fetch("https://formspree.io/f/TU_ID", {
    //     method: "POST",
    //     headers: { Accept: "application/json" },
    //     body: new FormData(form),
    //   });
    // -----------------------------------------------------------------
    await new Promise((r) => setTimeout(r, 900));

    setStatus("sent");
    form.reset();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div>
        <label htmlFor="name" className="text-sm font-medium text-steel-700">
          Nombre
        </label>
        <input
          id="name"
          name="name"
          type="text"
          className="mt-1.5 w-full rounded-md border border-steel-200 px-3 py-2.5 focus:border-brand-400 focus:outline-none"
          placeholder="Tu nombre"
        />
        {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
      </div>

      <div>
        <label htmlFor="email" className="text-sm font-medium text-steel-700">
          Correo
        </label>
        <input
          id="email"
          name="email"
          type="email"
          className="mt-1.5 w-full rounded-md border border-steel-200 px-3 py-2.5 focus:border-brand-400 focus:outline-none"
          placeholder="tu@correo.com"
        />
        {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
      </div>

      <div>
        <label htmlFor="message" className="text-sm font-medium text-steel-700">
          ¿Qué necesitas?
        </label>
        <textarea
          id="message"
          name="message"
          rows={4}
          className="mt-1.5 w-full rounded-md border border-steel-200 px-3 py-2.5 focus:border-brand-400 focus:outline-none"
          placeholder="Cuéntanos sobre tu proyecto o el producto que buscas"
        />
        {errors.message && (
          <p className="mt-1 text-sm text-red-600">{errors.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={status === "sending"}
        className="btn-primary w-full disabled:opacity-60"
      >
        {status === "sending" ? "Enviando…" : "Enviar mensaje"}
      </button>

      <AnimatePresence>
        {status === "sent" && (
          <motion.p
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-md bg-brand-50 px-4 py-3 text-sm text-brand-700"
          >
            ¡Gracias! Te responderemos a la brevedad.
          </motion.p>
        )}
      </AnimatePresence>
    </form>
  );
}
