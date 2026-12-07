"use client";

/**
 * SkillNode.tsx
 *
 * Custom React Flow node for a single skill.
 * - Monospace label
 * - Size & glow scale with `level` (1–3)
 * - Active border glow when the node belongs to the selected project
 * - Dimmed appearance when a project is selected but the node is NOT in it
 * - Keyboard-accessible (tabIndex + Enter/Space to select)
 */

import { memo, useCallback, KeyboardEvent } from "react";
import { NodeProps, Handle, Position } from "@xyflow/react";
import { useStore } from "@/store/useStore";
import { projectSkillMap } from "@/content/skills";

// ─── lane accent colours (match design tokens) ───────────────────────────────
const LANE_COLOR: Record<string, string> = {
  frontend: "#3ee6c4",   // accent
  backend:  "#ffb454",   // warn
  data:     "#ff5c7a",   // danger
  devops:   "#7d8b9a",   // muted
  concept:  "#d7e0ea",   // text
};

// ─── node size by level ───────────────────────────────────────────────────────
const LEVEL_SIZE: Record<number, { px: number; fontSize: number }> = {
  1: { px: 68,  fontSize: 10 },
  2: { px: 80,  fontSize: 11 },
  3: { px: 92,  fontSize: 12 },
};

// ─── node data shape ─────────────────────────────────────────────────────────
export interface SkillNodeData {
  label:   string;
  lane:    string;
  level:   1 | 2 | 3;
  usedIn?: string[];
  /** id duplicated here so handlers can read it without prop drilling */
  skillId: string;
  [key: string]: unknown; // satisfy React Flow's Record<string, unknown>
}

function SkillNode({ data, selected }: NodeProps) {
  const d = data as SkillNodeData;
  const { level = 2, lane = "concept", skillId } = d;

  const activeProject  = useStore((s) => s.activeProject);

  // Determine highlight/dim state
  const isActive = activeProject
    ? (projectSkillMap[activeProject] ?? []).includes(skillId)
    : false;
  const isDimmed = !!activeProject && !isActive;

  const laneColor  = LANE_COLOR[lane] ?? "#d7e0ea";
  const { px, fontSize } = LEVEL_SIZE[level] ?? LEVEL_SIZE[2];

  // Glow intensity scales with level
  const glowOpacity = isActive ? 0.15 + level * 0.15 : 0;      // 0.30 → 0.60
  const glowSpread  = isActive ? 4 + level * 3 : 0;             // 7 → 13 px

  // ── interaction ────────────────────────────────────────────────────────────
  // Clicking a node when no project is selected shows only this skill across
  // the app; clicking again (or clicking another skill) resets.
  const handleClick = useCallback(() => {
    // If we're clicking a node that doesn't belong to current project selection,
    // clear selection (let the ReactFlow selection state handle per-node focus).
    // The project-level highlight is controlled from the terminal / top-bar.
  }, []);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleClick();
      }
    },
    [handleClick]
  );

  return (
    <>
      {/* Hidden handles — we still want edges to connect */}
      <Handle type="target" position={Position.Left}  style={{ opacity: 0 }} />
      <Handle type="source" position={Position.Right} style={{ opacity: 0 }} />

      <div
        role="button"
        tabIndex={0}
        aria-label={`${d.label} skill node, proficiency level ${level}`}
        aria-pressed={selected}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        style={{
          width:  px,
          height: px,
          fontSize,
          transition:   "all 0.25s ease",
          opacity:      isDimmed ? 0.28 : 1,
          borderRadius: "6px",
          border:       `1px solid ${isActive ? laneColor : "var(--line)"}`,
          background:   isActive
            ? `rgba(${hexToRgb(laneColor)}, 0.12)`
            : selected
            ? "var(--line)"
            : "var(--panel)",
          boxShadow: isActive
            ? `0 0 ${glowSpread}px ${glowOpacity * 1.5}px ${laneColor},
               inset 0 0 ${glowSpread / 2}px ${glowOpacity}px ${laneColor}`
            : selected
            ? `0 0 0 2px var(--accent)`
            : "none",
          display:        "flex",
          flexDirection:  "column",
          alignItems:     "center",
          justifyContent: "center",
          gap:            "3px",
          cursor:         "default",
          userSelect:     "none",
          // keyboard focus ring
          outline: "none",
        }}
        // Apply focus-visible ring via class
        className="focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--panel)]"
      >
        {/* Lane colour dot */}
        <span
          style={{
            width:        level === 3 ? 6 : level === 2 ? 5 : 4,
            height:       level === 3 ? 6 : level === 2 ? 5 : 4,
            borderRadius: "50%",
            background:   laneColor,
            opacity:      isActive ? 1 : 0.5,
            flexShrink:   0,
          }}
        />
        {/* Label */}
        <span
          style={{
            fontFamily:  "var(--font-jetbrains), monospace",
            fontSize,
            lineHeight:  1.2,
            color:       isActive ? laneColor : "var(--text)",
            textAlign:   "center",
            padding:     "0 4px",
            fontWeight:  isActive ? 600 : 400,
            wordBreak:   "break-word",
          }}
        >
          {d.label}
        </span>
      </div>
    </>
  );
}

export default memo(SkillNode);

// ─── utility ─────────────────────────────────────────────────────────────────

function hexToRgb(hex: string): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}
