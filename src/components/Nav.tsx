const LINKS = [
  { label: "Inicio", href: "#inicio" },
  { label: "Sobre mí", href: "#sobre-mi" },
  { label: "Tecnologías", href: "#tecnologias" },
  { label: "Contactame", href: "#contacto" },
];

export function Nav() {
  return (
    <nav className="fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <div className="glass flex items-center gap-1 rounded-full border border-border p-1.5 shadow-[0_8px_30px_rgba(15,23,42,0.06)]">
        <a
          href="#inicio"
          aria-label="Santiago Lozano - Inicio"
          className="rounded-full bg-gradient-to-br from-[color:var(--accent)] to-[color:var(--accent-2)] px-4 py-2 text-sm font-bold tracking-tight text-white shadow-[0_4px_16px_var(--accent-glow)] transition-transform duration-200 hover:scale-[1.03]"
        >
          SL
        </a>
        <ul className="flex items-center">
          {LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="rounded-full px-3 py-2 text-sm text-foreground/70 transition-colors duration-200 hover:text-foreground-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent)] sm:px-4"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
