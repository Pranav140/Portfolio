"use client";

/**
 * Sparkline.tsx — tiny SVG latency sparkline.
 * Shows the last N latency values as a polyline.
 */

import { useMemo } from "react";

interface SparklineProps {
  values:  number[];   // raw latency ms values, newest last
  width?:  number;
  height?: number;
  color?:  string;
  maxLen?: number;     // how many data points to keep
}

export default function Sparkline({
  values,
  width  = 80,
  height = 24,
  color  = "var(--accent)",
  maxLen = 30,
}: SparklineProps) {
  const pts = values.slice(-maxLen);

  const points = useMemo(() => {
    if (pts.length < 2) return "";
    const min = Math.min(...pts);
    const max = Math.max(...pts);
    const range = max - min || 1;
    const pad = 2;

    return pts
      .map((v, i) => {
        const x = pad + (i / (pts.length - 1)) * (width - pad * 2);
        const y = pad + (1 - (v - min) / range) * (height - pad * 2);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  }, [pts, width, height]);

  if (pts.length < 2) {
    return (
      <svg width={width} height={height} aria-hidden="true">
        <line
          x1="2" y1={height / 2} x2={width - 2} y2={height / 2}
          stroke="var(--line)" strokeWidth="1"
        />
      </svg>
    );
  }

  const last    = pts[pts.length - 1];
  const lastX   = width - 2;
  const min     = Math.min(...pts);
  const max     = Math.max(...pts);
  const range   = max - min || 1;
  const lastY   = 2 + (1 - (last - min) / range) * (height - 4);

  return (
    <svg
      width={width}
      height={height}
      aria-label={`Latency sparkline. Latest: ${last}ms`}
      role="img"
    >
      {/* fill area */}
      <defs>
        <linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0"    />
        </linearGradient>
      </defs>
      <polyline
        points={`2,${height} ${points} ${width - 2},${height}`}
        fill="url(#spark-fill)"
        stroke="none"
      />
      {/* line */}
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {/* current value dot */}
      <circle cx={lastX} cy={lastY} r="2.5" fill={color} />
    </svg>
  );
}
