/**
 * commandRegistry.ts
 *
 * Typed command registry for the Mission Control terminal.
 * Adding a new command = one `this.register(...)` call.
 *
 * The terminal instance is passed into `execute()` rather than stored at
 * construction time, so the registry never holds a stale reference.
 */

import type { Terminal } from "@xterm/xterm";
import type { ParsedCommand } from "./parser";
import { findClosestCommand } from "./parser";
import { useStore } from "@/store/useStore";
import { projects } from "@/content/projects";
import { skills }   from "@/content/skills";
import { experiences } from "@/content/experience";
import { about }    from "@/content/about";
import { contact }  from "@/content/contact";

// ─── types ────────────────────────────────────────────────────────────────────

export type CommandHandler = (
  parsed: ParsedCommand,
  term: Terminal
) => void | Promise<void>;

export interface CommandDefinition {
  handler:     CommandHandler;
  description: string;
  usage?:      string;
  aliases?:    string[];
  hidden?:     boolean; // won't appear in `help` output
}

// ─── registry ─────────────────────────────────────────────────────────────────

export class CommandRegistry {
  private readonly map = new Map<string, CommandDefinition>();

  constructor() {
    this.registerAll();
  }

  // ── public API ──────────────────────────────────────────────────────────────

  register(name: string, def: CommandDefinition): void {
    this.map.set(name, def);
    for (const alias of def.aliases ?? []) {
      this.map.set(alias, def);
    }
  }

  execute(parsed: ParsedCommand, term: Terminal): void {
    if (!parsed.command) return;
    const def = this.map.get(parsed.command);
    if (def) {
      Promise.resolve(def.handler(parsed, term)).catch((err) => {
        term.writeln(`\x1b[31mRuntime error:\x1b[0m ${String(err)}`);
      });
    } else {
      this.suggestCommand(parsed.command, term);
    }
  }

  /** Returns commands that start with `prefix`, for tab-completion. */
  getCompletions(prefix: string): string[] {
    if (!prefix) return [];
    const unique = new Set<string>();
    for (const [name, def] of this.map) {
      // skip alias duplicates — only offer the canonical name
      if (!def.aliases?.includes(name) || !this.map.has(name)) {
        if (name.startsWith(prefix)) unique.add(name);
      }
    }
    return [...unique].sort();
  }

  // ── private helpers ─────────────────────────────────────────────────────────

  private suggestCommand(input: string, term: Terminal): void {
    const names = [...this.map.keys()];
    const suggestion = findClosestCommand(input, names);
    term.writeln(`\x1b[31m✗\x1b[0m command not found: ${input}`);
    if (suggestion) {
      term.writeln(`  \x1b[33mDid you mean:\x1b[0m \x1b[36m${suggestion}\x1b[0m?`);
    }
    term.writeln(`  Type \x1b[36mhelp\x1b[0m to see all commands.`);
  }

  // ── command registration ────────────────────────────────────────────────────

