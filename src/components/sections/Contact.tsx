import { ContactForm } from "@/components/ContactForm";

export function Contact() {
  return (
    <section
      id="contacto"
      className="scroll-mt-24 px-6 py-24 md:py-32"
      aria-labelledby="contacto-heading"
    >
      <div className="mx-auto grid w-full max-w-5xl gap-12 md:grid-cols-[1fr_1.2fr] md:gap-16">
        <header className="md:sticky md:top-28 md:self-start">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium uppercase tracking-widest text-[color:var(--accent)] shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <span className="status-dot" aria-hidden="true" />
            Hablemos
          </span>
          <h2
            id="contacto-heading"
            className="mt-5 text-4xl font-semibold tracking-tight md:text-5xl"
          >
            <span className="gradient-text">Contactame</span>
          </h2>
          <p className="mt-5 text-base leading-relaxed text-foreground md:text-lg">
            Contame qué necesitás y te respondo en menos de{" "}
            <span className="font-medium text-foreground-strong">24 horas</span>.
            Todos los campos son simples, prometo.
          </p>
          <ul className="mt-10 space-y-4 text-sm text-foreground">
            <li className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[color:var(--accent-soft)] text-[color:var(--accent)]"
              >
                ✓
              </span>
              Disponible para nuevos proyectos
            </li>
            <li className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[color:var(--accent-soft)] text-[color:var(--accent)]"
              >
                ✓
              </span>
              Medellín, Colombia · GMT-5
            </li>
            <li className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[color:var(--accent-soft)] text-[color:var(--accent)]"
              >
                ✓
              </span>
              Respuesta en menos de 24 h
            </li>
          </ul>
        </header>

        <div className="card p-6 md:p-8">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
