"use client";

import { memo, useCallback, KeyboardEvent } from "react";
import { NodeProps, Handle, Position } from "@xyflow/react";
import { useStore } from "@/store/useStore";
import { projectSkillMap } from "@/content/skills";

const LANE_COLOR: Record<string, string> = {
  frontend: "#2dd4a8",
  backend:  "#f59e0b",
  data:     "#f43f5e",
  devops:   "#6b7f96",
  concept:  "#c5d0dc",
};

const LEVEL_SIZE: Record<number, { px: number; fontSize: number }> = {
  1: { px: 62,  fontSize: 9  },
  2: { px: 74,  fontSize: 10 },
  3: { px: 86,  fontSize: 11 },
};

export interface SkillNodeData {
  label:   string;
  lane:    string;
  level:   1 | 2 | 3;
  usedIn?: string[];
  skillId: string;
  [key: string]: unknown;
}

function SkillNode({ data, selected }: NodeProps) {
  const d = data as SkillNodeData;
  const { level = 2, lane = "concept", skillId } = d;

  const activeProject = useStore((s) => s.activeProject);
  const isActive = activeProject ? (projectSkillMap[activeProject] ?? []).includes(skillId) : false;
  const isDimmed = !!activeProject && !isActive;

  const laneColor = LANE_COLOR[lane] ?? "#c5d0dc";
  const { px, fontSize } = LEVEL_SIZE[level] ?? LEVEL_SIZE[2];

  const handleKeyDown = useCallback((e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") e.preventDefault();
  }, []);

  return (
    <>
      <Handle type="target" position={Position.Left}  style={{ opacity: 0 }} />
      <Handle type="source" position={Position.Right} style={{ opacity: 0 }} />

      <div
        role="button"
        tabIndex={0}
        aria-label={`${d.label}, level ${level}`}
        aria-pressed={selected}
        onKeyDown={handleKeyDown}
        style={{
          width:         px,
          height:        px,
          fontSize,
          borderRadius:  "var(--radius-md)",
          border:        `1px solid ${isActive ? laneColor + "80" : "var(--line)"}`,
          background:    isActive
            ? `rgba(${hexRgb(laneColor)}, 0.1)`
            : selected ? "var(--panel-raised)" : "var(--panel)",
          boxShadow:     isActive
            ? `0 0 12px rgba(${hexRgb(laneColor)}, 0.2), inset 0 0 8px rgba(${hexRgb(laneColor)}, 0.06)`
            : "none",
          opacity:       isDimmed ? 0.22 : 1,
          display:       "flex",
          flexDirection: "column",
          alignItems:    "center",
          justifyContent:"center",
          gap:           3,
          cursor:        "default",
          userSelect:    "none",
          outline:       "none",
          transition:    "all 0.2s ease",
        }}
        className="focus-visible:ring-1 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--panel)]"
      >
        <span style={{
          width:        isActive ? level * 2 + 2 : level + 1,
          height:       isActive ? level * 2 + 2 : level + 1,
          borderRadius: "50%",
          background:   laneColor,
          opacity:      isActive ? 0.9 : 0.4,
          flexShrink:   0,
          transition:   "all 0.2s",
        }} />
        <span style={{
          fontFamily:  "var(--font-mono)",
          fontSize,
          lineHeight:  1.2,
          color:       isActive ? laneColor : "var(--text-dim)",
          textAlign:   "center",
          padding:     "0 4px",
          fontWeight:  isActive ? 600 : 400,
          wordBreak:   "break-word",
          transition:  "color 0.2s",
        }}>
          {d.label}
        </span>
      </div>
    </>
  );
}

export default memo(SkillNode);

function hexRgb(hex: string): string {
  const h = hex.replace("#", "");
  return `${parseInt(h.slice(0,2),16)}, ${parseInt(h.slice(2,4),16)}, ${parseInt(h.slice(4,6),16)}`;
}
