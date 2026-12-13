"use client";

import { about } from "@/content/about";

export default function AboutView() {
  return (
    <div
      style={{ height: "100%", overflowY: "auto", padding: "28px 28px 40px" }}
      role="main"
      aria-label="About Pranav Garg"
    >
      {/* Name + title */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{
          fontFamily: "var(--font-sans)",
          fontSize: 24,
          fontWeight: 600,
          color: "var(--text)",
          letterSpacing: "-0.02em",
          lineHeight: 1.2,
          marginBottom: 6,
        }}>
          {about.name}
        </h1>
        <p style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--accent)", letterSpacing: "0.04em" }}>
          {about.title}
        </p>
        <p style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--muted)", marginTop: 3 }}>
          {about.education}
        </p>
      </div>

      {/* Stats grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gap: 10,
        marginBottom: 32,
      }}>
        {about.quickStats.map((s) => (
          <div key={s.label} className="glass-card" style={{ padding: "14px 16px" }}>
            <div style={{
              fontFamily: "var(--font-sans)",
              fontSize: 20,
              fontWeight: 700,
              color: "var(--accent)",
              lineHeight: 1,
              marginBottom: 5,
            }}>
              {s.value}
            </div>
            <div style={{
              fontFamily: "var(--font-mono)",
              fontSize: 9,
              color: "var(--muted)",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
            }}>
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {/* Intro */}
      <div style={{ marginBottom: 28 }}>
        {about.intro.map((para, i) => (
          <p key={i} style={{
            fontFamily: "var(--font-sans)",
            fontSize: 13,
            lineHeight: 1.8,
            color: "var(--text-dim)",
            marginBottom: 14,
          }}>
            {para}
          </p>
        ))}
      </div>

      {/* Contributions */}
      <div style={{ borderTop: "1px solid var(--line)", paddingTop: 20 }}>
        <p className="pane-label" style={{ marginBottom: 12 }}>Open source & projects</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {about.contributions.map((c, i) => (
            <div key={i} style={{ display: "flex", gap: 10, alignItems: "baseline" }}>
              <span style={{ color: "var(--accent)", fontFamily: "var(--font-mono)", fontSize: 10, flexShrink: 0 }}>+</span>
              {c.url ? (
                <a
                  href={c.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-dim)", textDecoration: "none" }}
                  className="hover:text-[var(--accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                >
                  {c.label} ↗
                </a>
              ) : (
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-dim)" }}>
                  {c.label}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
