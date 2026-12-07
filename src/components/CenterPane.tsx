"use client";

/**
 * CenterPane.tsx
 *
 * When no project is active → shows the xterm.js terminal.
 * When a project is selected (via terminal `open <id>` or map pills) →
 *   slides the DemoViewer in. The terminal stays mounted but hidden so
 *   history and state persist.
 */

import dynamic from "next/dynamic";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useStore } from "@/store/useStore";
import { projects } from "@/content/projects";

// Client-only heavy components
const Terminal    = dynamic(() => import("./Terminal"),          { ssr: false });
const DemoViewer  = dynamic(() => import("./demo/DemoViewer"),  { ssr: false });

export default function CenterPane() {
  const activeProject      = useStore((s) => s.activeProject);
  const setSelectedProject = useStore((s) => s.setSelectedProject);
  const shouldReduce       = useReducedMotion();

  const project = projects.find((p) => p.id === activeProject) ?? null;

  const transition = shouldReduce
    ? { duration: 0 }
    : { duration: 0.2, ease: "easeOut" };

  return (
    <div
      className="flex-1 flex flex-col overflow-hidden relative"
      style={{ background: "var(--bg)", minWidth: 0 }}
      role="main"
      aria-label="Center workspace"
    >
      {/* ── Terminal — always mounted, hidden when demo is visible ─────── */}
      <div
        className="absolute inset-0 flex flex-col"
        style={{
          visibility: project ? "hidden" : "visible",
          pointerEvents: project ? "none" : "auto",
        }}
        aria-hidden={!!project}
      >
        <Terminal />
      </div>

      {/* ── DemoViewer — slides in over the terminal ───────────────────── */}
      <AnimatePresence>
        {project && (
          <motion.div
            key={project.id}
            initial={{ opacity: 0, x: shouldReduce ? 0 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{    opacity: 0, x: shouldReduce ? 0 : 20 }}
            transition={transition}
            className="absolute inset-0 z-10"
          >
            <DemoViewer
              project={project}
              onClose={() => setSelectedProject(null)}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
