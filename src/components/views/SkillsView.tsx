"use client";

/**
 * SkillsView.tsx — full-screen architecture map shown when user clicks "Skills".
 * Reuses the same React Flow layout from LeftPane but fills the entire center area.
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

import SkillNode        from "@/components/map/SkillNode";
import LaneHeader       from "@/components/map/LaneHeader";
import NodeTooltip, { type TooltipState } from "@/components/map/NodeTooltip";
import { buildLayout }  from "@/lib/map/layoutEngine";
import type { SkillNodeData } from "@/components/map/SkillNode";

const NODE_TYPES   = { skill: SkillNode, laneHeader: LaneHeader };
const INITIAL_LAYOUT = buildLayout();

const LANE_COLOR: Record<string, string> = {
  frontend: "#2dd4a8",
  backend:  "#f59e0b",
  data:     "#f43f5e",
  devops:   "#6b7f96",
  concept:  "#c5d0dc",
};

function SkillsMapInner() {
  const { fitView } = useReactFlow();
  const activeProject      = useStore((s) => s.activeProject);
  const setSelectedProject = useStore((s) => s.setSelectedProject);

  const [nodes, setNodes, onNodesChange] = useNodesState(INITIAL_LAYOUT.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(INITIAL_LAYOUT.edges);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Cursor-follow glow
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef(0);
  const pendingRef = useRef<{ x: number; y: number } | null>(null);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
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

  const activeIds = useMemo<Set<string>>(
    () => activeProject ? new Set(projectSkillMap[activeProject] ?? []) : new Set<string>(),
    [activeProject]
  );

  useEffect(() => {
    setNodes((prev) =>
      prev.map((node) => node.type !== "skill" ? node : { ...node, data: { ...node.data, _ts: Date.now() } })
    );
    setEdges((prev) =>
      prev.map((edge) => {
        const lit = activeIds.has(edge.source) && activeIds.has(edge.target);
        const laneColor = LANE_COLOR[skills.find((s) => s.id === edge.source)?.lane ?? "concept"] ?? "var(--accent)";
        return {
          ...edge,
          animated: lit,
          style: {
            stroke: lit ? laneColor : "var(--line)",
            strokeWidth: lit ? 2 : 1.5,
            strokeDasharray: "5 3",
            opacity: activeProject && !lit ? 0.15 : 0.7,
            transition: "all 0.3s ease",
          },
          markerEnd: { type: "arrowclosed" as const, width: 10, height: 10, color: lit ? laneColor : "var(--line)" },
        };
      })
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeProject, activeIds]);

  useEffect(() => {
    const t = setTimeout(() => fitView({ padding: 0.06, duration: 500, minZoom: 0.4 }), 100);
    return () => clearTimeout(t);
  }, [fitView]);

  const handleNodeMouseEnter: NodeMouseHandler = useCallback((event, node) => {
    if (node.type !== "skill") return;
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => {
      const d = node.data as SkillNodeData;
      setTooltip({ skillId: d.skillId, label: d.label, lane: d.lane, level: d.level as number, usedIn: d.usedIn as string[] | undefined, x: event.clientX, y: event.clientY });
    }, 180);
  }, []);

  const handleNodeMouseLeave: NodeMouseHandler = useCallback(() => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    setTooltip(null);
  }, []);

  const handleReset = useCallback(() => {
    setSelectedProject(null);
    fitView({ padding: 0.08, duration: 400 });
  }, [setSelectedProject, fitView]);

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {/* Top bar */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, zIndex: 10,
        height: 44,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 20px",
        borderBottom: "1px solid var(--line)",
        background: "rgba(10,13,18,0.85)",
        backdropFilter: "blur(12px)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--muted)", letterSpacing: "0.14em", textTransform: "uppercase" }}>
            Architecture Map
          </span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--line)", letterSpacing: "0.06em" }}>
            {skills.length} nodes · hover to inspect · click project pill to highlight
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {/* Project pills */}
          {projects.map((p) => {
            const isActive = activeProject === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setSelectedProject(isActive ? null : p.id)}
                aria-pressed={isActive}
                style={{
                  fontFamily: "var(--font-mono)", fontSize: 10,
                  padding: "4px 12px", borderRadius: 5, cursor: "pointer",
                  border: `1px solid ${isActive ? "var(--accent)" : "var(--line)"}`,
                  color:  isActive ? "var(--accent)" : "var(--muted)",
                  background: isActive ? "rgba(45,212,168,0.08)" : "transparent",
                  transition: "all 0.15s",
                }}
                className="hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
              >
                {p.name}
              </button>
            );
          })}

          {activeProject && (
            <button
              onClick={handleReset}
              style={{
                fontFamily: "var(--font-mono)", fontSize: 9,
                padding: "4px 10px", borderRadius: 4, cursor: "pointer",
                border: "1px solid var(--line)", color: "var(--muted)",
                background: "transparent", transition: "all 0.15s",
              }}
              className="hover:text-[var(--text)] hover:border-[var(--muted)]"
            >
              reset
            </button>
          )}
        </div>
      </div>

      {/* React Flow canvas */}
      <div
        ref={containerRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{ position: "absolute", inset: 0, top: 44 }}
        aria-hidden="true"
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={NODE_TYPES}
          onNodeMouseEnter={handleNodeMouseEnter}
          onNodeMouseLeave={handleNodeMouseLeave}
          fitView
          fitViewOptions={{ padding: 0.06, minZoom: 0.4, maxZoom: 1.2 }}
          minZoom={0.2}
          maxZoom={3}
          proOptions={{ hideAttribution: true }}
          connectOnClick={false}
          nodesDraggable={false}
          nodesConnectable={false}
          style={{ background: "var(--bg)" }}
        >
          <Background color="var(--line)" gap={28} size={1} style={{ opacity: 0.3 }} />
        </ReactFlow>

        {/* Cursor glow */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute", inset: 0, pointerEvents: "none", zIndex: 5,
            background: cursor
              ? `radial-gradient(300px circle at ${cursor.x}px ${cursor.y}px, rgba(45,212,168,0.05), transparent 70%)`
              : "none",
            opacity: cursor ? 1 : 0,
            transition: "opacity 0.3s",
          }}
        />
      </div>

      <NodeTooltip tooltip={tooltip} />

      <style>{`
        @keyframes tooltip-in {
          from { opacity: 0; transform: translateY(-3px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

export default function SkillsView() {
  return (
    <ReactFlowProvider>
      <SkillsMapInner />
    </ReactFlowProvider>
  );
}
