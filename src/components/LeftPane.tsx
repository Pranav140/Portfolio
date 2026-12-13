"use client";

/**
 * LeftPane.tsx
 *
 * Skills architecture map built with @xyflow/react.
 * - Five lane columns: Frontend | Backend | Data | DevOps | Concepts
 * - Custom SkillNode (level-scaled size, glow, dim)
 * - Animated dash edges when a project is active
 * - Hover tooltip (via NodeTooltip portal)
 * - Project selection lights up its nodes and dims the rest
 * - Reset button, keyboard-accessible nodes
 * - Dynamically imported to avoid SSR (xterm / React Flow both need a browser)
 */

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ReactFlow,
  Background,
  useNodesState,
  useEdgesState,
  useReactFlow,
  type NodeMouseHandler,
  ReactFlowProvider,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { useStore } from "@/store/useStore";
import { projectSkillMap, skills } from "@/content/skills";
import { projects } from "@/content/projects";

import SkillNode        from "./map/SkillNode";
import LaneHeader       from "./map/LaneHeader";
import NodeTooltip, { type TooltipState } from "./map/NodeTooltip";
import { buildLayout }  from "@/lib/map/layoutEngine";
import type { SkillNodeData } from "./map/SkillNode";

// ─── register custom node types (stable reference — defined outside component)
const NODE_TYPES = {
  skill:      SkillNode,
  laneHeader: LaneHeader,
};

// ─── build layout once at module level (pure, deterministic) ──────────────────
const INITIAL_LAYOUT = buildLayout();

// ─── accent per lane ─────────────────────────────────────────────────────────
const LANE_COLOR: Record<string, string> = {
  frontend: "#3ee6c4",
  backend:  "#ffb454",
  data:     "#ff5c7a",
  devops:   "#7d8b9a",
  concept:  "#d7e0ea",
};

// ─── inner component (needs ReactFlowProvider context) ───────────────────────