  private registerAll(): void {
    // ── help ──────────────────────────────────────────────────────────────────
    this.register("help", {
      description: "Show all available commands",
      handler: (_p, term) => {
        term.writeln("\x1b[1;36mAvailable commands\x1b[0m");
        term.writeln("");
        const seen = new Set<CommandDefinition>();
        for (const [, def] of this.map) {
          if (seen.has(def) || def.hidden) continue;
          seen.add(def);
          const col1 = (def.usage ?? "").padEnd(32) || "".padEnd(32);
          const aliases = def.aliases?.length
            ? `  \x1b[2m(${def.aliases.join(", ")})\x1b[0m`
            : "";
          term.writeln(
            `  \x1b[36m${col1}\x1b[0m${def.description}${aliases}`
          );
        }
        term.writeln("");
        term.writeln(
          "  \x1b[2mTab\x1b[0m  auto-complete  " +
          "\x1b[2m↑/↓\x1b[0m  history  " +
          "\x1b[2mCtrl+C\x1b[0m  cancel  " +
          "\x1b[2mCtrl+L\x1b[0m  clear"
        );
      },
    });

    // ── ls ────────────────────────────────────────────────────────────────────
    this.register("ls", {
      description: "List resources",
      usage: "ls [projects]",
      handler: (p, term) => {
        const resource = p.args[0] ?? "projects";
        if (resource !== "projects") {
          term.writeln(`\x1b[31m✗\x1b[0m unknown resource: ${resource}`);
          term.writeln("  \x1b[33mTry:\x1b[0m ls projects");
          return;
        }
        term.writeln("\x1b[1;36mProjects\x1b[0m");
        term.writeln("");
        for (const proj of projects) {
          term.writeln(
            `  \x1b[32m${proj.id.padEnd(12)}\x1b[0m  ` +
            `\x1b[1m${proj.name}\x1b[0m`
          );
          term.writeln(
            `  ${"".padEnd(12)}  \x1b[2m${proj.description.slice(0, 65)}…\x1b[0m`
          );
          term.writeln("");
        }
        term.writeln(
          `  \x1b[2mUse\x1b[0m \x1b[36mopen <id>\x1b[0m \x1b[2mto open a project\x1b[0m`
        );
      },
    });

    // ── open ──────────────────────────────────────────────────────────────────
    this.register("open", {
      description: "Open a project — highlights its nodes in the map",
      usage: "open <project-id>",
      handler: (p, term) => {
        const id = p.args[0];
        if (!id) {
          term.writeln(`\x1b[31mUsage:\x1b[0m open <project-id>`);
          term.writeln(
            `  \x1b[33mAvailable:\x1b[0m ${projects.map((pr) => pr.id).join("  ")}`
          );
          return;
        }
        const proj = projects.find((pr) => pr.id === id.toLowerCase());
        if (!proj) {
          term.writeln(`\x1b[31m✗\x1b[0m project not found: ${id}`);
          term.writeln(
            `  \x1b[33mAvailable:\x1b[0m ${projects.map((pr) => pr.id).join("  ")}`
          );
          return;
        }

        // ── update global state ────────────────────────────────────────────
        useStore.getState().setSelectedProject(proj.id);
        useStore.getState().setCurrentView("projects");

        term.writeln(`\x1b[32m✓\x1b[0m \x1b[1m${proj.name}\x1b[0m`);
        term.writeln("");
        term.writeln(`  \x1b[2m${proj.description}\x1b[0m`);
        term.writeln("");
        term.write("  \x1b[33mStack:\x1b[0m  ");
        proj.technologies.forEach((t) => term.write(`\x1b[36m${t}\x1b[0m  `));
        term.writeln("");
        term.writeln("");
        term.writeln("  \x1b[1mHighlights\x1b[0m");
        for (const h of proj.highlights) {
          term.writeln(`    \x1b[32m•\x1b[0m ${h}`);
        }
        term.writeln("");
        term.writeln(`  \x1b[36mRepo:\x1b[0m ${proj.repo}`);
        term.writeln("");
        term.writeln(
          "  \x1b[2m→ Architecture map updated — see left pane\x1b[0m"
        );
      },
    });

    // ── skills ────────────────────────────────────────────────────────────────
    this.register("skills", {
      description: "Show skills",
      usage: "skills [--level]",
      handler: (p, term) => {
        useStore.getState().setCurrentView("skills");

        if (p.flags["level"]) {
          const categories: Array<{ key: string; label: string }> = [
            { key: "language",  label: "Languages" },
            { key: "framework", label: "Frameworks & Libraries" },
            { key: "data",      label: "Databases & Data" },
            { key: "tool",      label: "Tools & Platforms" },
            { key: "concept",   label: "Concepts & Practices" },
          ];
          term.writeln("\x1b[1;36mSkills by category\x1b[0m");
          term.writeln("");
          for (const cat of categories) {
            const catSkills = skills.filter((s) => s.category === cat.key);
            if (!catSkills.length) continue;
            term.writeln(`  \x1b[1m${cat.label}\x1b[0m`);
            term.write("    ");
            for (const s of catSkills) term.write(`\x1b[36m${s.name}\x1b[0m  `);
            term.writeln("");
            term.writeln("");
          }
        } else {
          term.writeln("\x1b[1;36mSkills\x1b[0m  \x1b[2m(try skills --level)\x1b[0m");
          term.writeln("");
          term.write("  ");
          for (const s of skills) term.write(`\x1b[36m${s.name}\x1b[0m  `);
          term.writeln("");
        }
      },
    });

    // ── experience ────────────────────────────────────────────────────────────
    this.register("experience", {
      description: "Show work experience",
      usage: "experience",
      aliases: ["exp"],
      handler: (_p, term) => {
        useStore.getState().setCurrentView("experience");
        term.writeln("\x1b[1;36mWork Experience\x1b[0m");
        for (const exp of experiences) {
          term.writeln("");
          term.writeln(
            `  \x1b[1m${exp.title}\x1b[0m  \x1b[2mat\x1b[0m  \x1b[36m${exp.company}\x1b[0m`
          );
          term.writeln(`  \x1b[2m${exp.location}  ·  ${exp.period}\x1b[0m`);
          term.writeln("");
          for (const commit of exp.commits) {
            term.writeln(`    \x1b[33m${commit.hash}\x1b[0m  ${commit.subject}`);
          }
        }
      },
    });

    // ── git log ───────────────────────────────────────────────────────────────
    this.register("git", {
      description: "git log — activity history",
      usage: "git log",
      handler: (p, term) => {
        if (p.args[0] !== "log") {
          term.writeln(`\x1b[31mUsage:\x1b[0m git log`);
          return;
        }
        const entries = [
          { hash: "a3f8b1c", msg: "feat: add live telemetry WebSocket stream" },
          { hash: "d92e4a7", msg: "feat: xterm.js terminal with full command registry" },
          { hash: "c17f2b8", msg: "feat: skills architecture map with React Flow" },
          { hash: "8e3d9c1", msg: "feat: Prisma schema + Express REST API" },
          { hash: "5b1a6f4", msg: "feat: responsive three-pane shell" },
          { hash: "2c9d3e7", msg: "chore: initial project scaffold" },
        ];
        for (const e of entries) {
          term.writeln(
            `\x1b[33mcommit ${e.hash}\x1b[0m  ${e.msg}`
          );
        }
        term.writeln("");
        term.writeln(
          `  \x1b[2m→ 3,000+ contributions on GitHub\x1b[0m`
        );
      },
    });

    // ── about / whoami ────────────────────────────────────────────────────────
    this.register("about", {
      description: "About Pranav Garg",
      usage: "about",
      aliases: ["whoami"],
      handler: (_p, term) => {
        useStore.getState().setCurrentView("about");
        term.writeln(`\x1b[1;36m${about.name}\x1b[0m`);
        term.writeln(`\x1b[2m${about.title}  ·  ${about.education}\x1b[0m`);
        term.writeln("");
        for (const p of about.intro) {
          term.writeln(`  ${p}`);
          term.writeln("");
        }
      },
    });

    // ── contact ───────────────────────────────────────────────────────────────
    this.register("contact", {
      description: "Show contact information",
      usage: "contact",
      handler: (_p, term) => {
        useStore.getState().setCurrentView("contact");
        term.writeln("\x1b[1;36mContact\x1b[0m");
        term.writeln("");
        term.writeln(`  \x1b[1mEmail\x1b[0m     ${contact.email}`);
        term.writeln(`  \x1b[1mGitHub\x1b[0m    ${contact.github}`);
        term.writeln(`  \x1b[1mLinkedIn\x1b[0m  ${contact.linkedin}`);
        term.writeln("");
        term.writeln("  \x1b[2mOr try:\x1b[0m \x1b[36msudo hire-me\x1b[0m");
      },
    });

    // ── achievements ──────────────────────────────────────────────────────────
    this.register("achievements", {
      description: "Achievements and leadership",
      usage: "achievements",
      handler: (_p, term) => {
        // Import achievements from experience content
        const { achievements } = require("@/content/experience");
        term.writeln("\x1b[1;36mAchievements\x1b[0m");
        term.writeln("");
        for (const a of achievements) {
          term.writeln(`  \x1b[33m★\x1b[0m  \x1b[36m${a.tag}\x1b[0m  ${a.title}`);
          term.writeln(`     \x1b[2m${a.subtitle}\x1b[0m`);
        }
        term.writeln("");
        term.writeln("\x1b[1;36mOpen-source & Contributions\x1b[0m");
        term.writeln("");
        for (const c of about.contributions) {
          term.writeln(`  \x1b[32m✓\x1b[0m  ${c.label}`);
        }
      },
    });

    // ── clear ─────────────────────────────────────────────────────────────────
    this.register("clear", {
      description: "Clear the terminal",
      usage: "clear",
      aliases: ["cls"],
      handler: (_p, term) => { term.clear(); },
    });

    // ── theme ─────────────────────────────────────────────────────────────────
    this.register("theme", {
      description: "Show or set theme",
      usage: "theme [dark|light]",
      handler: (p, term) => {
        const arg = p.args[0];
        if (!arg || arg === "dark") {
          term.writeln("\x1b[1;36mTheme:\x1b[0m dark (mission-control)");
          term.writeln("  \x1b[2mLight theme is not available — dark is the only right choice.\x1b[0m");
        } else if (arg === "light") {
          term.writeln("\x1b[33m⚠\x1b[0m  Seriously?");
          term.writeln("  Mission control runs in the dark. Try \x1b[36mtheme dark\x1b[0m.");
        } else {
          term.writeln(`\x1b[31m✗\x1b[0m unknown theme: ${arg}`);
        }
      },
    });

    // ── ask (AI) ──────────────────────────────────────────────────────────────
    this.register("ask", {
      description: "Ask the AI assistant a question",
      usage: "ask <question>",
      handler: async (p, term) => {
        const question = p.args.join(" ").trim();
        if (!question) {
          term.writeln("\x1b[31mUsage:\x1b[0m ask <question>");
          term.writeln("  \x1b[2mExample:\x1b[0m ask what stack did you use for RepoLens?");
          return;
        }
        term.writeln(`\x1b[36m?\x1b[0m ${question}`);
        term.write("\x1b[2m  thinking…\x1b[0m");
        try {
          const res = await fetch("http://localhost:8080/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: question }),
          });
          const json = await res.json() as { response?: string; error?: string };
          term.write("\r\x1b[K"); // erase "thinking…" line
          if (json.response) {
            term.writeln(`\x1b[32m✓\x1b[0m ${json.response}`);
          } else {
            term.writeln(`\x1b[33m⚠\x1b[0m ${json.error ?? "AI is offline in this build"}`);
            term.writeln(
              "  \x1b[2mSet GEMINI_API_KEY in .env to enable AI features.\x1b[0m"
            );
          }
        } catch {
          term.write("\r\x1b[K");
          term.writeln("\x1b[31m✗\x1b[0m Could not reach backend.");
          term.writeln(
            "  \x1b[2mIs the server running?  npm run server:dev\x1b[0m"
          );
        }
      },
    });

