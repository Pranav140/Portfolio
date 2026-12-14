/**
 * layoutEngine.ts — horizontal, wide-spread lane layout.
 *
 * Five lanes spread left-to-right filling a wide canvas:
 *   Frontend | Backend | Data | DevOps | Concepts
 *
 * Key changes from v1:
 * - Much wider canvas (1600px+) so it fills the full-screen view
 * - Bigger nodes (level 1→3 = 96→140px square)
 * - Each lane gets equal width; nodes are centred with horizontal offsets
 *   so nodes in adjacent lanes interleave vertically — avoids vertical stack
 * - Nodes sorted level-desc so bigger nodes sit near lane center
 */

import { type Node, type Edge } from "@xyflow/react";
import { skills, skillEdges, type SkillLane } from "@/content/skills";
import type { SkillNodeData } from "@/components/map/SkillNode";

// ─── Lane config ─────────────────────────────────────────────────────────────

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
  frontend: "#2dd4a8",
  backend:  "#f59e0b",
  data:     "#f43f5e",
  devops:   "#6b7f96",
  concept:  "#c5d0dc",
};

// ─── Node sizing (larger than before) ────────────────────────────────────────
const NODE_SIZE: Record<number, number> = {
  1: 96,
  2: 112,
  3: 130,
};

// ─── Canvas / layout constants ───────────────────────────────────────────────
const CANVAS_PAD_X  = 60;    // padding left+right
const HEADER_Y      = 10;    // lane header y
const NODES_START_Y = 90;    // y where node grid begins
const COLS_PER_LANE = 2;     // nodes per row within a lane (2 col grid)
const COL_GAP       = 24;    // horizontal gap between columns in a lane
const ROW_GAP       = 24;    // extra vertical gap between rows

// Total canvas width — wide enough that React Flow fills the full screen view.
// We want ~300px per lane so 5 lanes = 1500px; add padding.
const LANE_W    = 290;
const CANVAS_W  = CANVAS_PAD_X * 2 + LANE_ORDER.length * LANE_W;

// ─── Build ────────────────────────────────────────────────────────────────────

export interface LayoutResult {
  nodes: Node[];
  edges: Edge[];
}

export function buildLayout(): LayoutResult {
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  // Group skills by lane, sort level desc within each lane
  const byLane: Record<string, typeof skills> = {};
  for (const lane of LANE_ORDER) byLane[lane] = [];
  for (const skill of skills) byLane[skill.lane]?.push(skill);
  for (const lane of LANE_ORDER) byLane[lane].sort((a, b) => b.level - a.level);

  LANE_ORDER.forEach((lane, laneIdx) => {
    const laneX      = CANVAS_PAD_X + laneIdx * LANE_W;
    const laneCenterX = laneX + LANE_W / 2;
    const color      = LANE_COLOR[lane];
    const laneSkills = byLane[lane];

    // ── Lane header ──────────────────────────────────────────────────────────
    nodes.push({
      id:          `header-${lane}`,
      type:        "laneHeader",
      position:    { x: laneCenterX - 50, y: HEADER_Y },
      data:        { label: LANE_LABEL[lane], color },
      selectable:  false,
      draggable:   false,
      connectable: false,
    });

    // ── Place nodes in a 2-column grid within the lane ──────────────────────
    // col 0 → left half of lane, col 1 → right half
    const nodeW  = NODE_SIZE[2]; // use level-2 size for spacing calc
    const colW   = (LANE_W - COL_GAP) / COLS_PER_LANE;

    laneSkills.forEach((skill, idx) => {
      const col  = idx % COLS_PER_LANE;
      const row  = Math.floor(idx / COLS_PER_LANE);
      const size = NODE_SIZE[skill.level] ?? NODE_SIZE[2];

      // Centre each node within its column cell
      const cellX  = laneX + col * colW + COL_GAP / 2;
      const x      = cellX + colW / 2 - size / 2;
      const y      = NODES_START_Y + row * (nodeW + ROW_GAP);

      const data: SkillNodeData = {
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
        data,
      });
    });
  });

  // ── Edges ──────────────────────────────────────────────────────────────────
  const nodeIds = new Set(nodes.map((n) => n.id));

  skillEdges.forEach(({ source, target }) => {
    if (!nodeIds.has(source) || !nodeIds.has(target)) return;
    edges.push({
      id:       `e-${source}-${target}`,
      source,
      target,
      type:     "smoothstep",
      animated: false,
      style:    {
        stroke:          "var(--line)",
        strokeWidth:     1.5,
        strokeDasharray: "4 4",
        opacity:         0.65,
      },
      markerEnd: {
        type:   "arrowclosed" as const,
        width:  10,
        height: 10,
        color:  "var(--line)",
      },
    });
  });

  return { nodes, edges };
}

export { CANVAS_W };
export const CANVAS_H = NODES_START_Y + Math.ceil(10 / COLS_PER_LANE) * (NODE_SIZE[2] + ROW_GAP) + 80;
