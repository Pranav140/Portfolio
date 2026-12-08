/**
 * experience.ts — work history rendered as a git-log timeline.
 *
 * Each role maps to one or more "commits" — short, imperative subject lines
 * matching the conventional-commit style used throughout the codebase.
 * The `diff` array holds the expanded details (shown as + lines when open).
 * `relatedProjects` links to DemoViewer entries.
 */

export interface CommitEntry {
  hash:      string;   // 7-char fake short hash
  subject:   string;   // conventional-commit style headline ≤ 72 chars
  date:      string;
  branch?:   string;   // e.g. "main", "feat/rbac"
  tag?:      string;   // e.g. "v2.0.0" — shows as a ref label
  diff:      string[]; // lines shown as `+  text` in expanded view
  skills:    string[]; // skill node ids to highlight in map
}

export interface Experience {
  id:              string;
  title:           string;
  company:         string;
  location:        string;
  period:          string;
  periodShort:     string;  // e.g. "Jan 2024 –"
  type:            "full-time" | "internship" | "contract" | "freelance";
  commits:         CommitEntry[];
  relatedProjects: string[];  // project ids
}

export const experiences: Experience[] = [
  {
    id:          "modelsuite-ai",
    title:       "Full-Stack Developer",
    company:     "Modelsuite AI",
    location:    "Remote",
    period:      "Feb 2026 – Apr 2026",
    periodShort: "Feb 2026",
    type:        "contract",
    relatedProjects: [],
    commits: [
      {
        hash:    "d4e2f1a",
        branch:  "main",
        date:    "Apr 2026",
        subject: "feat: multi-tenant platform unifying Jira, Slack, Discord, HubSpot",
        diff: [
          "Built gamified employee engagement platform for 1,000+ users",
          "Unified Jira, Slack, Discord, HubSpot into a single React dashboard",
          "Designed multi-tenant data isolation at schema level",
        ],
        skills: ["react", "nodejs", "express", "typescript"],
      },
      {
        hash:    "c3b1e9d",
        branch:  "feat/rbac",
        date:    "Mar 2026",
        subject: "feat: fine-grained RBAC + JWT refresh pipeline, API latency −40%",
        diff: [
          "Implemented permission-scoped RBAC middleware on every route",
          "Built JWT access + refresh token rotation with HTTP-only cookies",
          "Optimized MongoDB aggregations — API latency reduced 40%",
          "Added WebSocket notification layer for real-time event delivery",
        ],
        skills: ["mongodb", "rbac", "rest", "system-design"],
      },
      {
        hash:    "a7f3c2b",
        branch:  "docs/team",
        date:    "Feb 2026",
        subject: "chore: onboard and mentor 20+ junior developers",
        diff: [
          "Ran weekly architecture reviews and pair-programming sessions",
          "Wrote internal docs covering REST conventions, RBAC patterns, Git flow",
          "Reviewed 100+ PRs across the team during the engagement",
        ],
        skills: ["git", "github", "rest"],
      },
    ],
  },
  {
    id:          "devteam-iiitu",
    title:       "Full-Stack Lead",
    company:     "DevTeam IIITU",
    location:    "IIIT Una",
    period:      "Jan 2024 – Present",
    periodShort: "Jan 2024",
    type:        "full-time",
    relatedProjects: ["ums"],
    commits: [
      {
        hash:    "9e1a4c7",
        branch:  "main",
        tag:     "v1.0.0",
        date:    "Jan 2024",
        subject: "feat: production platform for 2,000+ users, 99.9% uptime",
        diff: [
          "Led team of 10+ developers building the institute's core platform",
          "Served 2,000+ students and faculty with 99.9% measured uptime",
          "Established incident-response runbook and on-call rotation",
        ],
        skills: ["nodejs", "express", "mongodb", "system-design"],
      },
      {
        hash:    "7b2d5f3",
        branch:  "perf/api",
        date:    "Mar 2024",
        subject: "perf: compound indexing cuts response time 40% at 10k MAU",
        diff: [
          "Profiled slow queries with MongoDB explain plans",
          "Added compound indexes on (userId, createdAt) and (role, status)",
          "Response time P95 dropped from 340ms to 195ms under 10,000 MAU load",
        ],
        skills: ["mongodb", "dbms", "rest"],
      },
      {
        hash:    "5c8e2a1",
        branch:  "feat/frontend",
        date:    "Jun 2024",
        subject: "perf: Redux + code splitting + lazy routes, bundle −35%",
        diff: [
          "Introduced Redux Toolkit with normalized state slices",
          "Split routes with React.lazy + Suspense boundaries",
          "Bundle size dropped from 1.8 MB to 1.17 MB (gzipped)",
        ],
        skills: ["react", "javascript", "typescript"],
      },
      {
        hash:    "3f1b9d6",
        branch:  "process/dx",
        date:    "Sep 2024",
        subject: "chore: Git workflow + PR standards, delivery velocity +30%",
        diff: [
          "Defined branch strategy: main / feat / fix / chore",
          "Enforced PR templates with checklist and reviewer assignment",
          "Cycle time (PR open → merge) improved from 4.2 days to 2.9 days",
        ],
        skills: ["git", "github"],
      },
    ],
  },
];

// ── Achievements styled as tagged releases ─────────────────────────────────

export interface Achievement {
  id:          string;
  tag:         string;    // e.g. "v3.0.0" — the release label
  title:       string;
  subtitle:    string;
  date:        string;
  highlights:  string[];
  url?:        string;
}

export const achievements: Achievement[] = [
  {
    id:       "aavesh-president",
    tag:      "v3.0.0",
    title:    "President — AAVESH",
    subtitle: "Technical Club · IIIT Una · 150+ members",
    date:     "2024 – Present",
    highlights: [
      "Led technical events, workshops, and hackathons for 150+ members",
      "Grew active participation by running beginner-friendly DSA and web-dev tracks",
      "Coordinated cross-club collaborations with coding and AI interest groups",
    ],
  },
  {
    id:       "meraki-2026",
    tag:      "v2.0.0",
    title:    "Overall Coordinator — MERAKI 2026",
    subtitle: "Annual Techno-Cultural Fest · 200+ team · 2,000+ footfall",
    date:     "2026",
    highlights: [
      "Managed 200+ volunteers across logistics, tech, creative, and PR verticals",
      "Oversaw budget allocation, sponsor outreach, and venue coordination",
      "Event reached 2,000+ footfall across two days — largest MERAKI edition",
    ],
  },
  {
    id:       "open-source",
    tag:      "v1.0.0",
    title:    "Open-Source Contributions",
    subtitle: "WorldMonitor · GitCity · 3,000+ GitHub contributions",
    date:     "2023 – Present",
    highlights: [
      "3,000+ GitHub contributions across personal and open-source projects",
      "Contributed to WorldMonitor — global environmental data visualisation",
      "Contributed to GitCity — visual GitHub activity explorer",
    ],
    url: "https://github.com/Pranav140",
  },
];
