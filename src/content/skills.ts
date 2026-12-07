/**
 * skills.ts — canonical skill data for the architecture map.
 *
 * `lane`  : which column group the node sits in
 * `level` : 1–3 proficiency, drives node size and glow intensity
 *           1 = familiar, 2 = proficient, 3 = expert
 */

export type SkillLane =
  | "frontend"
  | "backend"
  | "data"
  | "devops"
  | "concept";

export interface Skill {
  id:       string;
  name:     string;
  /** broader category kept for backward-compat with terminal commands */
  category: "language" | "framework" | "data" | "tool" | "concept";
  lane:     SkillLane;
  level:    1 | 2 | 3;
  /** short label shown in tooltip (which projects / roles used it) */
  usedIn?:  string[];
}

export const skills: Skill[] = [
  // ── Frontend lane ──────────────────────────────────────────────────────────
  { id: "react",      name: "React",       category: "framework", lane: "frontend", level: 3, usedIn: ["RepoLens", "UMS", "DevTeam IIITU"] },
  { id: "nextjs",     name: "Next.js",     category: "framework", lane: "frontend", level: 3, usedIn: ["Mission Control", "UMS"] },
  { id: "typescript", name: "TypeScript",  category: "language",  lane: "frontend", level: 3, usedIn: ["UMS", "Mission Control"] },
  { id: "javascript", name: "JavaScript",  category: "language",  lane: "frontend", level: 3, usedIn: ["RepoLens", "DevTeam IIITU"] },
  { id: "html5",      name: "HTML5",       category: "language",  lane: "frontend", level: 2, usedIn: ["DevTeam IIITU"] },
  { id: "css3",       name: "CSS3",        category: "language",  lane: "frontend", level: 2, usedIn: ["DevTeam IIITU"] },
  { id: "vue",        name: "Vue",         category: "framework", lane: "frontend", level: 2, usedIn: ["DevTeam IIITU"] },
  { id: "threejs",    name: "Three.js",    category: "framework", lane: "frontend", level: 1, usedIn: ["Mission Control"] },

  // ── Backend lane ───────────────────────────────────────────────────────────
  { id: "nodejs",   name: "Node.js",   category: "framework", lane: "backend", level: 3, usedIn: ["RepoLens", "UMS", "Modelsuite AI"] },
  { id: "express",  name: "Express",   category: "framework", lane: "backend", level: 3, usedIn: ["RepoLens", "UMS", "DevTeam IIITU"] },
  { id: "python",   name: "Python",    category: "language",  lane: "backend", level: 2, usedIn: ["Scripts & automation"] },
  { id: "go",       name: "Go",        category: "language",  lane: "backend", level: 1, usedIn: ["Personal projects"] },
  { id: "c",        name: "C",         category: "language",  lane: "backend", level: 2, usedIn: ["IIIT Una coursework"] },
  { id: "cpp",      name: "C++",       category: "language",  lane: "backend", level: 2, usedIn: ["IIIT Una coursework"] },
  { id: "prisma",   name: "Prisma",    category: "framework", lane: "backend", level: 3, usedIn: ["UMS"] },

  // ── Data lane ──────────────────────────────────────────────────────────────
  { id: "postgresql", name: "PostgreSQL", category: "data", lane: "data", level: 3, usedIn: ["UMS"] },
  { id: "mongodb",    name: "MongoDB",    category: "data", lane: "data", level: 3, usedIn: ["RepoLens", "DevTeam IIITU", "Modelsuite AI"] },
  { id: "redis",      name: "Redis",      category: "data", lane: "data", level: 2, usedIn: ["Modelsuite AI", "Mission Control"] },
  { id: "sql",        name: "SQL",        category: "language", lane: "data", level: 2, usedIn: ["UMS", "IIIT Una coursework"] },

  // ── DevOps / Tools lane ────────────────────────────────────────────────────
  { id: "git",      name: "Git",      category: "tool", lane: "devops", level: 3, usedIn: ["All projects"] },
  { id: "github",   name: "GitHub",   category: "tool", lane: "devops", level: 3, usedIn: ["RepoLens", "DevTeam IIITU"] },
  { id: "docker",   name: "Docker",   category: "tool", lane: "devops", level: 2, usedIn: ["Modelsuite AI"] },
  { id: "linux",    name: "Linux",    category: "tool", lane: "devops", level: 2, usedIn: ["All projects"] },
  { id: "postman",  name: "Postman",  category: "tool", lane: "devops", level: 2, usedIn: ["RepoLens", "UMS"] },
  { id: "figma",    name: "Figma",    category: "tool", lane: "devops", level: 1, usedIn: ["DevTeam IIITU"] },

  // ── Concepts cluster ───────────────────────────────────────────────────────
  { id: "system-design",    name: "System Design",    category: "concept", lane: "concept", level: 3, usedIn: ["UMS", "DevTeam IIITU"] },
  { id: "rest",             name: "REST APIs",         category: "concept", lane: "concept", level: 3, usedIn: ["RepoLens", "UMS"] },
  { id: "rbac",             name: "RBAC",              category: "concept", lane: "concept", level: 3, usedIn: ["UMS", "Modelsuite AI"] },
  { id: "graph-algorithms", name: "Graph Algorithms",  category: "concept", lane: "concept", level: 3, usedIn: ["RepoLens"] },
  { id: "static-analysis",  name: "Static Analysis",   category: "concept", lane: "concept", level: 3, usedIn: ["RepoLens"] },
  { id: "genai",            name: "GenAI Integration", category: "concept", lane: "concept", level: 2, usedIn: ["RepoLens", "UMS"] },
  { id: "dbms",             name: "DBMS",              category: "concept", lane: "concept", level: 2, usedIn: ["UMS", "IIIT Una coursework"] },
  { id: "oop",              name: "OOP",               category: "concept", lane: "concept", level: 2, usedIn: ["All projects"] },
];

// ─── edges: technology dependency graph ───────────────────────────────────────
// These drive the animated dash edges in the architecture map.
export interface SkillEdge {
  source: string;
  target: string;
}

export const skillEdges: SkillEdge[] = [
  // Frontend → Backend
  { source: "react",      target: "nodejs" },
  { source: "nextjs",     target: "nodejs" },
  { source: "typescript", target: "react"  },
  { source: "javascript", target: "react"  },

  // Backend chain
  { source: "nodejs",   target: "express" },
  { source: "express",  target: "prisma"  },
  { source: "express",  target: "mongodb" },
  { source: "prisma",   target: "postgresql" },

  // Data
  { source: "postgresql", target: "sql"   },
  { source: "mongodb",    target: "redis" },

  // DevOps
  { source: "git",    target: "github" },
  { source: "docker", target: "linux"  },
  { source: "nodejs", target: "docker" },

  // Concepts → implementations
  { source: "system-design",    target: "rest"       },
  { source: "rest",             target: "express"    },
  { source: "rbac",             target: "prisma"     },
  { source: "graph-algorithms", target: "nodejs"     },
  { source: "static-analysis",  target: "javascript" },
  { source: "genai",            target: "nodejs"     },
  { source: "dbms",             target: "postgresql" },
];

// ─── project → skill mapping ──────────────────────────────────────────────────
export const projectSkillMap: Record<string, string[]> = {
  repolens: [
    "nodejs", "express", "mongodb", "react", "javascript",
    "github", "graph-algorithms", "static-analysis", "genai",
    "rest", "git", "postman",
  ],
  ums: [
    "nodejs", "express", "prisma", "postgresql", "react",
    "typescript", "rbac", "rest", "genai", "system-design",
    "redis", "git", "docker",
  ],
};
