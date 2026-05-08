"use client";

import { useEffect, useState } from "react";
import { Contact } from "@/components/sections/Contact";

const NAME = "Santiago Lozano";
const ROLE = "Desarrollador Frontend";
const RESUME =
  "Desarrollador Frontend con más de 5 años de experiencia construyendo aplicaciones web de alto rendimiento. Especializado en React.js, Angular 16+ y arquitecturas escalables. Apasionado por integrar agentes de IA para maximizar la productividad y automatizar flujos de trabajo.";
const SKILLS = [
  "React",
  "Next.js",
  "Angular",
  "TypeScript",
  "Tailwind CSS",
  "Node.js",
];

const SOCIALS = [
  {
    name: "GitHub",
    href: "https://github.com/slozanoa",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-5 w-5">
        <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.25 5.68.41.35.78 1.05.78 2.12 0 1.53-.01 2.76-.01 3.13 0 .31.21.67.8.56C20.21 21.39 23.5 17.08 23.5 12 23.5 5.65 18.35.5 12 .5z" />
      </svg>
    ),
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/slozanoa/",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-5 w-5">
        <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.37V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.55V9h3.57v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0z" />
      </svg>
    ),
  },
];

const TYPE_SPEED = 90;
const ROLE_DELAY = 350;
const RESUME_DELAY = 700;
const SKILLS_DELAY = 1100;
const SOCIALS_DELAY = 1500;

export default function Home() {
  const [typed, setTyped] = useState("");
  const [showRole, setShowRole] = useState(false);
  const [showResume, setShowResume] = useState(false);
  const [showSkills, setShowSkills] = useState(false);
  const [showSocials, setShowSocials] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setTyped(NAME);
      setShowRole(true);
      setShowResume(true);
      setShowSkills(true);
      setShowSocials(true);
      return;
    }

    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setTyped(NAME.slice(0, i));
      if (i >= NAME.length) {
        clearInterval(id);
        setTimeout(() => setShowRole(true), ROLE_DELAY);
        setTimeout(() => setShowResume(true), RESUME_DELAY);
        setTimeout(() => setShowSkills(true), SKILLS_DELAY);
        setTimeout(() => setShowSocials(true), SOCIALS_DELAY);
      }
    }, TYPE_SPEED);

    return () => clearInterval(id);
  }, []);

  return (
    <main className="flex flex-1 flex-col">
      <section
        id="inicio"
        className="flex min-h-dvh scroll-mt-24 items-center justify-center px-6 pt-24"
      >
       <div className="w-full max-w-2xl">
        <h1
          className="text-5xl font-semibold tracking-tight md:text-7xl"
          aria-label={NAME}
        >
          <span className="gradient-text" aria-hidden="true">{typed}</span>
          <span className="caret" aria-hidden="true" />
        </h1>

        <p
          className="mt-3 text-base text-muted md:text-lg"
          style={{ visibility: showRole ? "visible" : "hidden" }}
        >
          {showRole && <span className="fade-up inline-block">{ROLE}</span>}
        </p>

        <p
          id="sobre-mi"
          className="mt-6 max-w-prose scroll-mt-32 text-sm leading-relaxed text-muted md:text-base"
          style={{ visibility: showResume ? "visible" : "hidden" }}
        >
          {showResume && <span className="fade-up inline-block">{RESUME}</span>}
        </p>

        <ul
          id="tecnologias"
          className="mt-10 flex scroll-mt-32 flex-wrap gap-2"
          style={{ visibility: showSkills ? "visible" : "hidden" }}
          aria-label="Tecnologías"
        >
          {SKILLS.map((skill, idx) => (
            <li
              key={skill}
              className="fade-up rounded-full border border-border bg-surface px-4 py-1.5 text-sm font-medium text-foreground shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[color:var(--accent)] hover:text-[color:var(--accent)]"
              style={{ animationDelay: `${idx * 70}ms` }}
            >
              {skill}
            </li>
          ))}
        </ul>

        <div
          className="mt-8 flex items-center gap-3"
          style={{ visibility: showSocials ? "visible" : "hidden" }}
        >
          {SOCIALS.map((social, idx) => (
            <a
              key={social.name}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={social.name}
              className="fade-up inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface text-foreground shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[color:var(--accent)] hover:text-[color:var(--accent)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[color:var(--accent-soft)]"
              style={{ animationDelay: `${idx * 100}ms` }}
            >
              {social.icon}
            </a>
          ))}
        </div>
       </div>
      </section>
      <Contact />
    </main>
  );
}
