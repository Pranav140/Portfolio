"use client";

import { useStore, View } from "@/store/useStore";

const NAV: { id: View; label: string }[] = [
  { id: "projects",   label: "Projects"   },
  { id: "skills",     label: "Skills"     },
  { id: "experience", label: "Experience" },
  { id: "about",      label: "About"      },
  { id: "contact",    label: "Contact"    },
];

interface TopBarProps {
  leftOpen:      boolean;
  rightOpen:     boolean;
  onToggleLeft:  () => void;
  onToggleRight: () => void;
}

export default function TopBar({ leftOpen, rightOpen, onToggleLeft, onToggleRight }: TopBarProps) {
  const { currentView, setCurrentView } = useStore();
  const wsConnected = useStore((s) => s.wsConnected);
  const isMock      = useStore((s) => s.isMockMode);

  return (
    <header
      style={{
        height: 48,
        background: "var(--panel)",
        borderBottom: "1px solid var(--line)",
        display: "flex",
        alignItems: "center",
        padding: "0 16px",
        gap: 0,
        flexShrink: 0,
        position: "relative",
        zIndex: 10,
      }}
      role="navigation"
      aria-label="Main navigation"
    >
      {/* Panel toggle — left */}
      <PanelToggle
        open={leftOpen}
        onClick={onToggleLeft}
        side="left"
        label={leftOpen ? "Hide map" : "Show map"}
      />

      {/* Logo */}
      <div style={{
        fontFamily:    "var(--font-mono)",
        fontSize:      12,
        fontWeight:    700,
        letterSpacing: "0.16em",
        color:         "var(--accent)",
        textTransform: "uppercase",
        userSelect:    "none",
        padding:       "0 20px 0 10px",
        flexShrink:    0,
      }}>
        Mission Control
      </div>

      {/* Divider */}
      <div style={{ width: 1, height: 20, background: "var(--line)", marginRight: 16 }} />

      {/* Nav */}
      <nav style={{ display: "flex", gap: 2, alignItems: "center", flex: 1 }}>
        {NAV.map((item) => {
          const active = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              aria-current={active ? "page" : undefined}
              style={{
                fontFamily:    "var(--font-mono)",
                fontSize:      11,
                letterSpacing: "0.04em",
                color:         active ? "var(--text)" : "var(--muted)",
                background:    active ? "rgba(255,255,255,0.05)" : "transparent",
                border:        "none",
                borderRadius:  5,
                padding:       "5px 14px",
                cursor:        "pointer",
                position:      "relative",
                transition:    "color 0.15s, background 0.15s",
              }}
              className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
            >
              {item.label}
              {active && (
                <span style={{
                  position:     "absolute",
                  bottom:       -1,
                  left:         "50%",
                  transform:    "translateX(-50%)",
                  width:        20,
                  height:       2,
                  background:   "var(--accent)",
                  borderRadius: 1,
                  display:      "block",
                }} />
              )}
            </button>
          );
        })}
      </nav>

      {/* Right side — WS status */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginRight: 10 }}>
        <span style={{
          display:      "inline-flex",
          alignItems:   "center",
          gap:          6,
          fontFamily:   "var(--font-mono)",
          fontSize:     9,
          color:        "var(--muted)",
          letterSpacing:"0.08em",
          padding:      "3px 8px",
          borderRadius: 4,
          border:       "1px solid var(--line)",
          background:   "var(--bg)",
        }}>
          <span style={{
            width:        5,
            height:       5,
            borderRadius: "50%",
            background:   wsConnected ? "var(--accent)" : "var(--muted)",
            boxShadow:    wsConnected ? "0 0 5px var(--accent)" : "none",
            display:      "inline-block",
          }} />
          {wsConnected ? (isMock ? "SIMULATED" : "LIVE") : "OFFLINE"}
        </span>

        {/* Cmd+K hint */}
        <span style={{
          fontFamily:   "var(--font-mono)",
          fontSize:     9,
          color:        "var(--line)",
          letterSpacing:"0.04em",
        }}>⌘K</span>
      </div>

      {/* Panel toggle — right */}
      <PanelToggle
        open={rightOpen}
        onClick={onToggleRight}
        side="right"
        label={rightOpen ? "Hide telemetry" : "Show telemetry"}
      />
    </header>
  );
}

function PanelToggle({ open, onClick, side, label }: {
  open: boolean; onClick: () => void; side: "left" | "right"; label: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      style={{
        display:      "flex",
        alignItems:   "center",
        justifyContent: "center",
        width:        28,
        height:       28,
        borderRadius: 6,
        border:       "1px solid var(--line)",
        background:   open ? "rgba(62,230,196,0.07)" : "transparent",
        cursor:       "pointer",
        color:        open ? "var(--accent)" : "var(--muted)",
        flexShrink:   0,
        transition:   "all 0.15s",
        gap:          2,
        padding:      "0 5px",
      }}
      className="hover:border-[var(--muted)] hover:text-[var(--text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
    >
      {/* Three-line icon representing a panel */}
      <svg width="13" height="11" viewBox="0 0 13 11" fill="none">
        {side === "left" ? (
          <>
            <rect x="0" y="0" width="4" height="11" rx="1" fill="currentColor" opacity={open ? "1" : "0.4"} />
            <rect x="6" y="0" width="7" height="2.5" rx="0.5" fill="currentColor" opacity="0.5" />
            <rect x="6" y="4.25" width="7" height="2.5" rx="0.5" fill="currentColor" opacity="0.5" />
            <rect x="6" y="8.5" width="7" height="2.5" rx="0.5" fill="currentColor" opacity="0.5" />
          </>
        ) : (
          <>
            <rect x="9" y="0" width="4" height="11" rx="1" fill="currentColor" opacity={open ? "1" : "0.4"} />
            <rect x="0" y="0" width="7" height="2.5" rx="0.5" fill="currentColor" opacity="0.5" />
            <rect x="0" y="4.25" width="7" height="2.5" rx="0.5" fill="currentColor" opacity="0.5" />
            <rect x="0" y="8.5" width="7" height="2.5" rx="0.5" fill="currentColor" opacity="0.5" />
          </>
        )}
      </svg>
    </button>
  );
}
