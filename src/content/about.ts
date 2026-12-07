export interface About {
  name: string;
  title: string;
  education: string;
  bio: string[];
  achievements: string[];
  contributions: string[];
}

export const about: About = {
  name: "Pranav Garg",
  title: "Full-Stack Developer",
  education: "B.Tech in Information Technology, IIIT Una (CGPA: 8.04)",
  bio: [
    "Full-stack developer specializing in scalable web applications, system architecture, and AI integration.",
    "Led production platforms serving thousands of users with 99.9% uptime, optimized APIs reducing latency by 40%, and mentored 20+ developers.",
    "Passionate about clean code, performance optimization, and building tools that solve real problems.",
  ],
  achievements: [
    "President of AAVESH (Technical Club, 150+ members)",
    "Overall Coordinator of MERAKI 2026 (200+ team, 2,000+ footfall)",
    "3,000+ GitHub contributions",
  ],
  contributions: [
    "Open-source contributions to WorldMonitor and GitCity",
    "Built RepoLens: static analysis engine for large codebases",
    "Built UMS: modular REST API with RBAC and AI analytics",
  ],
};
