"use client";

/**
 * EventRow.tsx — a single telemetry event row in the log panel.
 */

import { memo } from "react";
import type { TelemetryEvent } from "./types";
import { EVENT_CONFIG, STATUS_COLOR } from "./types";

interface EventRowProps {
  event:     TelemetryEvent;
  highlight: boolean;   // true when event's service is currently active project
}

function EventRow({ event, highlight }: EventRowProps) {
  const cfg         = EVENT_CONFIG[event.type] ?? EVENT_CONFIG.infra;
  const statusColor = event.status > 0
    ? (STATUS_COLOR[event.status] ?? "var(--muted)")
    : "var(--muted)";

  const time = new Date(event.ts).toLocaleTimeString([], {
    hour:   "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return (
    <div
      role="row"
      style={{
        display:       "flex",
        alignItems:    "flex-start",
        gap:           6,
        padding:       "5px 8px",
        borderRadius:  4,
        borderLeft:    highlight ? `2px solid ${cfg.color}` : "2px solid transparent",
        background:    highlight ? `${cfg.color}0a` : "transparent",
        transition:    "background 0.2s ease, border-color 0.2s ease",
        fontFamily:    "var(--font-jetbrains), monospace",
      }}
    >
      {/* type icon */}
      <span
        style={{
          fontSize:  11,
          color:     cfg.color,
          flexShrink: 0,
          marginTop: 1,
          width:     12,
          textAlign: "center",
        }}
        aria-hidden="true"
      >
        {cfg.icon}
      </span>

      {/* body */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {/* label */}
        <div
          style={{
            fontSize:     11,
            color:        "var(--text)",
            whiteSpace:   "nowrap",
            overflow:     "hidden",
            textOverflow: "ellipsis",
          }}
          title={event.label}
        >
          {event.label}
        </div>

        {/* meta row */}
        <div
          style={{
            display:    "flex",
            alignItems: "center",
            gap:        6,
            marginTop:  2,
          }}
        >
          {/* status */}
          {event.status > 0 && (
            <span style={{ fontSize: 9, color: statusColor, fontWeight: 600 }}>
              {event.status}
            </span>
          )}

          {/* latency */}
          {event.latency > 0 && (
            <span
              style={{
                fontSize: 9,
                color:    event.latency > 300 ? "var(--warn)" : "var(--muted)",
              }}
            >
              {event.latency}ms
            </span>
          )}

          {/* service badge */}
          <span
            style={{
              fontSize:     9,
              color:        cfg.color,
              background:   `${cfg.color}15`,
              padding:      "0 4px",
              borderRadius: 3,
              lineHeight:   1.6,
            }}
          >
            {event.service}
          </span>

          {/* timestamp — pushed right */}
          <span
            style={{
              fontSize:  9,
              color:     "var(--line)",
              marginLeft: "auto",
              flexShrink: 0,
            }}
          >
            {time}
          </span>
        </div>
      </div>
    </div>
  );
}

export default memo(EventRow);
