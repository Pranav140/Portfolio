"use client";

import { memo } from "react";
import { NodeProps } from "@xyflow/react";

export interface LaneHeaderData {
  label: string;
  color: string;
  [key: string]: unknown;
}

function LaneHeader({ data }: NodeProps) {
  const d = data as LaneHeaderData;
  return (
    <div
      style={{
        width:        100,
        fontSize:     10,
        fontFamily:   "var(--font-jetbrains), monospace",
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        color:         d.color,
        textAlign:     "center",
        userSelect:    "none",
        pointerEvents: "none",
        paddingBottom: 4,
        borderBottom:  `1px solid ${d.color}30`,  // 18% opacity
      }}
    >
      {d.label}
    </div>
  );
}

export default memo(LaneHeader);
