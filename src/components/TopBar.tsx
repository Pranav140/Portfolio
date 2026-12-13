"use client";

import { useStore, View } from "@/store/useStore";

const NAV: { id: View; label: string }[] = [
  { id: "projects",   label: "Projects"   },
  { id: "skills",     label: "Skills"     },
  { id: "experience", label: "Experience" },
  { id: "about",      label: "About"      },
  { id: "contact",    label: "Contact"    },
];

export default function TopBar() {
  const { currentView, setCurrentView } = useStore();

  return (
    <header
      style={{
        height: 44,
        background: "var(--panel)",
        borderBottom: "1px solid var(--line)",
        display: "flex",
        alignItems: "center",
        padding: "0 20px",
        gap: 32,
        flexShrink: 0,
        position: "relative",
        zIndex: 10,
      }}
      role="navigation"
      aria-label="Main navigation"
    >
      {/* Logo */}
      <div style={{
        fontFamily:    "var(--font-mono)",
        fontSize:      11,
        fontWeight:    700,
        letterSpacing: "0.18em",
        color:         "var(--accent)",
        textTransform: "uppercase",
        userSelect:    "none",
        flexShrink:    0,
      }}>
        Mission Control
      </div>

      {/* Nav items */}
      <nav style={{ display: "flex", gap: 2, alignItems: "center" }}>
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
                background:    active ? "var(--line)" : "transparent",
                border:        "none",
                borderRadius:  "var(--radius-sm)",
                padding:       "5px 12px",
                cursor:        "pointer",
                transition:    "color 0.15s ease, background 0.15s ease",
                position:      "relative",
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
                  width:        16,
                  height:       1.5,
                  background:   "var(--accent)",
                  borderRadius: 1,
                  display:      "block",
                }} />
              )}
            </button>
          );
        })}
      </nav>

      {/* Right side — connection status + keyboard shortcut hint */}
      <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 16 }}>
        <span style={{
          fontFamily:    "var(--font-mono)",
          fontSize:      9,
          color:         "var(--muted)",
          letterSpacing: "0.08em",
          opacity:       0.6,
        }}>
          ⌘K
        </span>
        <WsStatus />
      </div>
    </header>
  );
}

function WsStatus() {
  const connected = useStore((s) => s.wsConnected);
  const mockMode  = useStore((s) => s.isMockMode);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <span style={{
        width:        5,
        height:       5,
        borderRadius: "50%",
        background:   connected ? "var(--accent)" : "var(--muted)",
        boxShadow:    connected ? "0 0 6px var(--accent)" : "none",
        display:      "inline-block",
        transition:   "background 0.3s, box-shadow 0.3s",
      }} />
      <span style={{
        fontFamily: "var(--font-mono)",
        fontSize:   9,
        color:      "var(--muted)",
        letterSpacing: "0.06em",
      }}>
        {connected ? (mockMode ? "SIMULATED" : "LIVE") : "OFFLINE"}
      </span>
    </div>
  );
}
