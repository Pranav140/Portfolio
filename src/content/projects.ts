/**
 * projects.ts — canonical project data for Mission Control.
 *
 * To add a real demo video:
 *   1. Drop a .webm (preferred) or .mp4 file into /public/demos/
 *   2. Set videoSrc to "/demos/<filename>.webm"
 *   3. Set posterSrc to "/demos/<filename>-poster.jpg"
 *
 * To add a live sandbox:
 *   Set sandboxUrl to the deployment URL.
 *
 * Architecture diagrams live in /content/architectures.ts so they
 * can be imported by both the demo viewer and the architecture toggle.
 */

export interface TechChip {
  label: string;
  /** which lane colour to use: frontend | backend | data | devops | concept */
  lane: "frontend" | "backend" | "data" | "devops" | "concept";
}

export interface ProjectContent {
  problem:   string;   // one tight paragraph
  built:     string;   // what was built, how
  outcome:   string;   // quantified result / impact
}

export interface Project {
  id:          string;
  name:        string;
  tagline:     string;    // ≤ 12 words: what it solves
  description: string;    // longer description
  chips:       TechChip[];
  highlights:  string[];
  repo:        string;
  liveUrl?:    string;    // if set, show "Live" link + sandbox option
  sandboxUrl?: string;    // iframe src — set separately to liveUrl (could be an embed-safe URL)

  /** Real demo video — drop files in /public/demos/ and uncomment */
  videoSrc?:   string;    // e.g. "/demos/repolens.webm"
  posterSrc?:  string;    // e.g. "/demos/repolens-poster.jpg"

  /** Fallback synthesized terminal frames shown when no videoSrc */
  demoScript: {
    frames: { duration: number; content: string }[];
  };

  content: ProjectContent;

  // kept for backward-compat with terminal commandRegistry
  technologies: string[];
}

