"use client";

/**
 * AboutView.tsx — plain-spoken profile + quick stats grid.
 */

import { about } from "@/content/about";

export default function AboutView() {
  return (
    <div
      style={{
        height:    "100%",
        overflowY: "auto",
        padding:   "20px 24px",
      }}
      role="main"
      aria-label="About Pranav Garg"
    >
      {/* ── name block ─────────────────────────────────────────────────── */}
      <div style={{ marginBottom: 20, borderBottom: "1px solid var(--line)", paddingBottom: 16 }}>
        <h1 style={{
          fontFamily: "var(--font-display), sans-serif",
          fontSize:   22,
          fontWeight: 600,
          color:      "var(--text)",
          marginBottom: 4,
        }}>
          {about.name}
        </h1>
        <div style={{
          fontFamily: "var(--font-jetbrains), monospace",
          fontSize:   11,
          color:      "var(--muted)",
        }}>
          {about.title} · {about.education}
        </div>
      </div>

      {/* ── intro paragraphs ───────────────────────────────────────────── */}
      <div style={{ marginBottom: 24 }}>
        {about.intro.map((para, i) => (
          <p key={i} style={{
            fontFamily:   "var(--font-display), sans-serif",
            fontSize:     13,
            lineHeight:   1.8,
            color:        "var(--text)",
            marginBottom: 14,
          }}>
            {para}
          </p>
        ))}
      </div>

      {/* ── quick stats ────────────────────────────────────────────────── */}
      <div style={{
        display:             "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gap:                 8,
        marginBottom:        24,
      }}>
        {about.quickStats.map((s) => (
          <div key={s.label} style={{
            border:       "1px solid var(--line)",
            borderRadius: 5,
            padding:      "10px 12px",
            background:   "var(--bg)",
          }}>
            <div style={{
              fontFamily: "var(--font-jetbrains), monospace",
              fontSize:   16,
              fontWeight: 600,
              color:      "var(--accent)",
              lineHeight: 1.2,
            }}>
              {s.value}
            </div>
            <div style={{
              fontFamily: "var(--font-jetbrains), monospace",
              fontSize:   9,
              color:      "var(--muted)",
              marginTop:  4,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
            }}>
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {/* ── open source ────────────────────────────────────────────────── */}
      <div style={{ borderTop: "1px solid var(--line)", paddingTop: 16 }}>
        <div style={{
          fontFamily:    "var(--font-jetbrains), monospace",
          fontSize:      10,
          color:         "var(--muted)",
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          marginBottom:  10,
        }}>
          Open source & projects
        </div>
        {about.contributions.map((c, i) => (
          <div key={i} style={{ display: "flex", gap: 8, marginBottom: 6, alignItems: "baseline" }}>
            <span style={{ color: "var(--accent)", fontFamily: "var(--font-jetbrains)", fontSize: 11, flexShrink: 0 }}>+</span>
            {c.url ? (
              <a
                href={c.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  fontFamily: "var(--font-jetbrains), monospace",
                  fontSize:   12,
                  color:      "var(--text)",
                  textDecoration: "none",
                }}
                className="hover:text-[var(--accent)] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
              >
                {c.label} ↗
              </a>
            ) : (
              <span style={{ fontFamily: "var(--font-jetbrains), monospace", fontSize: 12, color: "var(--text)" }}>
                {c.label}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
