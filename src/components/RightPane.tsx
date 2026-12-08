"use client";

/**
 * RightPane.tsx
 *
 * Live telemetry log panel.
 * - WebSocket connection with auto-reconnect + local fallback
 * - Color-coded event rows, latency sparkline, live metrics bar
 * - Auto-scroll paused on hover
 * - Event type filter + text search
 * - Pulses matching skill nodes in the architecture map
 */

import {
  useCallback,
  useEffect,
  useReducer,
  useRef,
  useState,
} from "react";
import { useStore }   from "@/store/useStore";
import { useWebSocket } from "@/lib/useWebSocket";
import MetricsBar     from "./right/MetricsBar";
import FilterBar      from "./right/FilterBar";
import EventRow       from "./right/EventRow";
import Sparkline      from "./right/Sparkline";
import type { TelemetryEvent, LiveMetrics, EventType } from "./right/types";
import { EVENT_CONFIG } from "./right/types";

const MAX_EVENTS = 150;
const ALL_TYPES  = new Set(Object.keys(EVENT_CONFIG)) as Set<EventType>;

// ── reducer keeps events array stable (no spread on every push) ──────────────
type Action =
  | { type: "add";   event: TelemetryEvent }
  | { type: "clear" };

function eventsReducer(state: TelemetryEvent[], action: Action): TelemetryEvent[] {
  switch (action.type) {
    case "add":
      return [...state.slice(-(MAX_EVENTS - 1)), action.event];
    case "clear":
      return [];
    default:
      return state;
  }
}

