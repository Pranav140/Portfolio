/**
 * architectures.ts — React Flow node/edge data for each project's
 * "How it's built" architecture diagram.
 *
 * These are static layout definitions; the ArchDiagram component
 * renders them inside a read-only <ReactFlow> instance.
 */

import type { Node, Edge } from "@xyflow/react";

export interface ArchNode extends Node {
  data: {
    label:    string;
    sub?:     string;   // small subtitle line
    kind:     "client" | "server" | "db" | "external" | "ai" | "infra";
    [key: string]: unknown;
  };
}

export interface ArchEdge extends Edge {
  data?: {
    label?: string;
    [key: string]: unknown;
  };
}

export interface Architecture {
  projectId: string;
  nodes:     ArchNode[];
  edges:     ArchEdge[];
}

// ── colour map by node kind ──────────────────────────────────────────────────
export const KIND_COLOR: Record<string, string> = {
  client:   "#3ee6c4",   // accent
  server:   "#ffb454",   // warn
  db:       "#ff5c7a",   // danger
  external: "#7d8b9a",   // muted
  ai:       "#a78bfa",   // soft purple (only use for AI boxes)
  infra:    "#4a90d9",   // blue
};

// ─────────────────────────────────────────────────────────────────────────────
// RepoLens architecture
// ─────────────────────────────────────────────────────────────────────────────
const repolensNodes: ArchNode[] = [
  // row 0 — client
  { id: "r-browser", type: "arch", position: { x: 180, y: 10  }, data: { label: "Browser",          kind: "client",   sub: "React + Vite" } },

  // row 1 — API gateway
  { id: "r-api",     type: "arch", position: { x: 180, y: 120 }, data: { label: "Express API",       kind: "server",   sub: "Node.js" } },

  // row 2 — services (horizontal spread)
  { id: "r-parser",  type: "arch", position: { x: 10,  y: 240 }, data: { label: "AST Parser",        kind: "server",   sub: "Acorn + walk" } },
  { id: "r-graph",   type: "arch", position: { x: 160, y: 240 }, data: { label: "Graph Engine",      kind: "server",   sub: "DFS / BFS" } },
  { id: "r-cve",     type: "arch", position: { x: 310, y: 240 }, data: { label: "CVE Scanner",       kind: "server",   sub: "OSV API" } },

  // row 3 — storage + AI
  { id: "r-mongo",   type: "arch", position: { x: 10,  y: 360 }, data: { label: "MongoDB",           kind: "db",       sub: "Analysis cache" } },
  { id: "r-gemini",  type: "arch", position: { x: 180, y: 360 }, data: { label: "Gemini AI",         kind: "ai",       sub: "PR impact / onboarding" } },
  { id: "r-github",  type: "arch", position: { x: 310, y: 360 }, data: { label: "GitHub API",        kind: "external", sub: "Repo clone" } },
];

const repolensEdges: ArchEdge[] = [
  { id: "re1", source: "r-browser", target: "r-api",    type: "smoothstep", label: "REST" },
  { id: "re2", source: "r-api",     target: "r-parser", type: "smoothstep" },
  { id: "re3", source: "r-api",     target: "r-graph",  type: "smoothstep" },
  { id: "re4", source: "r-api",     target: "r-cve",    type: "smoothstep" },
  { id: "re5", source: "r-parser",  target: "r-mongo",  type: "smoothstep", label: "cache" },
  { id: "re6", source: "r-graph",   target: "r-gemini", type: "smoothstep", label: "graph JSON" },
  { id: "re7", source: "r-cve",     target: "r-github", type: "smoothstep", label: "package.json" },
  { id: "re8", source: "r-gemini",  target: "r-api",    type: "smoothstep", label: "insights", animated: true },
];

// ─────────────────────────────────────────────────────────────────────────────
// UMS architecture
// ─────────────────────────────────────────────────────────────────────────────
const umsNodes: ArchNode[] = [
  // row 0 — clients
  { id: "u-dashboard", type: "arch", position: { x: 20,  y: 10  }, data: { label: "React Dashboard", kind: "client",   sub: "TypeScript + Vite" } },
  { id: "u-mobile",    type: "arch", position: { x: 230, y: 10  }, data: { label: "Mobile Client",   kind: "client",   sub: "Future" } },

  // row 1 — gateway + auth
  { id: "u-api",       type: "arch", position: { x: 120, y: 120 }, data: { label: "Express API",     kind: "server",   sub: "Modular routes" } },
  { id: "u-rbac",      type: "arch", position: { x: 310, y: 120 }, data: { label: "RBAC Middleware",  kind: "server",   sub: "Role + Permission map" } },

  // row 2 — services
  { id: "u-jwt",       type: "arch", position: { x: 10,  y: 240 }, data: { label: "JWT Auth",         kind: "server",   sub: "HTTP-only cookies" } },
  { id: "u-docs",      type: "arch", position: { x: 160, y: 240 }, data: { label: "Docs Service",     kind: "server",   sub: "Signed URLs" } },
  { id: "u-analytics", type: "arch", position: { x: 310, y: 240 }, data: { label: "Analytics",        kind: "server",   sub: "Gemini endpoint" } },

  // row 3 — persistence
  { id: "u-pg",        type: "arch", position: { x: 10,  y: 360 }, data: { label: "PostgreSQL",       kind: "db",       sub: "Prisma ORM" } },
  { id: "u-supabase",  type: "arch", position: { x: 160, y: 360 }, data: { label: "Supabase Storage", kind: "infra",    sub: "CDN + signed URLs" } },
  { id: "u-gemini",    type: "arch", position: { x: 310, y: 360 }, data: { label: "Gemini AI",        kind: "ai",       sub: "Trend summaries" } },

  // row 4 — deploy
  { id: "u-render",    type: "arch", position: { x: 10,  y: 460 }, data: { label: "Render",           kind: "infra",    sub: "API hosting" } },
  { id: "u-vercel",    type: "arch", position: { x: 160, y: 460 }, data: { label: "Vercel",           kind: "infra",    sub: "Dashboard hosting" } },
];

const umsEdges: ArchEdge[] = [
  { id: "ue1",  source: "u-dashboard", target: "u-api",       type: "smoothstep", label: "REST / JSON" },
  { id: "ue2",  source: "u-mobile",    target: "u-api",       type: "smoothstep" },
  { id: "ue3",  source: "u-api",       target: "u-rbac",      type: "smoothstep", label: "guard()" },
  { id: "ue4",  source: "u-api",       target: "u-jwt",       type: "smoothstep" },
  { id: "ue5",  source: "u-api",       target: "u-docs",      type: "smoothstep" },
  { id: "ue6",  source: "u-api",       target: "u-analytics", type: "smoothstep" },
  { id: "ue7",  source: "u-jwt",       target: "u-pg",        type: "smoothstep", label: "sessions" },
  { id: "ue8",  source: "u-docs",      target: "u-supabase",  type: "smoothstep", label: "upload" },
  { id: "ue9",  source: "u-analytics", target: "u-gemini",    type: "smoothstep", label: "logs", animated: true },
  { id: "ue10", source: "u-pg",        target: "u-render",    type: "smoothstep" },
  { id: "ue11", source: "u-supabase",  target: "u-vercel",    type: "smoothstep" },
];

// ── export map ───────────────────────────────────────────────────────────────
export const architectures: Record<string, Architecture> = {
  repolens: {
    projectId: "repolens",
    nodes:     repolensNodes,
    edges:     repolensEdges,
  },
  ums: {
    projectId: "ums",
    nodes:     umsNodes,
    edges:     umsEdges,
  },
};
