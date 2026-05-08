"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { submitContact } from "@/app/actions/contact";
import { initialContactState } from "@/app/actions/contact-types";

const inputClass =
  "w-full rounded-2xl border border-border bg-surface px-5 py-4 text-base text-foreground-strong placeholder:text-muted shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all duration-200 focus-visible:border-[color:var(--accent)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[color:var(--accent-soft)] hover:border-border-strong md:text-lg";

const labelClass = "mb-2 block text-xs font-semibold uppercase tracking-widest text-foreground/70";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center justify-center rounded-full bg-gradient-to-br from-[color:var(--accent)] to-[color:var(--accent-2)] px-8 py-4 text-base font-semibold text-white shadow-[0_8px_24px_var(--accent-glow)] transition-all duration-200 hover:scale-[1.02] hover:shadow-[0_12px_32px_var(--accent-glow)] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[color:var(--accent-soft)]"
    >
      {pending ? "Enviando…" : "Enviar"}
    </button>
  );
}

export function ContactForm() {
  const [state, formAction] = useActionState(submitContact, initialContactState);

  return (
    <form action={formAction} className="space-y-7" noValidate>
      <div className="grid gap-7 sm:grid-cols-2">
        <div>
          <label htmlFor="nombre" className={labelClass}>
            Nombre
          </label>
          <input
            id="nombre"
            name="nombre"
            type="text"
            required
            minLength={2}
            autoComplete="name"
            placeholder="Tu nombre"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="email" className={labelClass}>
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="tu@email.com"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="presupuesto" className={labelClass}>
          Presupuesto (USD)
        </label>
        <select
          id="presupuesto"
          name="presupuesto"
          required
          defaultValue=""
          className={`${inputClass} cursor-pointer`}
        >
          <option value="" disabled>
            Elegí un rango
          </option>
          <option value="100-200">USD 100 – 200</option>
          <option value="200-500">USD 200 – 500</option>
          <option value="500+">USD 500 o más</option>
        </select>
      </div>

      <div>
        <label htmlFor="telefono" className={labelClass}>
          Teléfono <span className="text-muted/60">(opcional)</span>
        </label>
        <input
          id="telefono"
          name="telefono"
          type="tel"
          autoComplete="tel"
          placeholder="300 000 0000"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="descripcion" className={labelClass}>
          Contame brevemente tu proyecto <span className="text-muted/60">(opcional)</span>
        </label>
        <textarea
          id="descripcion"
          name="descripcion"
          rows={6}
          maxLength={1000}
          placeholder="¿Qué necesitás? ¿Plazos? ¿Stack actual?"
          className={`${inputClass} resize-y`}
        />
      </div>

      <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
        <SubmitButton />
        {state.message && (
          <p
            role={state.ok ? "status" : "alert"}
            aria-live="polite"
            className={`text-sm ${
              state.ok ? "text-[color:var(--accent)]" : "text-rose-500"
            }`}
          >
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}
