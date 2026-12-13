"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { experiences, achievements } from "@/content/experience";
import { useStore } from "@/store/useStore";

const BRANCH_COLORS: Record<string, string> = {
  main:            "var(--accent)",
  "feat/rbac":     "var(--warn)",
  "feat/frontend": "var(--warn)",
  "perf/api":      "var(--info)",
  "process/dx":    "var(--muted)",
  "docs/team":     "var(--muted)",
};

function branchColor(b: string) { return BRANCH_COLORS[b] ?? "var(--muted)"; }

function Pill({ text, color }: { text: string; color: string }) {
  return (
    <span style={{
      fontFamily: "var(--font-mono)",
      fontSize: 9,
      color,
      border: `1px solid ${color}50`,
      borderRadius: 3,
      padding: "1px 6px",
      flexShrink: 0,
      letterSpacing: "0.02em",
    }}>{text}</span>
  );
}

function CommitRow({ commit, isOpen, onToggle, relatedProjects, onOpenProject }: {
  commit: typeof experiences[0]["commits"][0];
  isOpen: boolean;
  onToggle: () => void;
  relatedProjects: string[];
  onOpenProject: (id: string) => void;
}) {
  const shouldReduce    = useReducedMotion();
  const setSelectedNodes = useStore((s) => s.setSelectedNodes);

  const toggle = useCallback(() => {
    onToggle();
    if (!isOpen && commit.skills.length) setSelectedNodes(commit.skills);
  }, [isOpen, onToggle, commit.skills, setSelectedNodes]);

  return (
    <div style={{ marginBottom: 1 }}>
      <div
        role="button" tabIndex={0}
        aria-expanded={isOpen}
        aria-label={`${commit.hash}: ${commit.subject}`}
        onClick={toggle}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } }}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "7px 10px",
          borderRadius: "var(--radius-sm)",
          cursor: "pointer",
          background: isOpen ? "var(--panel-raised)" : "transparent",
          transition: "background 0.12s",
        }}
        className="hover:bg-[var(--panel-raised)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
      >
        <span style={{
          width: 6, height: 6, borderRadius: "50%",
          background: isOpen ? "var(--accent)" : "var(--line)",
          flexShrink: 0,
          transition: "background 0.15s",
        }} />

        <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--warn)", flexShrink: 0 }}>
          {commit.hash}
        </span>

        {commit.tag    && <Pill text={commit.tag}    color="var(--accent)" />}
        {commit.branch && <Pill text={commit.branch} color={branchColor(commit.branch)} />}

        <span style={{
          fontFamily: "var(--font-mono)",
          fontSize: 11,
          color: isOpen ? "var(--text)" : "var(--text-dim)",
          flex: 1,
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
          transition: "color 0.12s",
        }}>
          {commit.subject}
        </span>

        <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--muted)", flexShrink: 0 }}>
          {commit.date}
        </span>
        <span style={{
          fontSize: 10, color: "var(--muted)",
          transform: isOpen ? "rotate(90deg)" : "none",
          transition: shouldReduce ? "none" : "transform 0.15s",
          flexShrink: 0,
        }}>›</span>
      </div>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="diff"
            initial={shouldReduce ? {} : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={shouldReduce ? {} : { height: 0, opacity: 0 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            style={{ overflow: "hidden" }}
          >
            <div style={{
              marginLeft: 22, paddingLeft: 14,
              borderLeft: "1px solid var(--line)",
              paddingTop: 8, paddingBottom: 10,
            }}>
              {commit.diff.map((line, i) => (
                <div key={i} style={{
                  display: "flex", gap: 8,
                  fontFamily: "var(--font-mono)", fontSize: 11, lineHeight: 1.8,
                }}>
                  <span style={{ color: "var(--accent)", flexShrink: 0 }}>+</span>
                  <span style={{ color: "var(--text-dim)" }}>{line}</span>
                </div>
              ))}
              {relatedProjects.length > 0 && (
                <div style={{ marginTop: 10, display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--muted)" }}>see demo:</span>
                  {relatedProjects.map((pid) => (
                    <button key={pid} onClick={(e) => { e.stopPropagation(); onOpenProject(pid); }}
                      style={{
                        fontFamily: "var(--font-mono)", fontSize: 9,
                        color: "var(--accent)",
                        border: "1px solid var(--accent-dim)",
                        borderRadius: 3, padding: "1px 8px",
                        background: "transparent", cursor: "pointer",
                        transition: "all 0.12s",
                      }}
                      className="hover:bg-[var(--accent-glow)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                    >
                      {pid} →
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

function AchievementRow({ a }: { a: typeof achievements[0] }) {
  const [open, setOpen] = useState(false);
  const shouldReduce    = useReducedMotion();

  return (
    <div style={{ marginBottom: 1 }}>
      <div
        role="button" tabIndex={0}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen((v) => !v); } }}
        style={{
          display: "flex", alignItems: "center", gap: 8,
          padding: "7px 10px", borderRadius: "var(--radius-sm)",
          cursor: "pointer",
          background: open ? "var(--panel-raised)" : "transparent",
          transition: "background 0.12s",
        }}
        className="hover:bg-[var(--panel-raised)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
      >
        <span style={{ color: "var(--warn)", fontSize: 10, flexShrink: 0 }}>◆</span>
        <Pill text={a.tag} color="var(--accent)" />
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: open ? "var(--text)" : "var(--text-dim)", flex: 1 }}>
          {a.title}
        </span>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--muted)", flexShrink: 0 }}>{a.date}</span>
        <span style={{
          fontSize: 10, color: "var(--muted)",
          transform: open ? "rotate(90deg)" : "none",
          transition: shouldReduce ? "none" : "transform 0.15s",
          flexShrink: 0,
        }}>›</span>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="body"
            initial={shouldReduce ? {} : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={shouldReduce ? {} : { height: 0, opacity: 0 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            style={{ overflow: "hidden" }}
          >
            <div style={{
              marginLeft: 22, paddingLeft: 14,
              borderLeft: "1px solid var(--line)",
              paddingTop: 6, paddingBottom: 10,
            }}>
              <p style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--muted)", marginBottom: 8 }}>
                {a.subtitle}
              </p>
              {a.highlights.map((h, i) => (
                <div key={i} style={{
                  display: "flex", gap: 8,
                  fontFamily: "var(--font-mono)", fontSize: 11, lineHeight: 1.8,
                }}>
                  <span style={{ color: "var(--accent)", flexShrink: 0 }}>+</span>
                  <span style={{ color: "var(--text-dim)" }}>{h}</span>
                </div>
              ))}
              {a.url && (
                <a href={a.url} target="_blank" rel="noopener noreferrer"
                  style={{ display: "inline-block", marginTop: 8, fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--accent)" }}
                  className="hover:underline">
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

export default function ExperienceView() {
  const setSelectedProject = useStore((s) => s.setSelectedProject);
  const setCurrentView     = useStore((s) => s.setCurrentView);
  const [openKey, setOpenKey] = useState<string | null>(null);

  function handleOpenProject(pid: string) {
    setSelectedProject(pid);
    setCurrentView("projects");
  }

  return (
    <div
      style={{ height: "100%", overflowY: "auto", padding: "20px 16px 40px" }}
      role="main" aria-label="Experience timeline"
    >
      {/* Command label */}
      <p style={{
        fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--muted)",
        letterSpacing: "0.08em", marginBottom: 20, paddingBottom: 12,
        borderBottom: "1px solid var(--line)",
      }}>
        $ git log --all --oneline --decorate
      </p>

      {/* Commits */}
      {experiences.map((exp) => (
        <div key={exp.id} style={{ marginBottom: 24 }}>
          <div style={{
            display: "flex", alignItems: "baseline", gap: 10,
            marginBottom: 8, paddingBottom: 8,
            borderBottom: "1px solid var(--line)",
          }}>
            <span style={{ fontFamily: "var(--font-sans)", fontSize: 13, fontWeight: 600, color: "var(--text)" }}>
              {exp.title}
            </span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--accent)" }}>
              @ {exp.company}
            </span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--muted)", marginLeft: "auto" }}>
              {exp.period}
            </span>
          </div>

          {exp.commits.map((commit) => {
            const key = `${exp.id}:${commit.hash}`;
            return (
              <CommitRow
                key={key}
                commit={commit}
                isOpen={openKey === key}
                onToggle={() => setOpenKey((p) => p === key ? null : key)}
                relatedProjects={exp.relatedProjects}
                onOpenProject={handleOpenProject}
              />
            );
          })}
        </div>
      ))}

      {/* Achievements */}
      <div style={{ marginTop: 24, paddingTop: 16, borderTop: "1px solid var(--line)" }}>
        <p style={{
          fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--muted)",
          letterSpacing: "0.08em", marginBottom: 12,
        }}>
          $ git tag --list --sort=-v:refname
        </p>
        {achievements.map((a) => <AchievementRow key={a.id} a={a} />)}
      </div>
    </div>
  );
}