function LeftPaneInner() {
  const { fitView } = useReactFlow();

  const activeProject      = useStore((s) => s.activeProject);
  const setSelectedProject = useStore((s) => s.setSelectedProject);

  const [nodes, setNodes, onNodesChange] = useNodesState(INITIAL_LAYOUT.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(INITIAL_LAYOUT.edges);

  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── cursor-follow highlight (radial glow tracking the pointer) ───────────
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef(0);
  const pendingRef = useRef<{ x: number; y: number } | null>(null);

  // Batch pointer moves into a single rAF update — no re-render per mousemove
  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    const rect = mapContainerRef.current?.getBoundingClientRect();
    if (!rect) return;
    pendingRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0;
        if (pendingRef.current) setCursor(pendingRef.current);
      });
    }
  }, []);

  const handlePointerLeave = useCallback(() => {
    if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = 0; }
    setCursor(null);
  }, []);

  // ── derive active node ids for the current project ────────────────────────
  const activeIds = useMemo<Set<string>>(
    () =>
      activeProject
        ? new Set(projectSkillMap[activeProject] ?? [])
        : new Set<string>(),
    [activeProject]
  );

  // ── recolour nodes and edges whenever activeProject changes ───────────────
  useEffect(() => {
    setNodes((prev) =>
      prev.map((node) => {
        if (node.type !== "skill") return node;
        // The SkillNode reads activeProject from the store directly,
        // so we just need to trigger a re-render by updating a data key.
        return { ...node, data: { ...node.data, _ts: Date.now() } };
      })
    );

    setEdges((prev) =>
      prev.map((edge) => {
        const sourceActive = activeIds.has(edge.source);
        const targetActive = activeIds.has(edge.target);
        const lit = sourceActive && targetActive;

        const laneOfSource =
          skills.find((s) => s.id === edge.source)?.lane ?? "concept";
        const edgeColor = lit ? LANE_COLOR[laneOfSource] ?? "var(--accent)" : "var(--line)";

        return {
          ...edge,
          animated: lit,
          style: {
            stroke:          edgeColor,
            strokeWidth:     lit ? 2 : 1.5,
            strokeDasharray: lit ? "5 3" : "4 4",
            opacity:         activeProject && !lit ? 0.18 : 0.75,
            transition:      "all 0.3s ease",
          },
          markerEnd: {
            type:   "arrowclosed" as const,
            width:  10,
            height: 10,
            color:  edgeColor,
          },
        };
      })
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeProject, activeIds]);

  // ── fit view on first render ──────────────────────────────────────────────
  useEffect(() => {
    // Small delay lets the layout paint first
    const t = setTimeout(() => fitView({ padding: 0.1, duration: 400 }), 120);
    return () => clearTimeout(t);
  }, [fitView]);

  // ── tooltip on hover ──────────────────────────────────────────────────────
  const handleNodeMouseEnter: NodeMouseHandler = useCallback((event, node) => {
    if (node.type !== "skill") return;
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);

    hoverTimerRef.current = setTimeout(() => {
      const d = node.data as SkillNodeData;
      setTooltip({
        skillId: d.skillId,
        label:   d.label,
        lane:    d.lane,
        level:   d.level as number,
        usedIn:  d.usedIn as string[] | undefined,
        x:       event.clientX,
        y:       event.clientY,
      });
    }, 180);
  }, []);

  const handleNodeMouseLeave: NodeMouseHandler = useCallback(() => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    setTooltip(null);
  }, []);

  // ── node click → filter project list by skill ─────────────────────────────
  const handleNodeClick: NodeMouseHandler = useCallback(
    (_event, node) => {
      if (node.type !== "skill") return;
      setTooltip(null);
      // Clicking while a project is active → no-op (project selection wins)
      // Clicking while nothing is active → no-op for now
      // (future: filter project cards by this skill)
    },
    []
  );

  // ── reset ─────────────────────────────────────────────────────────────────
  const handleReset = useCallback(() => {
    setSelectedProject(null);
    fitView({ padding: 0.1, duration: 400 });
  }, [setSelectedProject, fitView]);

  // ── keyboard: space / enter on a node ────────────────────────────────────
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "Escape") {
        setSelectedProject(null);
      }
    },
    [setSelectedProject]
  );

  return (
    <div
      className="relative w-full h-full"
      role="region"
      aria-label="Skills architecture map"
      onKeyDown={handleKeyDown}
    >
      {/* ── header bar ──────────────────────────────────────────────────── */}
      <div
        style={{
          position: "absolute", top: 0, left: 0, right: 0, zIndex: 10,
          height: 36,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 14px",
          borderBottom: "1px solid var(--line)",
          background: "var(--panel)",
        }}
      >
        <span className="pane-label">
          {activeProject
            ? `${projects.find((p) => p.id === activeProject)?.name ?? activeProject}`
            : "Skills Map"}
        </span>

        {activeProject && (
          <button
            onClick={handleReset}
            aria-label="Reset map selection"
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 9,
              color: "var(--muted)",
              background: "transparent",
              border: "1px solid var(--line)",
              borderRadius: "var(--radius-sm)",
              padding: "2px 8px",
              cursor: "pointer",
              transition: "all 0.15s",
            }}
            className="hover:text-[var(--accent)] hover:border-[var(--accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          >
            reset
          </button>
        )}
      </div>

      {/* ── React Flow canvas ─────────────────────────────────────────── */}
      <div
        ref={mapContainerRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{ position: "absolute", inset: 0, top: 36 }}
        aria-hidden="true"   // the custom nodes handle their own a11y
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={NODE_TYPES}
          onNodeMouseEnter={handleNodeMouseEnter}
          onNodeMouseLeave={handleNodeMouseLeave}
          onNodeClick={handleNodeClick}
          fitView
          minZoom={0.4}
          maxZoom={2.5}
          proOptions={{ hideAttribution: true }}
          // Prevent accidental edge creation
          connectOnClick={false}
          nodesDraggable={false}
          nodesConnectable={false}
          // Keep selection colour consistent with design system
          selectionKeyCode="Shift"
          style={{ background: "var(--bg)" }}
        >
          <Background
            color="var(--line)"
            gap={24}
            size={1}
            style={{ opacity: 0.4 }}
          />
        </ReactFlow>

        {/* ── cursor-follow radial glow (non-interactive, GPU-composited) ── */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            zIndex: 5,
            background: cursor
              ? `radial-gradient(220px circle at ${cursor.x}px ${cursor.y}px, rgba(62, 230, 196, 0.06), transparent 70%)`
              : "none",
            transition: "opacity 0.3s ease",
            opacity: cursor ? 1 : 0,
          }}
        />
      </div>

      {/* ── project pill shortcuts ────────────────────────────────────── */}
      <ProjectPills activeProject={activeProject} setActiveProject={setSelectedProject} />

      {/* ── hover tooltip (portal, outside ReactFlow clip) ───────────── */}
      <NodeTooltip tooltip={tooltip} />

      {/* ── tooltip fade-in keyframe (injected once) ─────────────────── */}
      <style>{`
        @keyframes tooltip-in {
          from { opacity: 0; transform: translateY(-4px); }
          to   { opacity: 1; transform: translateY(0);    }
        }
      `}</style>
    </div>
  );
}

// ─── project pill shortcuts ───────────────────────────────────────────────────

function ProjectPills({
  activeProject,
  setActiveProject,
}: {
  activeProject: string | null;
  setActiveProject: (id: string | null) => void;
}) {
  return (
    <div
      className="
        absolute bottom-3 left-0 right-0
        flex justify-center gap-2 z-10
        pointer-events-none
      "
    >
      {projects.map((p) => {
        const isActive = activeProject === p.id;
        return (
          <button
            key={p.id}
            onClick={() => setActiveProject(isActive ? null : p.id)}
            aria-pressed={isActive}
            aria-label={`${isActive ? "Deselect" : "Select"} ${p.name} to highlight its skills`}
            className={`
              pointer-events-auto
              text-[10px] px-2.5 py-1 rounded
              border transition-all duration-200
              focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]
              ${isActive
                ? "border-[var(--accent)] text-[var(--accent)] bg-[var(--accent)]/10"
                : "border-[var(--line)] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]"}
            `}
            style={{ fontFamily: "var(--font-jetbrains)" }}
          >
            {p.name}
          </button>
        );
      })}
    </div>
  );
}

// ─── exported wrapper (ReactFlowProvider required) ────────────────────────────

export default function LeftPane() {
  return (
    <div
      style={{
        width: "clamp(260px, 28vw, 380px)",
        flexShrink: 0,
        height: "100%",
        background: "var(--panel)",
        borderRight: "1px solid var(--line)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <ReactFlowProvider>
        <LeftPaneInner />
      </ReactFlowProvider>
    </div>
  );
}
