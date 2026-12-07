"use client";

import { useState } from "react";
import { contact } from "@/content/contact";
import { projects } from "@/content/projects";
import { experiences } from "@/content/experience";
import { skills } from "@/content/skills";
import { about } from "@/content/about";

type MobileTab = "about" | "projects" | "experience" | "skills" | "contact";

export default function MobileView() {
  const [activeTab, setActiveTab] = useState<MobileTab>("about");

  return (
    <div className="min-h-screen bg-bg text-text flex flex-col">
      {/* Header */}
      <header className="bg-panel border-b border-line p-4">
        <h1 className="font-display text-accent text-lg font-semibold">MISSION CONTROL</h1>
        <p className="text-sm text-muted mt-1">Pranav Garg — Full-Stack Developer</p>
      </header>

      {/* Tab navigation */}
      <nav className="bg-panel border-b border-line flex overflow-x-auto">
        {(["about", "projects", "experience", "skills", "contact"] as MobileTab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 min-w-[80px] px-3 py-2 text-xs font-display capitalize border-b-2 transition-colors ${
              activeTab === tab
                ? "border-accent text-accent"
                : "border-transparent text-muted hover:text-text"
            }`}
            aria-current={activeTab === tab ? "page" : undefined}
          >
            {tab}
          </button>
        ))}
      </nav>

      {/* Content */}
      <main className="flex-1 p-4 overflow-y-auto">
        {activeTab === "about" && (
          <section>
            <h2 className="text-lg font-display mb-3">{about.name}</h2>
            <p className="text-sm text-muted mb-2">{about.title}</p>
            <p className="text-sm text-muted mb-4">{about.education}</p>
            <div className="space-y-2 mb-4">
              {about.bio.map((p, i) => (
                <p key={i} className="text-sm">
                  {p}
                </p>
              ))}
            </div>
            <div className="mb-4">
              <h3 className="text-sm font-display text-accent mb-2">Achievements</h3>
              <ul className="space-y-1">
                {about.achievements.map((a, i) => (
                  <li key={i} className="text-sm text-muted">
                    • {a}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-display text-accent mb-2">Contributions</h3>
              <ul className="space-y-1">
                {about.contributions.map((c, i) => (
                  <li key={i} className="text-sm text-muted">
                    • {c}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {activeTab === "projects" && (
          <section className="space-y-4">
            {projects.map((project) => (
              <div key={project.id} className="bg-panel border border-line rounded p-3">
                <h3 className="font-display text-accent mb-1">{project.name}</h3>
                <p className="text-sm text-muted mb-2">{project.description}</p>
                <div className="mb-2">
                  <h4 className="text-xs text-muted mb-1">Technologies:</h4>
                  <div className="flex flex-wrap gap-1">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="text-xs px-2 py-0.5 bg-line text-text rounded"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
                <a
                  href={project.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-accent hover:underline"
                >
                  View on GitHub →
                </a>
              </div>
            ))}
          </section>
        )}

        {activeTab === "experience" && (
          <section className="space-y-4">
            {experiences.map((exp) => (
              <div key={exp.id} className="bg-panel border border-line rounded p-3">
                <h3 className="font-display text-accent">{exp.title}</h3>
                <p className="text-sm text-muted mb-1">
                  {exp.company} • {exp.location}
                </p>
                <p className="text-xs text-muted mb-2">{exp.period}</p>
                <ul className="space-y-1">
                  {exp.highlights.map((h, i) => (
                    <li key={i} className="text-sm text-muted">
                      • {h}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        )}

        {activeTab === "skills" && (
          <section>
            {["language", "framework", "data", "tool", "concept"].map((category) => {
              const categorySkills = skills.filter((s) => s.category === category);
              if (categorySkills.length === 0) return null;
              return (
                <div key={category} className="mb-4">
                  <h3 className="text-sm font-display text-accent mb-2 capitalize">
                    {category}s
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {categorySkills.map((skill) => (
                      <span
                        key={skill.id}
                        className="text-sm px-3 py-1 bg-panel border border-line rounded"
                      >
                        {skill.name}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {activeTab === "contact" && (
          <section className="space-y-4">
            <div className="bg-panel border border-line rounded p-3">
              <h3 className="font-display text-accent mb-3">Get in Touch</h3>
              <div className="space-y-2">
                <div>
                  <span className="text-xs text-muted">Email:</span>
                  <a
                    href={`mailto:${contact.email}`}
                    className="block text-sm text-text hover:text-accent"
                  >
                    {contact.email}
                  </a>
                </div>
                <div>
                  <span className="text-xs text-muted">GitHub:</span>
                  <a
                    href={contact.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-sm text-text hover:text-accent"
                  >
                    {contact.github}
                  </a>
                </div>
                <div>
                  <span className="text-xs text-muted">LinkedIn:</span>
                  <a
                    href={contact.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-sm text-text hover:text-accent"
                  >
                    View Profile →
                  </a>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
