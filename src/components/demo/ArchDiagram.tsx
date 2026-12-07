"use client";

/**
 * ArchDiagram.tsx — read-only React Flow diagram for the
 * "How it's built" toggle in the demo viewer.
 */

import { useMemo } from "react";
import {
  ReactFlow,
  Background,
  ReactFlowProvider,
  useReactFlow,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { architectures, KIND_COLOR } from "@/content/architectures";
import ArchNode from "./ArchNode";

const NODE_TYPES = { arch: ArchNode };

// Edge style factory — applied to all edges in the diagram
function styledEdges(edges: typeof architectures[string]["edges"]) {
  return edges.map((e) => ({
    ...e,
    style: {
      stroke:      "var(--muted)",
      strokeWidth: 1.5,
      opacity:     0.7,
    },
    labelStyle: {
      fill:       "var(--muted)",
      fontSize:   9,
      fontFamily: "var(--font-jetbrains), monospace",
    },
    labelBgStyle: {
      fill:        "var(--bg)",
      fillOpacity: 0.9,
    },
    markerEnd: {
      type:   "arrowclosed" as const,
      width:  10,
      height: 10,
      color:  "var(--muted)",
    },
  }));
}

// ── Legend ────────────────────────────────────────────────────────────────────
const LEGEND = [
  { kind: "client",   label: "Client"    },
  { kind: "server",   label: "Server"    },
  { kind: "db",       label: "Database"  },
  { kind: "external", label: "External"  },
  { kind: "ai",       label: "AI"        },
  { kind: "infra",    label: "Infra"     },
] as const;

function DiagramInner({ projectId }: { projectId: string }) {
  const arch = architectures[projectId];
  const { fitView } = useReactFlow();

  const edges = useMemo(() => styledEdges(arch?.edges ?? []), [arch]);

  if (!arch) {
    return (
      <div className="flex items-center justify-center h-full text-[var(--muted)] text-xs">
        No architecture diagram available
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      <ReactFlow
        nodes={arch.nodes}
        edges={edges}
        nodeTypes={NODE_TYPES}
        fitView
        onInit={() => setTimeout(() => fitView({ padding: 0.15 }), 50)}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        panOnDrag={true}
        zoomOnScroll={true}
        minZoom={0.5}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
        style={{ background: "var(--bg)" }}
      >
        <Background color="var(--line)" gap={20} size={1} style={{ opacity: 0.35 }} />
      </ReactFlow>

      {/* Legend */}
      <div
        className="absolute bottom-2 left-2 flex flex-wrap gap-x-3 gap-y-1 pointer-events-none"
        aria-label="Architecture diagram legend"
      >
        {LEGEND.map(({ kind, label }) => (
          <div key={kind} className="flex items-center gap-1">
            <span
              style={{
                display:      "inline-block",
                width:        8,
                height:       8,
                borderRadius: 2,
                background:   KIND_COLOR[kind],
                flexShrink:   0,
              }}
            />
            <span style={{ fontSize: 9, color: "var(--muted)", fontFamily: "var(--font-jetbrains)" }}>
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ArchDiagram({ projectId }: { projectId: string }) {
  return (
    <ReactFlowProvider>
      <DiagramInner projectId={projectId} />
    </ReactFlowProvider>
  );
}
