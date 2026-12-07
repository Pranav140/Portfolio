export interface Experience {
  id: string;
  title: string;
  company: string;
  location: string;
  period: string;
  highlights: string[];
}

export const experiences: Experience[] = [
  {
    id: "devteam-iiitu",
    title: "Full-Stack Lead",
    company: "DevTeam IIITU",
    location: "IIIT Una",
    period: "Jan 2024 – Present",
    highlights: [
      "Led 10+ developers on the institute's production platform serving 2,000+ users with 99.9% uptime",
      "Built Express + MongoDB APIs with compound indexing, reducing response time by 40% for 10,000+ MAU",
      "Implemented Redux + code splitting + lazy routes, cutting bundle size by 35%",
      "Established Git workflow standards and code reviews, improving delivery velocity by 30%",
    ],
  },
  {
    id: "modelsuite-ai",
    title: "Full-Stack Developer",
    company: "Modelsuite AI",
    location: "Remote",
    period: "Feb 2026 – Apr 2026",
    highlights: [
      "Built multi-tenant gamified employee platform unifying Jira, Slack, Discord, HubSpot for 1,000+ users",
      "Implemented fine-grained RBAC and JWT refresh pipelines with optimized MongoDB aggregations (API latency -40%)",
      "Integrated WebSocket notifications for real-time updates",
      "Mentored 20+ junior developers on best practices and architecture",
    ],
  },
];
