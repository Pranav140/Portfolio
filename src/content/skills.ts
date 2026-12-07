export interface Skill {
  id: string;
  name: string;
  category: "language" | "framework" | "data" | "tool" | "concept";
}

export const skills: Skill[] = [
  // Languages
  { id: "javascript", name: "JavaScript", category: "language" },
  { id: "typescript", name: "TypeScript", category: "language" },
  { id: "python", name: "Python", category: "language" },
  { id: "c", name: "C", category: "language" },
  { id: "cpp", name: "C++", category: "language" },
  { id: "go", name: "Go", category: "language" },
  { id: "html5", name: "HTML5", category: "language" },
  { id: "css3", name: "CSS3", category: "language" },
  { id: "sql", name: "SQL", category: "language" },

  // Frameworks
  { id: "react", name: "React", category: "framework" },
  { id: "nodejs", name: "Node.js", category: "framework" },
  { id: "express", name: "Express", category: "framework" },
  { id: "nextjs", name: "Next.js", category: "framework" },
  { id: "vue", name: "Vue", category: "framework" },
  { id: "prisma", name: "Prisma", category: "framework" },
  { id: "threejs", name: "Three.js", category: "framework" },

  // Data/Tools
  { id: "mongodb", name: "MongoDB", category: "data" },
  { id: "postgresql", name: "PostgreSQL", category: "data" },
  { id: "redis", name: "Redis", category: "data" },
  { id: "git", name: "Git", category: "tool" },
  { id: "github", name: "GitHub", category: "tool" },
  { id: "docker", name: "Docker", category: "tool" },
  { id: "postman", name: "Postman", category: "tool" },
  { id: "figma", name: "Figma", category: "tool" },
  { id: "linux", name: "Linux", category: "tool" },

  // Concepts
  { id: "system-design", name: "System Design", category: "concept" },
  { id: "rest", name: "REST APIs", category: "concept" },
  { id: "graph-algorithms", name: "Graph Algorithms", category: "concept" },
  { id: "static-analysis", name: "Static Analysis", category: "concept" },
  { id: "rbac", name: "RBAC", category: "concept" },
  { id: "genai", name: "GenAI Integration", category: "concept" },
  { id: "oop", name: "OOP", category: "concept" },
  { id: "dbms", name: "DBMS", category: "concept" },
];

// Map projects to their skills for the architecture visualization
export const projectSkillMap: Record<string, string[]> = {
  repolens: [
    "nodejs",
    "express",
    "mongodb",
    "react",
    "javascript",
    "github",
    "graph-algorithms",
    "static-analysis",
    "genai",
    "rest",
  ],
  ums: [
    "nodejs",
    "express",
    "prisma",
    "postgresql",
    "react",
    "typescript",
    "rbac",
    "rest",
    "genai",
    "system-design",
  ],
};
