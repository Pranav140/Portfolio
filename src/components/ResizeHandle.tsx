"use client";

/**
 * ResizeHandle.tsx — draggable 1px divider between panes.
 *
 * Usage:
 *   <ResizeHandle onDelta={(dx) => setPaneWidth(w => clamp(w + dx, min, max))} />
 *
 * - Shows a subtle glow on hover/drag
 * - Cursor changes to col-resize
 * - Keyboard accessible: left/right arrows move by 10px
 */

import { useRef, useCallback } from "react";

interface ResizeHandleProps {
  onDelta: (dx: number) => void;
}

export default function ResizeHandle({ onDelta }: ResizeHandleProps) {
  const dragging = useRef(false);
  const lastX    = useRef(0);

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    dragging.current = true;
    lastX.current    = e.clientX;

    const onMove = (ev: MouseEvent) => {
      if (!dragging.current) return;
      const dx = ev.clientX - lastX.current;
      lastX.current = ev.clientX;
      onDelta(dx);
    };
    const onUp = () => {
      dragging.current = false;
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup",   onUp);
      document.body.style.cursor      = "";
      document.body.style.userSelect  = "";
    };

    document.body.style.cursor     = "col-resize";
    document.body.style.userSelect = "none";
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup",   onUp);
  }, [onDelta]);

  const onKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft")  { e.preventDefault(); onDelta(-10); }
    if (e.key === "ArrowRight") { e.preventDefault(); onDelta(+10); }
  }, [onDelta]);

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="Drag to resize panels"
      tabIndex={0}
      onMouseDown={onMouseDown}
      onKeyDown={onKeyDown}
      style={{
        width:        5,
        flexShrink:   0,
        height:       "100%",
        cursor:       "col-resize",
        position:     "relative",
        display:      "flex",
        alignItems:   "center",
        justifyContent: "center",
        zIndex:       10,
      }}
      className="group focus-visible:outline-none"
    >
      {/* Visible 1px line */}
      <div style={{
        position:   "absolute",
        inset:      0,
        width:      1,
        left:       2,
        background: "var(--line)",
        transition: "background 0.15s",
      }}
        className="group-hover:bg-[var(--accent)] group-focus-visible:bg-[var(--accent)]"
      />

      {/* Drag grab dots — appear on hover */}
      <div style={{
        position:      "relative",
        zIndex:        1,
        display:       "flex",
        flexDirection: "column",
        gap:           3,
        opacity:       0,
        transition:    "opacity 0.15s",
      }}
        className="group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        {[0,1,2,3,4].map((i) => (
          <span key={i} style={{
            width:        3,
            height:       3,
            borderRadius: "50%",
            background:   "var(--accent)",
            display:      "block",
          }} />
        ))}
      </div>
    </div>
  );
}
