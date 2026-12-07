"use client";

import { memo } from "react";
import { NodeProps, Handle, Position } from "@xyflow/react";
import { KIND_COLOR } from "@/content/architectures";

export interface ArchNodeData {
  label: string;
  sub?:  string;
  kind:  string;
  [key: string]: unknown;
}

function ArchNode({ data }: NodeProps) {
  const d       = data as ArchNodeData;
  const color   = KIND_COLOR[d.kind] ?? "#d7e0ea";

  return (
    <>
      <Handle type="target" position={Position.Top}    style={{ opacity: 0, top: 0 }} />
      <Handle type="source" position={Position.Bottom} style={{ opacity: 0, bottom: 0 }} />

      <div
        style={{
          minWidth:     120,
          border:       `1px solid ${color}55`,
          borderLeft:   `3px solid ${color}`,
          borderRadius: 5,
          background:   "var(--panel)",
          padding:      "8px 12px",
          fontFamily:   "var(--font-jetbrains), monospace",
          userSelect:   "none",
          pointerEvents:"none",
        }}
      >
        <div style={{ fontSize: 11, fontWeight: 600, color, lineHeight: 1.3 }}>
          {d.label}
        </div>
        {d.sub && (
          <div style={{ fontSize: 9, color: "var(--muted)", marginTop: 3, lineHeight: 1.4 }}>
            {d.sub}
          </div>
        )}
      </div>
    </>
  );
}

export default memo(ArchNode);
