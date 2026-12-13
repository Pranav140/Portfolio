"use client";

/**
 * RepoLensDemo.tsx — Animated demo for RepoLens.
 *
 * Shows:
 *   1. File tree scanning (files appearing one by one with a scan line)
 *   2. Dependency graph building (edges drawing between modules)
 *   3. Blast-radius risk scores revealing with colour-coded bars
 *   4. A summary panel with the final report
 *
 * Pure React + Framer Motion — no video, no canvas.
 */

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

// ── fake repository tree ──────────────────────────────────────────────────────

const FILES = [
  { path: "src/index.ts",             risk: 94, type: "entry" },
  { path: "src/analyzer/parser.ts",   risk: 87, type: "core"  },
  { path: "src/analyzer/graph.ts",    risk: 91, type: "core"  },
  { path: "src/analyzer/scorer.ts",   risk: 76, type: "core"  },
  { path: "src/reporters/json.ts",    risk: 32, type: "util"  },
  { path: "src/reporters/html.ts",    risk: 28, type: "util"  },
  { path: "src/utils/fs.ts",          risk: 41, type: "util"  },
  { path: "src/utils/cache.ts",       risk: 55, type: "util"  },
  { path: "tests/parser.test.ts",     risk: 12, type: "test"  },
  { path: "tests/graph.test.ts",      risk: 14, type: "test"  },
];

const EDGES = [
  [0, 1], [0, 2], [1, 2], [2, 3], [3, 4], [3, 5], [0, 6], [2, 7],
];

function riskColor(r: number) {
  if (r >= 80) return "#ff5c7a";
  if (r >= 55) return "#ffb454";
  return "#3ee6c4";
}

function riskLabel(r: number) {
  if (r >= 80) return "HIGH";
  if (r >= 55) return "MED";
  return "LOW";
}

// ── phases of the animation ───────────────────────────────────────────────────
type Phase = "scanning" | "graphing" | "scoring" | "report";