export const projects: Project[] = [
  // ── RepoLens ──────────────────────────────────────────────────────────────
  {
    id:      "repolens",
    name:    "RepoLens",
    tagline: "X-ray vision for any codebase — static analysis at scale",
    description:
      "Static analysis engine that handles 300+ file repositories. Builds dependency graphs with DFS/BFS, computes cyclomatic complexity, finds dead code, circular imports, and anti-patterns. Assigns a Blast Radius risk score to every module. Gemini AI surfaces onboarding guides, predicts PR impact, and flags breaking changes. Includes an npm CVE scanner.",

    chips: [
      { label: "Node.js",     lane: "backend"  },
      { label: "Express",     lane: "backend"  },
      { label: "MongoDB",     lane: "data"     },
      { label: "React",       lane: "frontend" },
      { label: "Vite",        lane: "frontend" },
      { label: "React Flow",  lane: "frontend" },
      { label: "Gemini AI",   lane: "concept"  },
      { label: "GitHub API",  lane: "devops"   },
    ],

    highlights: [
      "DFS/BFS dependency graph with cyclomatic complexity for every function",
      "Blast Radius risk score: how much of the codebase breaks if this file changes",
      "Gemini AI onboarding, PR impact prediction, breaking-change detection",
      "npm CVE scanner — flags vulnerable packages inline in the graph",
    ],

    repo: "https://github.com/Pranav140/REPOLENS",
    // liveUrl:   "https://repolens.example.com",
    // sandboxUrl: "https://repolens.example.com",

    // ── placeholder — swap in real files from /public/demos/ ──────────────
    // videoSrc:  "/demos/repolens.webm",
    // posterSrc: "/demos/repolens-poster.jpg",

    demoScript: {
      frames: [
        { duration:  900, content: "$ repolens analyze --repo pranav140/repolens\r\n" },
        { duration: 1200, content: "\x1b[33m[scan]\x1b[0m  Cloning repository...\r\n" },
        { duration: 1400, content: "\x1b[33m[scan]\x1b[0m  Parsing 347 files\r\n" },
        { duration: 1000, content: "\x1b[32m[ok]\x1b[0m    Dependency graph: 1,243 nodes  891 edges\r\n" },
        { duration: 1200, content: "\x1b[31m[warn]\x1b[0m  Circular imports: 3  (utils/logger ↔ core/emitter)\r\n" },
        { duration: 1000, content: "\x1b[32m[ok]\x1b[0m    Cyclomatic complexity avg 4.2  max 18  (parseAST.js)\r\n" },
        { duration: 1300, content: "\x1b[33m[ai]\x1b[0m    Gemini: generating PR impact analysis...\r\n" },
        { duration: 1500, content: "\x1b[32m[ok]\x1b[0m    Blast Radius score: \x1b[33m6.3 / 10\x1b[0m  (Medium)\r\n" },
        { duration:  800, content: "\x1b[32m[ok]\x1b[0m    CVE scan: 2 moderate, 0 critical\r\n" },
        { duration:  600, content: "\x1b[36m✓\x1b[0m Report saved → repolens-report.html\r\n" },
      ],
    },

    content: {
      problem:
        "Large codebases grow opaque: circular dependencies, dead code, and hidden blast radii accumulate silently. Developers onboarding to a 300+ file repo have no map — they read files at random and ship changes without knowing what breaks.",
      built:
        "Built a Node/Express API that clones a GitHub repo, walks the AST with Acorn, and runs DFS/BFS to build a live dependency graph. Each node gets a cyclomatic complexity score and a Blast Radius value (number of downstream dependents). Dead code, circular imports, and anti-patterns surface as inline warnings. A React + React Flow front-end renders the graph interactively. Gemini AI reads the graph JSON and returns plain-language PR summaries, onboarding guides, and breaking-change predictions. An npm CVE endpoint cross-references package.json against the OSV database.",
      outcome:
        "Analyzed production repos with 300+ files and 1,000+ dependency edges in under 10 seconds. Circular import detection cut a team's debug cycle on a real project from hours to minutes. Blast Radius scoring let engineers prioritise refactors by risk rather than intuition.",
    },

    technologies: ["Node.js", "Express", "MongoDB", "React", "Vite", "React Flow", "Gemini AI", "GitHub API"],
  },

  // ── UMS ───────────────────────────────────────────────────────────────────
  {
    id:      "ums",
    name:    "UMS",
    tagline: "Modular REST API — RBAC, JWT, Supabase, Gemini analytics",
    description:
      "University Management System: a production-grade REST API with fine-grained role-based access control, HTTP-only JWT refresh pipelines, Supabase document storage, and a Gemini-powered analytics dashboard. Deployed on Render (backend) and Vercel (frontend).",

    chips: [
      { label: "Node.js",     lane: "backend"  },
      { label: "Express",     lane: "backend"  },
      { label: "Prisma",      lane: "backend"  },
      { label: "PostgreSQL",  lane: "data"     },
      { label: "React",       lane: "frontend" },
      { label: "TypeScript",  lane: "frontend" },
      { label: "Supabase",    lane: "data"     },
      { label: "Gemini AI",   lane: "concept"  },
    ],

    highlights: [
      "Fine-grained RBAC: roles, permissions, and resource-level guards on every route",
      "HTTP-only JWT access + refresh tokens — no token leakage via JS",
      "Supabase storage for scalable document uploads with signed URLs",
      "Gemini analytics dashboard: engagement trends and content insights",
      "Deployed — Render (API) + Vercel (dashboard)",
    ],

    repo: "https://github.com/Pranav140/UMS",
    // liveUrl:   "https://ums.example.com",
    // sandboxUrl: "https://ums.example.com",

    // videoSrc:  "/demos/ums.webm",
    // posterSrc: "/demos/ums-poster.jpg",

    demoScript: {
      frames: [
        { duration:  900, content: "$ curl -s -X POST /api/auth/login -d '{\"email\":\"admin@uni.ac.in\"}'\r\n" },
        { duration: 1300, content: "\x1b[32m200\x1b[0m  Set-Cookie: access_token=... (httpOnly)\r\n" },
        { duration:  900, content: "$ curl -s /api/users?role=faculty\r\n" },
        { duration: 1200, content: "\x1b[32m200\x1b[0m  RBAC: faculty.read \x1b[32m✓\x1b[0m  → 42 records\r\n" },
        { duration:  800, content: "$ curl -s -X POST /api/documents/upload --data-binary @syllabus.pdf\r\n" },
        { duration: 1500, content: "\x1b[32m201\x1b[0m  Supabase: uploaded (CDN latency 23 ms)\r\n" },
        { duration: 1000, content: "$ curl -s /api/analytics/engagement\r\n" },
        { duration: 1400, content: "\x1b[33m[ai]\x1b[0m  Gemini: computing engagement delta...\r\n" },
        { duration: 1200, content: "\x1b[32m200\x1b[0m  { trend: \"+15 %\", topContent: \"lab-schedule\" }\r\n" },
        { duration:  600, content: "\x1b[36m✓\x1b[0m  All checks passed — deployed on Render\r\n" },
      ],
    },

    content: {
      problem:
        "University platforms need fine-grained access control — a student must never reach a faculty-only route, and an HOD's permissions differ from an admin's. Most JWT implementations leak tokens via JS-readable cookies and don't enforce resource-level guards, leaving every route one misconfigured middleware away from a data breach.",
      built:
        "Built a modular Express API with Prisma + PostgreSQL. Access control runs as composable middleware: each route declares the minimum permission string (e.g. `faculty.documents.write`), and the RBAC layer validates the JWT, decodes the role, and checks the permission map — all before the handler runs. Tokens live in HTTP-only cookies; a refresh endpoint rotates them silently. Documents upload directly to Supabase Storage; the API returns a signed URL valid for 15 minutes. A React TypeScript dashboard calls a Gemini endpoint that reads anonymised engagement logs and returns natural-language trend summaries.",
      outcome:
        "Zero auth-related bugs in production. Prisma's type-safe queries eliminated runtime SQL errors. Supabase CDN cut document load times by ~60% vs direct server delivery. Gemini analytics reduced the time administrators spent manually compiling weekly reports from ~2 hours to a 10-second dashboard refresh. Live on Render + Vercel.",
    },

    technologies: ["Node.js", "Express", "Prisma", "PostgreSQL", "React", "TypeScript", "Supabase", "Gemini AI"],
  },
];
