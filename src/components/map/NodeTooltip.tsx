"use client";

/**
 * NodeTooltip.tsx
 *
 * Floating tooltip shown on node hover.
 * Rendered as a React portal so it escapes the React Flow viewport clip.
 */

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { projects } from "@/content/projects";
import { projectSkillMap } from "@/content/skills";

export interface TooltipState {
  skillId:  string;
  label:    string;
  lane:     string;
  level:    number;
  usedIn?:  string[];
  x:        number;    // viewport px
  y:        number;
}

interface NodeTooltipProps {
  tooltip: TooltipState | null;
}

/** Projects that use this skill, derived from projectSkillMap */
function getProjectsUsing(skillId: string) {
  return projects.filter((p) =>
    (projectSkillMap[p.id] ?? []).includes(skillId)
  );
}

const LANE_LABEL: Record<string, string> = {
  frontend: "Frontend",
  backend:  "Backend",
  data:     "Data",
  devops:   "DevOps / Tools",
  concept:  "Concept",
};

const LEVEL_LABEL: Record<number, string> = {
  1: "Familiar",
  2: "Proficient",
  3: "Expert",
};

export default function NodeTooltip({ tooltip }: NodeTooltipProps) {
  const [mounted, setMounted] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setMounted(true); }, []);

  if (!mounted || !tooltip) return null;

  const relatedProjects = getProjectsUsing(tooltip.skillId);

  const TIP_W = 220;
  // Clamp so tooltip never overflows viewport
  const left = Math.min(tooltip.x + 12, window.innerWidth  - TIP_W - 8);
  const top  = Math.max(tooltip.y - 8,  8);

  const content = (
    <div
      ref={tooltipRef}
      role="tooltip"
      style={{
        position:   "fixed",
        left,
        top,
        width:      TIP_W,
        zIndex:     9999,
        pointerEvents: "none",
        // Slight fade-in
        animation:  "tooltip-in 0.12s ease",
      }}
      className="
        bg-[var(--panel)] border border-[var(--line)]
        rounded-md px-3 py-2.5 shadow-lg
        font-[var(--font-jetbrains)]
      "
    >
      {/* name + lane */}
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span className="text-[var(--text)] text-xs font-semibold leading-none">
          {tooltip.label}
        </span>
        <span className="text-[9px] text-[var(--muted)] bg-[var(--bg)] px-1.5 py-0.5 rounded">
          {LANE_LABEL[tooltip.lane] ?? tooltip.lane}
        </span>
      </div>

      {/* level bar */}
      <div className="flex items-center gap-1.5 mb-2">
        <span className="text-[9px] text-[var(--muted)]">
          {LEVEL_LABEL[tooltip.level] ?? ""}
        </span>
        <div className="flex gap-0.5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              style={{
                width:        14,
                height:       3,
                borderRadius: 2,
                background:   n <= tooltip.level
                  ? "var(--accent)"
                  : "var(--line)",
              }}
            />
          ))}
        </div>
      </div>

      {/* projects */}
      {relatedProjects.length > 0 && (
        <div className="mb-1.5">
          <div className="text-[9px] text-[var(--muted)] mb-1 uppercase tracking-wide">
            Used in
          </div>
          {relatedProjects.map((p) => (
            <div
              key={p.id}
              className="text-[11px] text-[var(--accent)] leading-snug"
            >
              {p.name}
            </div>
          ))}
        </div>
      )}

      {/* roles / other contexts */}
      {tooltip.usedIn && tooltip.usedIn.length > 0 && (
        <div>
          <div className="text-[9px] text-[var(--muted)] mb-1 uppercase tracking-wide">
            Context
          </div>
          {tooltip.usedIn.map((ctx) => (
            <div
              key={ctx}
              className="text-[11px] text-[var(--text)] leading-snug"
            >
              {ctx}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return createPortal(content, document.body);
}
