export interface Project {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  highlights: string[];
  repo: string;
  videoSrc?: string; // Optional real video override
  // For synthesized demo player
  demoScript?: {
    type: "terminal" | "ui";
    frames: { duration: number; content: string }[];
  };
}

export const projects: Project[] = [
  {
    id: "repolens",
    name: "RepoLens",
    description:
      "Static analysis engine for 300+ file repositories with dependency graphs, cyclomatic complexity, dead code detection, circular import analysis, and AI-powered insights",
    technologies: [
      "Node.js",
      "Express",
      "MongoDB",
      "React",
      "Vite",
      "React Flow",
      "Gemini AI",
      "GitHub API",
    ],
    highlights: [
      "DFS/BFS algorithms for dependency graphs and cyclomatic complexity analysis",
      "Detects anti-patterns, dead code, and circular imports with Blast Radius risk scoring",
      "Gemini AI for onboarding, PR impact prediction, and breaking-change analysis",
      "NPM CVE scanner for security vulnerability detection",
    ],
    repo: "https://github.com/Pranav140/REPOLENS",
    // videoSrc: "/demos/repolens.mp4", // Uncomment when real video available
    demoScript: {
      type: "terminal",
      frames: [
        { duration: 1000, content: "$ repolens analyze --repo pranav140/repolens" },
        { duration: 2000, content: "\n🔍 Scanning 347 files..." },
        { duration: 1500, content: "\n✓ Dependency graph built (1,243 nodes)" },
        { duration: 1500, content: "\n⚠ Circular imports detected: 3" },
        { duration: 1500, content: "\n📊 Complexity metrics: avg 4.2, max 18" },
        { duration: 2000, content: "\n🎯 Blast Radius: Medium (score: 6.3/10)" },
        { duration: 1000, content: "\n✓ Analysis complete. Report saved." },
      ],
    },
  },
  {
    id: "ums",
    name: "UMS",
    description:
      "Modular REST API with fine-grained RBAC, JWT authentication, Supabase document storage, and Gemini analytics dashboard",
    technologies: [
      "Node.js",
      "Express",
      "Prisma",
      "PostgreSQL",
      "React",
      "TypeScript",
      "Supabase",
      "Gemini AI",
    ],
    highlights: [
      "Modular REST API architecture with Prisma ORM and PostgreSQL",
      "Fine-grained RBAC with HTTP-only JWT cookies for secure authentication",
      "Supabase integration for scalable document storage",
      "Gemini AI-powered analytics dashboard for insights",
      "Deployed on Render (backend) + Vercel (frontend)",
    ],
    repo: "https://github.com/Pranav140/UMS",
    // videoSrc: "/demos/ums.mp4", // Uncomment when real video available
    demoScript: {
      type: "terminal",
      frames: [
        { duration: 1000, content: "$ curl -X POST /api/auth/login" },
        { duration: 1500, content: "\n✓ JWT cookie set (httpOnly, secure)" },
        { duration: 1000, content: "\n$ curl /api/users?role=admin" },
        { duration: 2000, content: "\n✓ RBAC check passed: admin.read" },
        { duration: 1500, content: '\n{"users": [{"id": 1, "name": "Pranav"}]}' },
        { duration: 1000, content: "\n$ curl -X POST /api/documents/upload" },
        { duration: 2000, content: "\n✓ Uploaded to Supabase (CDN: 23ms)" },
        { duration: 1500, content: "\n✓ Gemini analytics: engagement +15%" },
      ],
    },
  },
];
