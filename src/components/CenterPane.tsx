"use client";

/**
 * CenterPane.tsx
 *
 * View routing for the center panel:
 *
 *   "projects" + activeProject set  → DemoViewer (slides in over terminal)
 *   "projects" + no activeProject   → Terminal
 *   "experience"                    → ExperienceView
 *   "about"                         → AboutView
 *   "contact"                       → ContactView
 *   "skills"                        → Terminal (skills are shown in left pane;
 *                                      terminal echoes `skills --level`)
 *
 * The terminal always stays mounted so history and state survive view switches.
 */

import dynamic from "next/dynamic";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useStore } from "@/store/useStore";
import { projects } from "@/content/projects";

// Client-only heavy components
const Terminal       = dynamic(() => import("./Terminal"),                     { ssr: false });
const DemoViewer     = dynamic(() => import("./demo/DemoViewer"),              { ssr: false });
const SkillsView     = dynamic(() => import("./views/SkillsView"),             { ssr: false });
const ExperienceView = dynamic(() => import("./views/ExperienceView"),         { ssr: false });
const AboutView      = dynamic(() => import("./views/AboutView"),              { ssr: false });
const ContactView    = dynamic(() => import("./views/ContactView"),            { ssr: false });

// Motion variants shared across all overlay views
function useVariants(shouldReduce: boolean | null) {
  if (shouldReduce) {
    return {
      initial:    { opacity: 0 },
      animate:    { opacity: 1 },
      exit:       { opacity: 0 },
      transition: { duration: 0 },
    };
  }
  return {
    initial:    { opacity: 0, y: 10 },
    animate:    { opacity: 1, y: 0 },
    exit:       { opacity: 0, y: -6 },
    transition: { duration: 0.18, ease: "easeOut" },
  };
}

export default function CenterPane() {
  const activeProject      = useStore((s) => s.activeProject);
  const currentView        = useStore((s) => s.currentView);
  const setSelectedProject = useStore((s) => s.setSelectedProject);
  const shouldReduce       = useReducedMotion();

  const project  = projects.find((p) => p.id === activeProject) ?? null;
  const variants = useVariants(shouldReduce);

  // Determine which overlay to show (null = terminal visible)
  const overlay: "demo" | "skills" | "experience" | "about" | "contact" | null = (() => {
    if (currentView === "skills")     return "skills";
    if (currentView === "experience") return "experience";
    if (currentView === "about")      return "about";
    if (currentView === "contact")    return "contact";
    if (project)                      return "demo";
    return null;
  })();

  return (
    <div
      style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", position: "relative", background: "var(--bg)", minWidth: 0, height: "100%" }}
      role="main"
      aria-label="Center workspace"
    >
      {/* ── Terminal — always mounted, hidden when overlay is active ────── */}
      <div
        className="absolute inset-0 flex flex-col"
        style={{
          visibility:    overlay ? "hidden" : "visible",
          pointerEvents: overlay ? "none"   : "auto",
        }}
        aria-hidden={!!overlay}
      >
        <Terminal />
      </div>

      {/* ── Overlay views ──────────────────────────────────────────────── */}
      <AnimatePresence mode="wait">
        {overlay === "demo" && project && (
          <motion.div key={`demo-${project.id}`} {...variants} className="absolute inset-0 z-10">
            <DemoViewer
              project={project}
              onClose={() => setSelectedProject(null)}
            />
          </motion.div>
        )}

        {overlay === "skills" && (
          <motion.div key="skills" {...variants} className="absolute inset-0 z-10"
            style={{ background: "var(--bg)" }}
          >
            <SkillsView />
          </motion.div>
        )}

        {overlay === "experience" && (
          <motion.div key="experience" {...variants} className="absolute inset-0 z-10"
            style={{ background: "var(--panel)" }}
          >
            <ExperienceView />
          </motion.div>
        )}

        {overlay === "about" && (
          <motion.div key="about" {...variants} className="absolute inset-0 z-10"
            style={{ background: "var(--panel)" }}
          >
            <AboutView />
          </motion.div>
        )}

        {overlay === "contact" && (
          <motion.div key="contact" {...variants} className="absolute inset-0 z-10"
            style={{ background: "var(--panel)" }}
          >
            <ContactView />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
