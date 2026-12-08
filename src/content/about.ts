/**
 * about.ts — plain-spoken profile copy, written from the brief.
 * No clichés. Every sentence earns its place.
 */

export interface About {
  name:          string;
  title:         string;
  education:     string;
  intro:         string[];     // 3–4 short paragraphs for the About view
  quickStats:    { label: string; value: string }[];
  contributions: { label: string; url?: string }[];
}

export const about: About = {
  name:      "Pranav Garg",
  title:     "Full-Stack Developer",
  education: "B.Tech Information Technology · IIIT Una · CGPA 8.04",

  /**
   * Written from the brief.
   * Rules applied: active voice, specific numbers, no "passionate about" or
   * "leverage", no adjective stacking, nothing the reader has to decode.
   */
  intro: [
    "I build web systems end-to-end — from database schema to React component. My focus is on the parts that are hard to get right: access control, query performance, bundle size, and the gap between a working prototype and something you can run in production.",

    "At DevTeam IIITU I lead a team of ten shipping features for a platform used by 2,000 students and faculty every day. We cut API response time 40% with compound indexing, shrank the frontend bundle 35% with code splitting, and pushed uptime to 99.9%. At Modelsuite AI I joined a contract to build a multi-tenant employee platform that unified four external tools; I owned the RBAC layer, the JWT pipeline, and the mentoring of 20 junior developers.",

    "The two projects I'm most interested in showing: RepoLens, which analyses 300+ file codebases and assigns a blast-radius risk score to every module; and UMS, a production REST API with Prisma, fine-grained RBAC, and a Gemini analytics dashboard — currently live on Render and Vercel.",

    "IIIT Una, B.Tech IT, graduating with an 8.04 CGPA. I also run AAVESH, the institute's technical club, and coordinated MERAKI 2026, a two-day festival with 2,000+ attendees.",
  ],

  quickStats: [
    { label: "GitHub contributions",  value: "3,000+"   },
    { label: "Production uptime",     value: "99.9%"    },
    { label: "API latency reduction", value: "40%"      },
    { label: "Developers mentored",   value: "20+"      },
    { label: "Team size led",         value: "10+"      },
    { label: "CGPA",                  value: "8.04"     },
  ],

  contributions: [
    { label: "WorldMonitor — global environmental data visualisation", url: "https://github.com/Pranav140" },
    { label: "GitCity — visual GitHub activity explorer",              url: "https://github.com/Pranav140" },
    { label: "RepoLens — codebase static analysis engine",            url: "https://github.com/Pranav140/REPOLENS" },
    { label: "UMS — modular REST API with RBAC",                       url: "https://github.com/Pranav140/UMS" },
  ],
};