export default function RepoLensDemo() {
  const shouldReduce = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("scanning");
  const [visibleFiles, setVisibleFiles] = useState(0);
  const [visibleEdges, setVisibleEdges] = useState(0);
  const [visibleScores, setVisibleScores] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  function clear() { timerRef.current.forEach(clearTimeout); timerRef.current = []; }

  function run() {
    clear();
    setPhase("scanning");
    setVisibleFiles(0);
    setVisibleEdges(0);
    setVisibleScores(0);

    if (shouldReduce) {
      setVisibleFiles(FILES.length);
      setVisibleEdges(EDGES.length);
      setVisibleScores(FILES.length);
      setPhase("report");
      return;
    }

    // Phase 1: scan files
    FILES.forEach((_, i) => {
      timerRef.current.push(setTimeout(() => {
        setVisibleFiles(i + 1);
      }, i * 120));
    });

    // Phase 2: graph
    const graphStart = FILES.length * 120 + 300;
    timerRef.current.push(setTimeout(() => setPhase("graphing"), graphStart));
    EDGES.forEach((_, i) => {
      timerRef.current.push(setTimeout(() => {
        setVisibleEdges(i + 1);
      }, graphStart + 200 + i * 100));
    });

    // Phase 3: scoring
    const scoreStart = graphStart + 200 + EDGES.length * 100 + 400;
    timerRef.current.push(setTimeout(() => setPhase("scoring"), scoreStart));
    FILES.forEach((_, i) => {
      timerRef.current.push(setTimeout(() => {
        setVisibleScores(i + 1);
      }, scoreStart + 100 + i * 110));
    });

    // Phase 4: report
    const reportStart = scoreStart + 100 + FILES.length * 110 + 500;
    timerRef.current.push(setTimeout(() => setPhase("report"), reportStart));

    // Loop
    const loopAt = reportStart + 3000;
    timerRef.current.push(setTimeout(run, loopAt));
  }

  useEffect(() => { run(); return clear; }, []);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "var(--bg)",
        display: "flex",
        fontFamily: "var(--font-jetbrains), monospace",
        overflow: "hidden",
        position: "relative",
      }}
    >
      {/* ── LEFT: file tree ── */}
      <div style={{ width: "42%", borderRight: "1px solid var(--line)", padding: "10px 0", overflowY: "hidden" }}>
        <div style={{ fontSize: 9, color: "var(--accent)", textTransform: "uppercase", letterSpacing: "0.12em", padding: "0 12px", marginBottom: 8 }}>
          {phase === "scanning" ? "▶ Scanning 300+ files…" : "✓ Scan complete"}
        </div>
        {FILES.slice(0, visibleFiles).map((f) => (
          <motion.div
            key={f.path}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.15 }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "2px 12px",
              fontSize: 10,
            }}
          >
            <span style={{ color: f.type === "core" ? "var(--warn)" : f.type === "entry" ? "var(--danger)" : "var(--muted)" }}>
              {f.type === "test" ? "🧪" : "📄"}
            </span>
            <span style={{ color: "var(--muted)", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {f.path}
            </span>
            {phase !== "scanning" && (
              <span style={{ color: riskColor(f.risk), fontSize: 9, flexShrink: 0 }}>
                {riskLabel(f.risk)}
              </span>
            )}
          </motion.div>
        ))}
      </div>

      {/* ── RIGHT: graph + scores / report ── */}
      <div style={{ flex: 1, padding: 10, display: "flex", flexDirection: "column", gap: 8 }}>

        {/* Mini dependency graph using SVG */}
        {(phase === "graphing" || phase === "scoring" || phase === "report") && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ flex: "0 0 auto", height: 80 }}
          >
            <div style={{ fontSize: 9, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>
              Dependency graph — {FILES.length} nodes
            </div>
            <svg width="100%" height="60" style={{ overflow: "visible" }}>
              {/* Edges */}
              {EDGES.slice(0, visibleEdges).map(([a, b], i) => {
                const ax = (a % 5) * 36 + 18;
                const ay = Math.floor(a / 5) * 26 + 12;
                const bx = (b % 5) * 36 + 18;
                const by = Math.floor(b / 5) * 26 + 12;
                return (
                  <motion.line
                    key={i}
                    x1={ax} y1={ay} x2={bx} y2={by}
                    stroke={riskColor(FILES[a].risk)}
                    strokeWidth={1}
                    strokeOpacity={0.5}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                  />
                );
              })}
              {/* Nodes */}
              {FILES.map((f, i) => {
                const x = (i % 5) * 36 + 18;
                const y = Math.floor(i / 5) * 26 + 12;
                return (
                  <motion.circle
                    key={i}
                    cx={x} cy={y} r={5}
                    fill={riskColor(f.risk)}
                    opacity={0.85}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: i * 0.05, duration: 0.2 }}
                  />
                );
              })}
            </svg>
          </motion.div>
        )}

        {/* Risk scores */}
        {(phase === "scoring" || phase === "report") && (
          <div style={{ flex: 1, overflowY: "hidden" }}>
            <div style={{ fontSize: 9, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6 }}>
              Blast-radius scores
            </div>
            {FILES.slice(0, visibleScores).map((f) => (
              <motion.div
                key={f.path}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
                style={{ marginBottom: 4 }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9, marginBottom: 2 }}>
                  <span style={{ color: "var(--muted)", maxWidth: "72%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {f.path.split("/").pop()}
                  </span>
                  <span style={{ color: riskColor(f.risk), fontWeight: 600 }}>{f.risk}</span>
                </div>
                <div style={{ height: 3, background: "var(--line)", borderRadius: 2, overflow: "hidden" }}>
                  <motion.div
                    style={{ height: "100%", background: riskColor(f.risk), borderRadius: 2 }}
                    initial={{ width: 0 }}
                    animate={{ width: `${f.risk}%` }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Final report badge */}
        <AnimatePresence>
          {phase === "report" && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              style={{
                background: "rgba(255,92,122,0.08)",
                border: "1px solid rgba(255,92,122,0.3)",
                borderRadius: 5,
                padding: "7px 10px",
                flexShrink: 0,
              }}
            >
              <div style={{ fontSize: 9, color: "var(--danger)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>
                ⚠ Report: 3 high-risk modules
              </div>
              <div style={{ fontSize: 9, color: "var(--muted)", lineHeight: 1.7 }}>
                src/index.ts (94) · graph.ts (91) · parser.ts (87)<br />
                Modifying these files touches 78% of the codebase.
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
