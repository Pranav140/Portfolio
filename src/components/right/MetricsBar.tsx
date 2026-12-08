"use client";

/**
 * MetricsBar.tsx — live backend metrics strip (uptime, req count, deploy time).
 */

import type { LiveMetrics } from "./types";

interface MetricsBarProps {
  metrics:   LiveMetrics | null;
  mockMode:  boolean;
  connected: boolean;
}

function fmt(seconds: number): string {
  if (seconds < 60)   return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${h}h ${m}m`;
}

function fmtTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch { return "—"; }
}

export default function MetricsBar({ metrics, mockMode, connected }: MetricsBarProps) {
  const statStyle: React.CSSProperties = {
    fontFamily: "var(--font-jetbrains), monospace",
    fontSize:   10,
    color:      "var(--muted)",
    display:    "flex",
    flexDirection: "column",
    gap: 1,
  };
  const valStyle: React.CSSProperties = {
    color:      "var(--text)",
    fontWeight: 500,
  };

  return (
    <div
      className="border-b border-[var(--line)] px-3 py-2 flex items-center gap-4"
      style={{ background: "var(--bg)", flexShrink: 0 }}
      aria-label="Live backend metrics"
    >
      {/* connection dot + label */}
      <div className="flex items-center gap-1.5" style={{ marginRight: "auto" }}>
        <span
          style={{
            width:        6,
            height:       6,
            borderRadius: "50%",
            background:   connected ? "var(--accent)" : "var(--danger)",
            display:      "inline-block",
            boxShadow:    connected ? "0 0 5px var(--accent)" : "none",
            flexShrink:   0,
          }}
          aria-hidden="true"
        />
        <span style={{ fontFamily: "var(--font-jetbrains)", fontSize: 10, color: "var(--muted)" }}>
          {connected ? (mockMode ? "SIMULATED" : "LIVE") : "OFFLINE"}
        </span>
      </div>

      {metrics ? (
        <>
          <div style={statStyle}>
            <span>uptime</span>
            <span style={valStyle}>{fmt(metrics.uptime)}</span>
          </div>
          <div style={statStyle}>
            <span>requests</span>
            <span style={valStyle}>{metrics.requests.toLocaleString()}</span>
          </div>
          <div style={statStyle}>
            <span>mem</span>
            <span style={valStyle}>{metrics.memMb}MB</span>
          </div>
          <div style={statStyle}>
            <span>deployed</span>
            <span style={valStyle}>{fmtTime(metrics.deployedAt)}</span>
          </div>
        </>
      ) : (
        <span style={{ fontFamily: "var(--font-jetbrains)", fontSize: 10, color: "var(--line)" }}>
          waiting…
        </span>
      )}
    </div>
  );
}
