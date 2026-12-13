"use client";

import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useStore }     from "@/store/useStore";
import { useWebSocket } from "@/lib/useWebSocket";
import Sparkline        from "./right/Sparkline";
import type { TelemetryEvent, LiveMetrics, EventType } from "./right/types";
import { EVENT_CONFIG, STATUS_COLOR } from "./right/types";

const MAX_EVENTS  = 150;
const FILTER_TYPES: EventType[] = ["http", "db", "cache", "ai", "infra", "error"];
const ALL_TYPES   = new Set<EventType>(FILTER_TYPES);

type Action = { type: "add"; event: TelemetryEvent } | { type: "clear" };
function reducer(s: TelemetryEvent[], a: Action): TelemetryEvent[] {
  if (a.type === "add")   return [...s.slice(-(MAX_EVENTS - 1)), a.event];
  if (a.type === "clear") return [];
  return s;
}

function fmt(seconds: number) {
  if (seconds < 60)   return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  const h = Math.floor(seconds / 3600), m = Math.floor((seconds % 3600) / 60);
  return `${h}h ${m}m`;
}
function fmtTime(iso: string) {
  try { return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); }
  catch { return "—"; }
}

export default function RightPane() {
  const wsConnected   = useStore((s) => s.wsConnected);
  const isMockMode    = useStore((s) => s.isMockMode);
  const activeProject = useStore((s) => s.activeProject);

  const [events,    dispatch]      = useReducer(reducer, []);
  const [metrics,   setMetrics]    = useState<LiveMetrics | null>(null);
  const [latencies, setLatencies]  = useState<number[]>([]);
  const [paused,    setPaused]     = useState(false);
  const [filters,   setFilters]    = useState<Set<EventType>>(ALL_TYPES);
  const [search,    setSearch]     = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  pausedRef.current = paused;

  const handleEvent = useCallback((e: TelemetryEvent) => {
    dispatch({ type: "add", event: e });
    if (e.latency > 0) setLatencies((p) => [...p.slice(-29), e.latency]);
  }, []);
  useWebSocket({ onEvent: handleEvent, onMetrics: setMetrics });

  useEffect(() => {
    if (!pausedRef.current) bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [events]);

  const toggleFilter = useCallback((t: EventType) => {
    setFilters((p) => {
      const n = new Set(p);
      if (n.has(t)) { if (n.size > 1) n.delete(t); } else n.add(t);
      return n;
    });
  }, []);

  const projectServices = new Set<string>();
  events.forEach((e) => { if (e.projectId === activeProject) projectServices.add(e.service); });

  const visible = events.filter((e) => {
    if (!filters.has(e.type as EventType)) return false;
    if (search && !e.label.toLowerCase().includes(search.toLowerCase()) &&
        !e.service.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const avgLat = latencies.length
    ? Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length) : 0;

  return (
    <div
      style={{
        width: "clamp(240px, 24vw, 340px)",
        flexShrink: 0,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: "var(--panel)",
        overflow: "hidden",
      }}
      role="region"
      aria-label="Telemetry panel"
    >
      {/* ── Header ───────────────────────────────────────────────────────── */}
      <div style={{
        height: 36,
        display: "flex",
        alignItems: "center",
        padding: "0 14px",
        borderBottom: "1px solid var(--line)",
        flexShrink: 0,
        gap: 10,
      }}>
        <span className="pane-label">Telemetry</span>
        {isMockMode && (
          <span style={{
            fontSize: 8,
            fontFamily: "var(--font-mono)",
            color: "var(--muted)",
            background: "var(--line)",
            padding: "1px 6px",
            borderRadius: 3,
            letterSpacing: "0.08em",
          }}>
            SIMULATED
          </span>
        )}
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8 }}>
          {latencies.length > 1 && (
            <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <Sparkline values={latencies} width={48} height={16} />
              <span style={{ fontSize: 9, color: "var(--muted)", fontFamily: "var(--font-mono)" }}>
                {avgLat}ms
              </span>
            </div>
          )}
          <button
            onClick={() => { dispatch({ type: "clear" }); setLatencies([]); }}
            aria-label="Clear log"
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
            className="hover:text-[var(--text)] hover:border-[var(--muted)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          >
            clear
          </button>
        </div>
      </div>

      {/* ── Metrics strip ────────────────────────────────────────────────── */}
      <div style={{
        height: 40,
        display: "flex",
        alignItems: "center",
        padding: "0 14px",
        borderBottom: "1px solid var(--line)",
        gap: 16,
        flexShrink: 0,
        background: "var(--bg)",
      }}>
        {/* connection dot */}
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{
            width: 5, height: 5, borderRadius: "50%",
            background: wsConnected ? "var(--accent)" : "var(--danger)",
            boxShadow: wsConnected ? "0 0 5px var(--accent)" : "none",
            display: "inline-block",
            flexShrink: 0,
          }} />
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--muted)" }}>
            {wsConnected ? (isMockMode ? "SIMULATED" : "LIVE") : "OFFLINE"}
          </span>
        </div>

        {metrics ? (
          <div style={{ display: "flex", gap: 14, marginLeft: "auto" }}>
            {[
              { k: "uptime",   v: fmt(metrics.uptime)             },
              { k: "req",      v: String(metrics.requests)         },
              { k: "deployed", v: fmtTime(metrics.deployedAt)      },
            ].map(({ k, v }) => (
              <div key={k} style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 1 }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text)", fontWeight: 500 }}>{v}</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--muted)", letterSpacing: "0.06em" }}>{k}</span>
              </div>
            ))}
          </div>
        ) : (
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--line)", marginLeft: "auto" }}>connecting…</span>
        )}
      </div>

      {/* ── Filter chips ─────────────────────────────────────────────────── */}
      <div style={{
        display: "flex",
        alignItems: "center",
        gap: 4,
        padding: "7px 14px",
        borderBottom: "1px solid var(--line)",
        flexShrink: 0,
        flexWrap: "wrap",
      }}>
        {FILTER_TYPES.map((t) => {
          const cfg = EVENT_CONFIG[t];
          const on  = filters.has(t);
          return (
            <button
              key={t}
              onClick={() => toggleFilter(t)}
              aria-pressed={on}
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 9,
                padding: "2px 8px",
                borderRadius: "var(--radius-sm)",
                border: `1px solid ${on ? cfg.color + "60" : "var(--line)"}`,
                color: on ? cfg.color : "var(--muted)",
                background: on ? `${cfg.color}10` : "transparent",
                cursor: "pointer",
                transition: "all 0.12s",
              }}
            >
              {cfg.label}
            </button>
          );
        })}
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="filter…"
          aria-label="Search events"
          style={{
            marginLeft: "auto",
            fontFamily: "var(--font-mono)",
            fontSize: 9,
            color: "var(--text)",
            background: "var(--bg)",
            border: "1px solid var(--line)",
            borderRadius: "var(--radius-sm)",
            padding: "2px 8px",
            width: 72,
            outline: "none",
          }}
          className="focus-visible:border-[var(--accent)]"
        />
      </div>

      {/* ── Event log ────────────────────────────────────────────────────── */}
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        style={{ flex: 1, overflowY: "auto", padding: "4px 0", position: "relative" }}
        role="log"
        aria-live="polite"
        aria-atomic="false"
      >
        {visible.length === 0 && (
          <div style={{
            textAlign: "center",
            color: "var(--line)",
            fontSize: 10,
            fontFamily: "var(--font-mono)",
            marginTop: 40,
          }}>
            {wsConnected ? "waiting for events…" : "connecting…"}
          </div>
        )}

        {visible.map((e) => (
          <TelemetryRow
            key={e.id}
            event={e}
            highlight={projectServices.has(e.service)}
          />
        ))}
        <div ref={bottomRef} />
      </div>

      {/* ── Paused pill ──────────────────────────────────────────────────── */}
      <AnimatePresence>
        {paused && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            style={{
              position: "absolute",
              bottom: 10,
              left: "50%",
              transform: "translateX(-50%)",
              fontFamily: "var(--font-mono)",
              fontSize: 9,
              color: "var(--muted)",
              background: "var(--panel-raised)",
              border: "1px solid var(--line)",
              borderRadius: 10,
              padding: "3px 10px",
              pointerEvents: "none",
              zIndex: 20,
              letterSpacing: "0.06em",
            }}
          >
            paused
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Telemetry row ─────────────────────────────────────────────────────────────

function TelemetryRow({ event: e, highlight }: { event: TelemetryEvent; highlight: boolean }) {
  const cfg = EVENT_CONFIG[e.type] ?? EVENT_CONFIG.infra;
  const statusColor = e.status > 0 ? (STATUS_COLOR[e.status] ?? "var(--muted)") : "var(--muted)";
  const time = new Date(e.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });

  return (
    <div
      role="row"
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 8,
        padding: "5px 14px 5px 12px",
        borderLeft: `2px solid ${highlight ? cfg.color : "transparent"}`,
        background: highlight ? `${cfg.color}08` : "transparent",
        transition: "background 0.2s, border-color 0.2s",
      }}
    >
      {/* Type dot */}
      <span style={{
        width: 6, height: 6, borderRadius: "50%",
        background: cfg.color,
        flexShrink: 0,
        marginTop: 5,
        opacity: 0.8,
      }} />

      {/* Body */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontFamily: "var(--font-mono)",
          fontSize: 11,
          color: "var(--text-dim)",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
          lineHeight: 1.4,
        }}>
          {e.label}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
          {e.status > 0 && (
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: statusColor, fontWeight: 600 }}>
              {e.status}
            </span>
          )}
          {e.latency > 0 && (
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: e.latency > 300 ? "var(--warn)" : "var(--muted)" }}>
              {e.latency}ms
            </span>
          )}
          <span style={{
            fontFamily: "var(--font-mono)",
            fontSize: 9,
            color: cfg.color,
            opacity: 0.7,
          }}>
            {e.service}
          </span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--line)", marginLeft: "auto" }}>
            {time}
          </span>
        </div>
      </div>
    </div>
  );
}
