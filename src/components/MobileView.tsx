"use client";

/**
 * MobileView.tsx — clean single-column page for viewports under 900px.
 *
 * Sections: hero, projects, skills (chips), experience, contact.
 * A "Try the full experience" link loads the desktop app (sets a
 * session flag the shell respects).
 *
 * Accessibility: skip-to-content link, ARIA landmarks, visible focus,
 * keyboard-navigable accordion, sufficient contrast (WCAG AA).
 */

import { useState } from "react";
import { contact, contactLinks } from "@/content/contact";
import { projects } from "@/content/projects";
import { experiences, achievements } from "@/content/experience";
import { skills } from "@/content/skills";
import { about } from "@/content/about";

const CATEGORY_LABELS: Record<string, string> = {
  language:  "Languages",
  framework: "Frameworks & Libraries",
  data:      "Data",
  tool:      "Tools & Platforms",
  concept:   "Concepts",
};

export default function MobileView() {
  const [openExp, setOpenExp] = useState<string | null>(null);

  function handleFullExperience() {
    // Session flag so page.tsx renders the desktop app on next load
    try { sessionStorage.setItem("force-desktop", "1"); } catch {}
  }

  return (
    <div className="min-h-screen bg-bg text-text flex flex-col">
      {/* Skip link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-panel focus:text-accent focus:px-3 focus:py-2 focus:rounded focus:border focus:border-accent"
      >
        Skip to content
      </a>

      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <header role="banner" className="bg-panel border-b border-line px-5 pt-12 pb-8">
        <p className="text-[10px] uppercase tracking-[0.2em] text-accent mb-2">
          Mission Control
        </p>
        <h1 className="text-2xl font-display font-semibold text-text">
          {about.name}
        </h1>
        <p className="text-sm text-muted mt-1">{about.title}</p>
        <p className="text-xs text-muted mt-0.5">{about.education}</p>

        <div className="flex flex-wrap gap-2 mt-5">
          {contactLinks.map((l) => (
            <a
              key={l.label}
              href={l.href}
              target={l.href.startsWith("mailto") ? undefined : "_blank"}
              rel="noopener noreferrer"
              className="text-xs px-3 py-1.5 rounded border border-line text-text hover:border-accent hover:text-accent transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            >
              {l.label} ↗
            </a>
          ))}
        </div>

        <a
          href="/?full=1"
          onClick={handleFullExperience}
          className="inline-block mt-6 text-xs px-4 py-2 rounded bg-accent text-bg font-medium hover:opacity-90 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
        >
          Try the full experience →
        </a>
      </header>

      <main id="main-content" role="main" className="flex-1 px-5 py-6 space-y-10 max-w-2xl w-full mx-auto">
        {/* ── About ─────────────────────────────────────────────────── */}
        <section aria-labelledby="about-h">
          <h2 id="about-h" className="text-sm font-display uppercase tracking-[0.15em] text-accent mb-3">
            About
          </h2>
          <div className="space-y-3">
            {about.intro.map((p, i) => (
              <p key={i} className="text-sm leading-relaxed text-text">{p}</p>
            ))}
          </div>
        </section>

        {/* ── Projects ──────────────────────────────────────────────── */}
        <section aria-labelledby="projects-h">
          <h2 id="projects-h" className="text-sm font-display uppercase tracking-[0.15em] text-accent mb-3">
            Projects
          </h2>
          <div className="space-y-4">
            {projects.map((p) => (
              <article key={p.id} className="bg-panel border border-line rounded-lg p-4">
                <h3 className="font-display font-medium text-text">{p.name}</h3>
                <p className="text-sm text-muted mt-1 leading-relaxed">{p.description}</p>
                {p.highlights?.length > 0 && (
                  <ul className="mt-3 space-y-1" aria-label={`${p.name} highlights`}>
                    {p.highlights.slice(0, 3).map((h, i) => (
                      <li key={i} className="text-xs text-muted flex gap-2">
                        <span aria-hidden="true" className="text-accent">+</span>
                        {h}
                      </li>
                    ))}
                  </ul>
                )}
                <div className="flex flex-wrap gap-1.5 mt-3" aria-label="Technologies">
                  {p.technologies.map((t) => (
                    <span key={t} className="text-[10px] px-2 py-0.5 bg-bg border border-line rounded text-muted">
                      {t}
                    </span>
                  ))}
                </div>
                <div className="flex gap-4 mt-4 text-xs">
                  <a
                    href={p.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    Code ↗
                  </a>
                  {p.liveUrl && (
                    <a
                      href={p.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-accent hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      Live ↗
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ── Skills (chips) ─────────────────────────────────────────── */}
        <section aria-labelledby="skills-h">
          <h2 id="skills-h" className="text-sm font-display uppercase tracking-[0.15em] text-accent mb-3">
            Skills
          </h2>
          <div className="space-y-4">
            {Object.entries(CATEGORY_LABELS).map(([key, label]) => {
              const cat = skills.filter((s) => s.category === key);
              if (!cat.length) return null;
              return (
                <div key={key}>
                  <h3 className="text-xs text-muted mb-2">{label}</h3>
                  <ul className="flex flex-wrap gap-2" aria-label={label}>
                    {cat.map((s) => (
                      <li
                        key={s.id}
                        className="text-xs px-3 py-1 bg-panel border border-line rounded-full text-text"
                      >
                        {s.name}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── Experience (accordion) ────────────────────────────────── */}
        <section aria-labelledby="exp-h">
          <h2 id="exp-h" className="text-sm font-display uppercase tracking-[0.15em] text-accent mb-3">
            Experience
          </h2>
          <div className="space-y-3">
            {experiences.map((exp) => {
              const isOpen = openExp === exp.id;
              return (
                <div key={exp.id} className="bg-panel border border-line rounded-lg overflow-hidden">
                  <h3>
                    <button
                      onClick={() => setOpenExp(isOpen ? null : exp.id)}
                      aria-expanded={isOpen}
                      aria-controls={`exp-${exp.id}-body`}
                      className="w-full text-left px-4 py-3 flex items-baseline justify-between gap-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:-outline-offset-2"
                    >
                      <span>
                        <span className="text-sm font-medium text-text block">{exp.title}</span>
                        <span className="text-xs text-muted">{exp.company}</span>
                      </span>
                      <span className="text-[10px] text-muted whitespace-nowrap">{exp.period}</span>
                      <span aria-hidden="true" className="text-muted text-xs" style={{ transform: isOpen ? "rotate(90deg)" : "none", transition: "transform 0.15s" }}>›</span>
                    </button>
                  </h3>
                  <div id={`exp-${exp.id}-body`} hidden={!isOpen} className="px-4 pb-4">
                    <ul className="space-y-1.5" aria-label={`${exp.company} achievements`}>
                      {exp.commits.flatMap((c) => c.diff).slice(0, 5).map((h, i) => (
                        <li key={i} className="text-xs text-muted flex gap-2">
                          <span aria-hidden="true" className="text-accent">+</span>
                          {h}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}

            {/* Achievements as simple list */}
            <div className="bg-panel border border-line rounded-lg p-4">
              <h3 className="text-xs text-muted mb-2">Achievements</h3>
              <ul className="space-y-1.5">
                {achievements.map((a) => (
                  <li key={a.id} className="text-xs text-muted flex gap-2">
                    <span aria-hidden="true" className="text-warn">◆</span>
                    {a.title} — {a.subtitle}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ── Contact ───────────────────────────────────────────────── */}
        <section aria-labelledby="contact-h">
          <h2 id="contact-h" className="text-sm font-display uppercase tracking-[0.15em] text-accent mb-3">
            Contact
          </h2>
          <address className="not-italic bg-panel border border-line rounded-lg p-4 space-y-3">
            {contactLinks.map((l) => (
              <a
                key={l.label}
                href={l.href}
                target={l.href.startsWith("mailto") ? undefined : "_blank"}
                rel="noopener noreferrer"
                className="flex items-baseline gap-3 text-sm text-text hover:text-accent transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
              >
                <span className="text-[10px] uppercase text-muted w-16 shrink-0">{l.label}</span>
                <span className="break-all">{l.display}</span>
                <span aria-hidden="true" className="text-muted ml-auto">↗</span>
              </a>
            ))}
          </address>
          <p className="text-xs text-muted mt-3">
            For the full interactive workspace — terminal, live architecture map, and telemetry — open this page on a desktop browser.
          </p>
        </section>
      </main>

      <footer role="contentinfo" className="border-t border-line px-5 py-4 text-center">
        <p className="text-[10px] text-muted">
          © 2026 {about.name} · Built with Next.js ·{" "}
          <a href={contact.github} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
            GitHub
          </a>
        </p>
      </footer>
    </div>
  );
}