    // ── curl ──────────────────────────────────────────────────────────────────
    this.register("curl", {
      description: "HTTP request to the backend, pretty-prints JSON",
      usage: "curl <endpoint>",
      handler: async (p, term) => {
        const endpoint = p.args[0];
        if (!endpoint) {
          term.writeln("\x1b[31mUsage:\x1b[0m curl <endpoint>");
          term.writeln("  \x1b[2mExample:\x1b[0m curl /api/projects");
          return;
        }
        const url = endpoint.startsWith("http")
          ? endpoint
          : `http://localhost:8080${endpoint}`;
        term.writeln(`\x1b[36m→\x1b[0m GET ${url}`);
        try {
          const res  = await fetch(url);
          const data = await res.json();
          // colourised pretty-print
          prettyJson(term, data, 0);
          term.writeln("");
          term.writeln(
            `\x1b[32m${res.status} ${res.statusText}\x1b[0m`
          );
        } catch (err) {
          term.writeln(`\x1b[31m✗\x1b[0m ${String(err)}`);
        }
      },
    });

    // ── sudo hire-me ──────────────────────────────────────────────────────────
    this.register("sudo", {
      description: "Execute privileged commands ( try: sudo hire-me )",
      usage: "sudo <cmd>",
      handler: (p, term) => {
        const sub = p.args[0];
        if (sub !== "hire-me") {
          term.writeln(
            `\x1b[31msudo:\x1b[0m ${sub ?? "(no command)"}: command not found`
          );
          term.writeln("  \x1b[2mTry:\x1b[0m \x1b[36msudo hire-me\x1b[0m");
          return;
        }

        // ── easter-egg animation ─────────────────────────────────────────────
        useStore.getState().setCurrentView("contact");

        const frames = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
        let fi = 0;
        term.writeln("\x1b[2m[sudo] validating credentials…\x1b[0m");
        term.write("\x1b[33m" + frames[0] + "\x1b[0m");

        const spin = setInterval(() => {
          fi = (fi + 1) % frames.length;
          term.write(`\r\x1b[33m${frames[fi]}\x1b[0m`);
        }, 80);

        setTimeout(() => {
          clearInterval(spin);
          term.write("\r\x1b[K");
          term.writeln("\x1b[32m✓ Authentication successful.\x1b[0m");
          term.writeln("");

          const card = [
            "╔══════════════════════════════════════════════════╗",
            "║                                                  ║",
            "║          PRANAV GARG  —  HIRE ME                 ║",
            "║                                                  ║",
            "║  Full-Stack Developer  ·  System Architect       ║",
            "║  B.Tech IT · IIIT Una · CGPA 8.04               ║",
            "║                                                  ║",
            "║  • Led 10+ devs, 2000+ users, 99.9% uptime      ║",
            "║  • API latency –40%  |  bundle size –35%        ║",
            "║  • Mentored 20+ engineers at Modelsuite AI       ║",
            "║                                                  ║",
            "║  gargpranav.work@gmail.com                       ║",
            "║  github.com/Pranav140                            ║",
            "║  linkedin.com/in/pranav-garg-4729ab277           ║",
            "║                                                  ║",
            "╚══════════════════════════════════════════════════╝",
          ];

          let i = 0;
          const printLine = () => {
            if (i < card.length) {
              term.writeln(`\x1b[1;36m  ${card[i]}\x1b[0m`);
              i++;
              setTimeout(printLine, 55);
            } else {
              term.writeln("");
              term.writeln(
                "  \x1b[33m✨  Permission granted to make this your best hire. ✨\x1b[0m"
              );
            }
          };
          printLine();
        }, 1200);
      },
    });
  }
}

// ─── colourised JSON printer ───────────────────────────────────────────────────

function prettyJson(term: Terminal, value: unknown, depth: number): void {
  const indent = "  ".repeat(depth + 1);
  if (Array.isArray(value)) {
    term.writeln("[");
    value.forEach((item, i) => {
      term.write(indent);
      prettyJson(term, item, depth + 1);
      if (i < value.length - 1) term.write(",");
      term.writeln("");
    });
    term.write("  ".repeat(depth) + "]");
  } else if (value !== null && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>);
    term.writeln("{");
    entries.forEach(([k, v], i) => {
      term.write(`${indent}\x1b[36m"${k}"\x1b[0m: `);
      prettyJson(term, v, depth + 1);
      if (i < entries.length - 1) term.write(",");
      term.writeln("");
    });
    term.write("  ".repeat(depth) + "}");
  } else if (typeof value === "string") {
    term.write(`\x1b[32m"${value}"\x1b[0m`);
  } else if (typeof value === "number") {
    term.write(`\x1b[33m${value}\x1b[0m`);
  } else if (typeof value === "boolean") {
    term.write(`\x1b[35m${value}\x1b[0m`);
  } else {
    term.write(`\x1b[2m${value}\x1b[0m`);
  }
}