export default function RightPane() {
  const wsConnected    = useStore((s) => s.wsConnected);
  const isMockMode     = useStore((s) => s.isMockMode);
  const activeProject  = useStore((s) => s.activeProject);

  const [events,   dispatchEvents] = useReducer(eventsReducer, []);
  const [metrics,  setMetrics]     = useState<LiveMetrics | null>(null);
  const [latencies, setLatencies]  = useState<number[]>([]);
  const [paused,   setPaused]      = useState(false);
  const [filters,  setFilters]     = useState<Set<EventType>>(ALL_TYPES);
  const [search,   setSearch]      = useState("");

  const scrollRef  = useRef<HTMLDivElement>(null);
  const bottomRef  = useRef<HTMLDivElement>(null);
  const pausedRef  = useRef(false);   // stable ref for auto-scroll check

  pausedRef.current = paused;

  // ── receive events from WS hook ───────────────────────────────────────────
  const handleEvent = useCallback((e: TelemetryEvent) => {
    dispatchEvents({ type: "add", event: e });
    if (e.latency > 0) {
      setLatencies((prev) => [...prev.slice(-29), e.latency]);
    }
  }, []);

  const handleMetrics = useCallback((m: LiveMetrics) => {
    setMetrics(m);
  }, []);

  useWebSocket({ onEvent: handleEvent, onMetrics: handleMetrics });

  // ── auto-scroll ───────────────────────────────────────────────────────────
  useEffect(() => {
    if (!pausedRef.current) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [events]);

  // ── filter + search ───────────────────────────────────────────────────────
  const toggleFilter = useCallback((t: EventType) => {
    setFilters((prev) => {
      const next = new Set(prev);
      if (next.has(t)) {
        if (next.size > 1) next.delete(t); // always keep at least one
      } else {
        next.add(t);
      }
      return next;
    });
  }, []);

  const visible = events.filter((e) => {
    if (!filters.has(e.type as EventType)) return false;
    if (search && !e.label.toLowerCase().includes(search.toLowerCase()) &&
        !e.service.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  // ── derive set of active-project services for highlight ──────────────────
  // (we highlight event rows whose service belongs to current project scenario)
  const projectServices = new Set<string>();
  if (activeProject) {
    // pull service names from scenario events at module level isn't safe (SSR),
    // so we derive from recent events
    events.forEach((e) => { if (e.projectId === activeProject) projectServices.add(e.service); });
  }

  // ── avg latency for display ───────────────────────────────────────────────
  const avgLatency = latencies.length
    ? Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length)
    : 0;

  return (
    <div
      style={{
        width:      "clamp(220px, 22vw, 320px)",
        flexShrink: 0,
        display:    "flex",
        flexDirection: "column",
        background: "var(--panel)",
        borderLeft: "1px solid var(--line)",
        height:     "100%",
        overflow:   "hidden",
      }}
      role="region"
      aria-label="Backend telemetry log"
    >
      {/* ── header ───────────────────────────────────────────────────────── */}
      <div
        className="flex items-center justify-between px-3 py-2 border-b border-[var(--line)]"
        style={{ flexShrink: 0 }}
      >
        <span
          style={{
            fontFamily:    "var(--font-jetbrains), monospace",
            fontSize:      10,
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            color:         "var(--muted)",
          }}
        >
          Telemetry
          {isMockMode && (
            <span
              style={{
                marginLeft:   6,
                fontSize:     9,
                padding:      "1px 5px",
                borderRadius: 3,
                border:       "1px solid var(--line)",
                color:        "var(--muted)",
              }}
            >
              simulated
            </span>
          )}
        </span>

        {/* sparkline + avg */}
        <div className="flex items-center gap-2">
          {latencies.length > 1 && (
            <div className="flex items-center gap-1">
              <Sparkline values={latencies} width={56} height={18} />
              <span style={{ fontSize: 9, color: "var(--muted)", fontFamily: "var(--font-jetbrains)" }}>
                {avgLatency}ms
              </span>
            </div>
          )}

          {/* clear button */}
          <button
            onClick={() => { dispatchEvents({ type: "clear" }); setLatencies([]); }}
            aria-label="Clear event log"
            style={{
              fontFamily:   "var(--font-jetbrains), monospace",
              fontSize:     9,
              color:        "var(--muted)",
              background:   "transparent",
              border:       "1px solid var(--line)",
              borderRadius: 3,
              padding:      "1px 6px",
              cursor:       "pointer",
            }}
            className="hover:text-[var(--text)] hover:border-[var(--accent)] transition-colors"
          >
            clear
          </button>
        </div>
      </div>

      {/* ── live metrics ─────────────────────────────────────────────────── */}
      <MetricsBar
        metrics={metrics}
        mockMode={isMockMode}
        connected={wsConnected}
      />

      {/* ── filter bar ───────────────────────────────────────────────────── */}
      <FilterBar
        active={filters}
        onToggle={toggleFilter}
        search={search}
        onSearch={setSearch}
      />

      {/* ── event log ────────────────────────────────────────────────────── */}
      <div
        ref={scrollRef}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        style={{
          flex:       1,
          overflowY:  "auto",
          padding:    "4px 0",
          position:   "relative",
        }}
        role="log"
        aria-live="polite"
        aria-label="Telemetry event stream"
        aria-atomic="false"
      >
        {visible.length === 0 && (
          <div
            style={{
              textAlign:  "center",
              color:      "var(--line)",
              fontSize:   11,
              fontFamily: "var(--font-jetbrains), monospace",
              marginTop:  32,
            }}
          >
            {wsConnected ? "waiting for events…" : "connecting…"}
          </div>
        )}

        {visible.map((e) => (
          <EventRow
            key={e.id}
            event={e}
            highlight={projectServices.has(e.service)}
          />
        ))}

        <div ref={bottomRef} />
      </div>

      {/* ── pause indicator ──────────────────────────────────────────────── */}
      {paused && (
        <div
          style={{
            position:   "absolute",
            bottom:     8,
            left:       "50%",
            transform:  "translateX(-50%)",
            fontFamily: "var(--font-jetbrains), monospace",
            fontSize:   9,
            color:      "var(--muted)",
            background: "var(--panel)",
            border:     "1px solid var(--line)",
            borderRadius: 4,
            padding:    "2px 8px",
            pointerEvents: "none",
            zIndex:     20,
          }}
          aria-live="polite"
        >
          scroll paused
        </div>
      )}
    </div>
  );
}
