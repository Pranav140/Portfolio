"use client";

/**
 * ExperienceView.tsx
 *
 * Git-log style timeline:
 *   Each role = a group of commits
 *   Each commit = short hash · branch label · date · subject
 *   Expanding a commit = diff-style `+  line` list + related project links
 *
 * Below the log: Achievements as tagged releases (v1.0.0, v2.0.0, …)
 */

import { useState, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { experiences, achievements } from "@/content/experience";
import { useStore } from "@/store/useStore";

// ── colour helpers ────────────────────────────────────────────────────────────
const BRANCH_COLORS: Record<string, string> = {
  main:            "var(--accent)",
  "feat/rbac":     "var(--warn)",
  "feat/frontend": "var(--warn)",
  "perf/api":      "#4a90d9",
  "perf/api-v2":   "#4a90d9",
  "process/dx":    "var(--muted)",
  "docs/team":     "var(--muted)",
};
function branchColor(b: string) { return BRANCH_COLORS[b] ?? "var(--muted)"; }

// ── subcomponents ─────────────────────────────────────────────────────────────

function HashBadge({ hash }: { hash: string }) {
  return (
    <span style={{
      fontFamily: "var(--font-jetbrains), monospace",
      fontSize:   10,
      color:      "var(--warn)",
      flexShrink: 0,
    }}>
      {hash}
    </span>
  );
}

function BranchLabel({ name }: { name: string }) {
  const color = branchColor(name);
  return (
    <span style={{
      fontFamily:   "var(--font-jetbrains), monospace",
      fontSize:     9,
      color,
      border:       `1px solid ${color}50`,
      borderRadius: 3,
      padding:      "1px 5px",
      flexShrink:   0,
    }}>
      {name}
    </span>
  );
}

function TagLabel({ name }: { name: string }) {
  return (
    <span style={{
      fontFamily:   "var(--font-jetbrains), monospace",
      fontSize:     9,
      color:        "var(--accent)",
      border:       "1px solid var(--accent)",
      borderRadius: 3,
      padding:      "1px 5px",
      flexShrink:   0,
    }}>
      {name}
    </span>
  );
}

// ─────────────────────────────────────────────────────────────────────────────

interface CommitRowProps {
  commit:         typeof experiences[0]["commits"][0];
  isOpen:         boolean;
  onToggle:       () => void;
  relatedProjects: string[];
  onOpenProject:  (id: string) => void;
}

function CommitRow({
  commit, isOpen, onToggle, relatedProjects, onOpenProject,
}: CommitRowProps) {
  const shouldReduce = useReducedMotion();
  const setSelectedNodes = useStore((s) => s.setSelectedNodes);

  const handleToggle = useCallback(() => {
    onToggle();
    // Highlight related skills in the architecture map
    if (!isOpen && commit.skills.length) {
      setSelectedNodes(commit.skills);
    }
  }, [isOpen, onToggle, commit.skills, setSelectedNodes]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handleToggle(); }
  }, [handleToggle]);

  return (
    <div style={{ marginBottom: 2 }}>
      {/* commit header row */}
      <div
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        aria-label={`Commit ${commit.hash}: ${commit.subject}`}
        onClick={handleToggle}
        onKeyDown={handleKeyDown}
        style={{
          display:     "flex",
          alignItems:  "center",
          gap:         8,
          padding:     "5px 8px",
          borderRadius: 4,
          cursor:      "pointer",
          background:  isOpen ? "var(--line)" : "transparent",
          transition:  "background 0.15s ease",
        }}
        className="hover:bg-[var(--line)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
      >
        {/* tree line dot */}
        <span style={{ color: "var(--line)", fontSize: 12, flexShrink: 0, userSelect: "none" }}>
          ●
        </span>

        <HashBadge hash={commit.hash} />

        {commit.tag && <TagLabel name={commit.tag} />}
        {commit.branch && <BranchLabel name={commit.branch} />}

        {/* subject */}
        <span style={{
          fontFamily: "var(--font-jetbrains), monospace",
          fontSize:   12,
          color:      isOpen ? "var(--text)" : "var(--muted)",
          flex:       1,
          whiteSpace: "nowrap",
          overflow:   "hidden",
          textOverflow: "ellipsis",
          transition: "color 0.15s ease",
        }}>
          {commit.subject}
        </span>

        <span style={{
          fontFamily: "var(--font-jetbrains), monospace",
          fontSize:   10,
          color:      "var(--muted)",
          flexShrink: 0,
          marginLeft: "auto",
        }}>
          {commit.date}
        </span>

        <span style={{
          fontSize:  10,
          color:     "var(--muted)",
          flexShrink: 0,
          transform: isOpen ? "rotate(90deg)" : "none",
          transition: shouldReduce ? "none" : "transform 0.15s ease",
        }}>
          ›
        </span>
      </div>

      {/* expanded diff */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="diff"
            initial={shouldReduce ? {} : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={shouldReduce ? {} : { height: 0, opacity: 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            style={{ overflow: "hidden" }}
          >
            <div style={{
              marginLeft:    20,
              paddingLeft:   12,
              borderLeft:    "1px solid var(--line)",
              paddingTop:    8,
              paddingBottom: 8,
            }}>
              {/* diff lines */}
              {commit.diff.map((line, i) => (
                <div
                  key={i}
                  style={{
                    fontFamily: "var(--font-jetbrains), monospace",
                    fontSize:   11,
                    lineHeight: 1.8,
                    color:      "var(--accent)",
                    display:    "flex",
                    gap:        6,
                  }}
                >
                  <span style={{ color: "var(--accent)", flexShrink: 0 }}>+</span>
                  <span style={{ color: "var(--text)" }}>{line}</span>
                </div>
              ))}

              {/* related projects */}
              {relatedProjects.length > 0 && (
                <div style={{ marginTop: 10, display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <span style={{
                    fontFamily: "var(--font-jetbrains), monospace",
                    fontSize:   10,
                    color:      "var(--muted)",
                    marginRight: 4,
                  }}>
                    related:
                  </span>
                  {relatedProjects.map((pid) => (
                    <button
                      key={pid}
                      onClick={(e) => { e.stopPropagation(); onOpenProject(pid); }}
                      style={{
                        fontFamily:   "var(--font-jetbrains), monospace",
                        fontSize:     10,
                        color:        "var(--accent)",
                        border:       "1px solid var(--accent)40",
                        borderRadius: 3,
                        padding:      "1px 7px",
                        background:   "transparent",
                        cursor:       "pointer",
                        transition:   "all 0.15s ease",
                      }}
                      className="hover:bg-[var(--accent)]/10 hover:border-[var(--accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                      aria-label={`Open ${pid} demo`}
                    >
                      open {pid} →
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────

function AchievementRelease({ a }: { a: typeof achievements[0] }) {
  const [open, setOpen] = useState(false);
  const shouldReduce    = useReducedMotion();

  return (
    <div style={{ marginBottom: 2 }}>
      <div
        role="button"
        tabIndex={0}
        aria-expanded={open}
        aria-label={`Release ${a.tag}: ${a.title}`}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen((v) => !v); } }}
        style={{
          display:     "flex",
          alignItems:  "center",
          gap:         8,
          padding:     "5px 8px",
          borderRadius: 4,
          cursor:      "pointer",
          background:  open ? "var(--line)" : "transparent",
        }}
        className="hover:bg-[var(--line)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
      >
        <span style={{ color: "var(--line)", fontSize: 12, flexShrink: 0 }}>◆</span>
        <TagLabel name={a.tag} />
        <span style={{
          fontFamily: "var(--font-jetbrains), monospace",
          fontSize:   12,
          color:      open ? "var(--text)" : "var(--muted)",
          flex:       1,
        }}>
          {a.title}
        </span>
        <span style={{
          fontFamily: "var(--font-jetbrains), monospace",
          fontSize:   10,
          color:      "var(--muted)",
          flexShrink: 0,
        }}>
          {a.date}
        </span>
        <span style={{
          fontSize:   10,
          color:      "var(--muted)",
          transform:  open ? "rotate(90deg)" : "none",
          transition: shouldReduce ? "none" : "transform 0.15s ease",
        }}>›</span>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="body"
            initial={shouldReduce ? {} : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={shouldReduce ? {} : { height: 0, opacity: 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            style={{ overflow: "hidden" }}
          >
            <div style={{
              marginLeft:    20,
              paddingLeft:   12,
              borderLeft:    "1px solid var(--line)",
              paddingTop:    6,
              paddingBottom: 8,
            }}>
              <div style={{
                fontFamily: "var(--font-jetbrains), monospace",
                fontSize:   10,
                color:      "var(--muted)",
                marginBottom: 6,
              }}>
                {a.subtitle}
              </div>
              {a.highlights.map((h, i) => (
                <div key={i} style={{
                  fontFamily: "var(--font-jetbrains), monospace",
                  fontSize:   11,
                  lineHeight: 1.8,
                  display:    "flex",
                  gap:        6,
                }}>
                  <span style={{ color: "var(--accent)", flexShrink: 0 }}>+</span>
                  <span style={{ color: "var(--text)" }}>{h}</span>
                </div>
              ))}
              {a.url && (
                <a
                  href={a.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display:    "inline-block",
                    marginTop:  8,
                    fontFamily: "var(--font-jetbrains), monospace",
                    fontSize:   10,
                    color:      "var(--accent)",
                  }}
                  className="hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                >
                  {a.url.replace("https://", "")} ↗
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main view
// ─────────────────────────────────────────────────────────────────────────────

export default function ExperienceView() {
  const setSelectedProject = useStore((s) => s.setSelectedProject);
  const setCurrentView     = useStore((s) => s.setCurrentView);
  // openKey = "roleId:commitHash"
  const [openKey, setOpenKey] = useState<string | null>(null);

  function toggleCommit(key: string) {
    setOpenKey((prev) => (prev === key ? null : key));
  }

  function handleOpenProject(pid: string) {
    setSelectedProject(pid);
    setCurrentView("projects");
  }

  return (
    <div
      style={{
        height:     "100%",
        overflowY:  "auto",
        padding:    "16px 20px",
        fontFamily: "var(--font-jetbrains), monospace",
      }}
      role="main"
      aria-label="Experience timeline"
    >
      {/* ── git log header ─────────────────────────────────────────────── */}
      <div style={{
        fontSize:      10,
        color:         "var(--muted)",
        textTransform: "uppercase",
        letterSpacing: "0.1em",
        marginBottom:  16,
        paddingBottom: 8,
        borderBottom:  "1px solid var(--line)",
      }}>
        $ git log --all --oneline --decorate
      </div>

      {/* ── commit log ─────────────────────────────────────────────────── */}
      {experiences.map((exp) => (
        <div key={exp.id} style={{ marginBottom: 20 }}>
          {/* role header */}
          <div style={{
            display:       "flex",
            alignItems:    "baseline",
            gap:           10,
            marginBottom:  8,
            paddingBottom: 6,
            borderBottom:  "1px solid var(--line)",
          }}>
            <span style={{ fontSize: 13, color: "var(--text)", fontWeight: 500 }}>
              {exp.title}
            </span>
            <span style={{ fontSize: 11, color: "var(--accent)" }}>
              @ {exp.company}
            </span>
            <span style={{ fontSize: 10, color: "var(--muted)", marginLeft: "auto" }}>
              {exp.period}
            </span>
          </div>

          {/* commits */}
          {exp.commits.map((commit) => {
            const key = `${exp.id}:${commit.hash}`;
            return (
              <CommitRow
                key={key}
                commit={commit}
                isOpen={openKey === key}
                onToggle={() => toggleCommit(key)}
                relatedProjects={exp.relatedProjects}
                onOpenProject={handleOpenProject}
              />
            );
          })}
        </div>
      ))}

      {/* ── achievements = tagged releases ─────────────────────────────── */}
      <div style={{
        marginTop:    24,
        paddingTop:   16,
        borderTop:    "1px solid var(--line)",
      }}>
        <div style={{
          fontSize:      10,
          color:         "var(--muted)",
          textTransform: "uppercase",
          letterSpacing: "0.1em",
          marginBottom:  12,
        }}>
          $ git tag --list --sort=-v:refname
        </div>

        {achievements.map((a) => (
          <AchievementRelease key={a.id} a={a} />
        ))}
      </div>
    </div>
  );
}
