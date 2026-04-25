const LINKS = [
  { label: "Inicio", href: "#inicio" },
  { label: "Sobre mí", href: "#sobre-mi" },
  { label: "Tecnologías", href: "#tecnologias" },
];

export function Nav() {
  return (
    <nav className="fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <div className="flex items-center gap-1 rounded-full border border-border bg-background/60 p-1.5 shadow-lg shadow-black/40 backdrop-blur-md">
        <a
          href="#inicio"
          aria-label="Santiago Lozano - Inicio"
          className="rounded-full bg-[color:var(--accent)] px-4 py-2 text-sm font-bold tracking-tight text-background shadow-[0_0_24px_var(--accent-glow)] transition-transform duration-200 hover:scale-[1.03]"
        >
          SL
        </a>
        <ul className="flex items-center">
          {LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="rounded-full px-3 py-2 text-sm text-muted transition-colors duration-200 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent)] sm:px-4"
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
