"use client";

/**
 * SynthDemo.tsx — plays a scripted terminal session frame-by-frame.
 * Shown when no real videoSrc is set for a project.
 */

import { useEffect, useRef, useState } from "react";
import type { Project } from "@/content/projects";

interface SynthDemoProps {
  project: Project;
  /** Called when all frames finish — parent can auto-toggle etc. */
  onComplete?: () => void;
}

export default function SynthDemo({ project, onComplete }: SynthDemoProps) {
  const [text, setText]   = useState("");
  const [done, setDone]   = useState(false);
  const frameRef          = useRef(0);
  const abortRef          = useRef(false);

  // Reset when project changes
  useEffect(() => {
    abortRef.current = false;
    frameRef.current = 0;
    setText("");
    setDone(false);

    const frames = project.demoScript.frames;

    async function play() {
      for (const frame of frames) {
        if (abortRef.current) return;
        await new Promise<void>((r) => setTimeout(r, frame.duration));
        if (abortRef.current) return;
        setText((prev) => prev + frame.content);
      }
      setDone(true);
      onComplete?.();
    }

    play();

    return () => { abortRef.current = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project.id]);

  return (
    <div
      className="w-full h-full overflow-auto p-4"
      style={{
        background:  "var(--bg)",
        fontFamily:  "var(--font-jetbrains), monospace",
        fontSize:    12,
        lineHeight:  1.7,
        color:       "var(--text)",
      }}
      aria-label={`Synthesized terminal demo for ${project.name}`}
      role="log"
      aria-live="polite"
    >
      {/* placeholder label */}
      <div
        style={{
          fontSize:     10,
          color:        "var(--muted)",
          marginBottom: 12,
          borderBottom: "1px solid var(--line)",
          paddingBottom: 6,
        }}
      >
        {/* clearly labelled as placeholder */}
        {project.name} — synthesized demo session
        <span style={{ marginLeft: 8, opacity: 0.5 }}>
          [ drop /public/demos/{project.id}.webm to replace with real footage ]
        </span>
      </div>

      <pre
        style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: ansiToHtml(text) }}
      />

      {done && (
        <div style={{ marginTop: 12, color: "var(--accent)", fontSize: 11 }}>
          ▪ session complete
        </div>
      )}
    </div>
  );
}

// ── minimal ANSI → HTML converter (only the codes we use) ────────────────────
function ansiToHtml(raw: string): string {
  const MAP: Record<string, string> = {
    "\\x1b\\[0m":    "</span>",
    "\\x1b\\[32m":   '<span style="color:var(--accent)">',
    "\\x1b\\[31m":   '<span style="color:var(--danger)">',
    "\\x1b\\[33m":   '<span style="color:var(--warn)">',
    "\\x1b\\[36m":   '<span style="color:var(--accent)">',
    "\\x1b\\[2m":    '<span style="color:var(--muted)">',
  };

  let out = raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  for (const [pattern, replacement] of Object.entries(MAP)) {
    out = out.replace(new RegExp(pattern, "g"), replacement);
  }

  // Strip any remaining escape sequences
  // eslint-disable-next-line no-control-regex
  out = out.replace(/\x1b\[[0-9;]*m/g, "");

  return out;
}
