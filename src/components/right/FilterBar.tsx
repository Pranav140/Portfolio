"use client";

/**
 * FilterBar.tsx — event type filter chips + search input.
 */

import { EVENT_CONFIG, type EventType } from "./types";

const FILTER_TYPES = ["http", "db", "cache", "ai", "infra", "error"] as const;

interface FilterBarProps {
  active:   Set<EventType>;
  onToggle: (t: EventType) => void;
  search:   string;
  onSearch: (v: string) => void;
}

export default function FilterBar({ active, onToggle, search, onSearch }: FilterBarProps) {
  return (
    <div
      className="flex items-center gap-1.5 px-2 py-1.5 border-b border-[var(--line)] flex-wrap"
      style={{ background: "var(--panel)", flexShrink: 0 }}
      role="toolbar"
      aria-label="Event log filters"
    >
      {FILTER_TYPES.map((t) => {
        const cfg = EVENT_CONFIG[t];
        const on  = active.has(t);
        return (
          <button
            key={t}
            onClick={() => onToggle(t)}
            aria-pressed={on}
            aria-label={`${on ? "Hide" : "Show"} ${cfg.label} events`}
            style={{
              fontFamily:   "var(--font-jetbrains), monospace",
              fontSize:     9,
              padding:      "2px 7px",
              borderRadius: 4,
              border:       `1px solid ${on ? cfg.color : "var(--line)"}`,
              color:        on ? cfg.color : "var(--muted)",
              background:   on ? `${cfg.color}12` : "transparent",
              cursor:       "pointer",
              transition:   "all 0.15s ease",
              display:      "flex",
              alignItems:   "center",
              gap:          3,
            }}
          >
            <span style={{ fontSize: 8 }}>{cfg.icon}</span>
            {cfg.label}
          </button>
        );
      })}

      {/* search */}
      <input
        type="search"
        value={search}
        onChange={(e) => onSearch(e.target.value)}
        placeholder="filter…"
        aria-label="Search events by text"
        style={{
          marginLeft:   "auto",
          fontFamily:   "var(--font-jetbrains), monospace",
          fontSize:     10,
          color:        "var(--text)",
          background:   "var(--bg)",
          border:       "1px solid var(--line)",
          borderRadius: 4,
          padding:      "2px 7px",
          width:        90,
          outline:      "none",
        }}
        className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
      />
    </div>
  );
}
