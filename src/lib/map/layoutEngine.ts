/**
 * layoutEngine.ts
 *
 * Deterministic lane-based layout for the skills architecture map.
 *
 * Five vertical lanes, left-to-right:
 *   Frontend | Backend | Data | DevOps | Concepts
 *
 * Within each lane, nodes are stacked top-to-bottom sorted by level desc
 * (level-3 nodes appear at the top / centre of the lane).
 * Lane headers are rendered as non-interactive React Flow nodes.
 *
 * Returns { nodes, edges } ready for ReactFlow.
 */

import { type Node, type Edge } from "@xyflow/react";
import { skills, skillEdges, type SkillLane } from "@/content/skills";
import type { SkillNodeData } from "@/components/map/SkillNode";

// ─── layout constants ─────────────────────────────────────────────────────────

const LANE_ORDER: SkillLane[] = [
  "frontend", "backend", "data", "devops", "concept",
];

const LANE_LABEL: Record<SkillLane, string> = {
  frontend: "Frontend",
  backend:  "Backend",
  data:     "Data",
  devops:   "DevOps",
  concept:  "Concepts",
};

const LANE_COLOR: Record<SkillLane, string> = {
  frontend: "#3ee6c4",
  backend:  "#ffb454",
  data:     "#ff5c7a",
  devops:   "#7d8b9a",
  concept:  "#d7e0ea",
};

/** Horizontal space per lane */
const LANE_W = 160;
/** Vertical space per node slot */
const NODE_H = 110;
/** Left-pad before first lane */
const ORIGIN_X = 20;
/** Top-pad; row 0 is reserved for lane headers */
const ORIGIN_Y = 56;
/** Lane header row height */
const HEADER_H = 36;

// ─── build ────────────────────────────────────────────────────────────────────

export interface LayoutResult {
  nodes: Node[];
  edges: Edge[];
}

export function buildLayout(): LayoutResult {
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  // ── 1. lane header nodes ──────────────────────────────────────────────────
  LANE_ORDER.forEach((lane, laneIdx) => {
    const x = ORIGIN_X + laneIdx * LANE_W + LANE_W / 2 - 50;
    nodes.push({
      id:       `header-${lane}`,
      type:     "laneHeader",
      position: { x, y: 8 },
      data:     { label: LANE_LABEL[lane], color: LANE_COLOR[lane] },
      selectable:  false,
      draggable:   false,
      connectable: false,
    });
  });

  // ── 2. skill nodes ────────────────────────────────────────────────────────
  // Group and sort within each lane: level 3 first, then 2, then 1.
  const byLane: Record<string, typeof skills> = {};
  for (const lane of LANE_ORDER) byLane[lane] = [];
  for (const skill of skills) byLane[skill.lane].push(skill);
  for (const lane of LANE_ORDER) {
    byLane[lane].sort((a, b) => b.level - a.level);
  }

  // Find max items in a lane so we can centre shorter lanes vertically.
  const maxPerLane = Math.max(...LANE_ORDER.map((l) => byLane[l].length));

  LANE_ORDER.forEach((lane, laneIdx) => {
    const laneSkills = byLane[lane];
    const totalH     = laneSkills.length * NODE_H;
    const maxH       = maxPerLane * NODE_H;
    const yOffset    = ORIGIN_Y + HEADER_H + (maxH - totalH) / 2;

    laneSkills.forEach((skill, rowIdx) => {
      const x = ORIGIN_X + laneIdx * LANE_W + LANE_W / 2 - 46; // centre in lane
      const y = yOffset + rowIdx * NODE_H;

      const nodeData: SkillNodeData = {
        label:   skill.name,
        lane:    skill.lane,
        level:   skill.level,
        usedIn:  skill.usedIn,
        skillId: skill.id,
      };

      nodes.push({
        id:       skill.id,
        type:     "skill",
        position: { x, y },
        data:     nodeData,
      });
    });
  });

  // ── 3. edges ──────────────────────────────────────────────────────────────
  // Build a set of valid node ids so we don't create edges to unknown nodes.
  const nodeIds = new Set(nodes.map((n) => n.id));

  skillEdges.forEach(({ source, target }) => {
    if (!nodeIds.has(source) || !nodeIds.has(target)) return;

    edges.push({
      id:       `e-${source}-${target}`,
      source,
      target,
      type:     "smoothstep",
      animated: false,         // animated only when a project is active (see LeftPane)
      style:    {
        stroke:       "var(--line)",
        strokeWidth:  1.5,
        strokeDasharray: "4 4",
      },
      markerEnd: {
        type:  "arrowclosed" as const,
        width: 10,
        height: 10,
        color: "var(--line)",
      },
    });
  });

  return { nodes, edges };
}

/** Total canvas dimensions — used to set the viewport bounds. */
export const CANVAS_W = ORIGIN_X * 2 + LANE_ORDER.length * LANE_W;
export const CANVAS_H = ORIGIN_Y + HEADER_H + 10 * NODE_H; // conservative max
