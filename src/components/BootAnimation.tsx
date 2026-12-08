"use client";

/**
 * BootAnimation.tsx — Refined boot sequence with GSAP.
 *
 * Plays once on mount:
 * 1. Logo fade-in + scale
 * 2. System init lines typing out
 * 3. Fade to main interface
 *
 * User can skip with any key press or click.
 */

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

interface BootAnimationProps {
  onComplete: () => void;
}

const BOOT_LINES = [
  "MISSION CONTROL v1.0.0",
  "System ready.",
];

export default function BootAnimation({ onComplete }: BootAnimationProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentLine, setCurrentLine] = useState(0);
  const [displayText, setDisplayText] = useState("");
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const skipped = useRef(false);

  const skip = () => {
    if (skipped.current) return;
    skipped.current = true;
    if (timelineRef.current) {
      timelineRef.current.kill();
    }
    onComplete();
  };

  // Keep a stable ref so the effect can reference skip without re-running
  const skipRef = useRef(skip);
  skipRef.current = skip;

  useEffect(() => {
    const container = containerRef.current;
    if (!container || skipped.current) return;

    // Listen for skip
    const handleSkip = (e: KeyboardEvent | MouseEvent) => {
      e.preventDefault();
      skipRef.current();
    };
    window.addEventListener("keydown", handleSkip);
    window.addEventListener("click", handleSkip);

    // Build GSAP timeline
    const tl = gsap.timeline({
      onComplete: () => {
        if (!skipped.current) onComplete();
      },
    });
    timelineRef.current = tl;

    // 1. Fade in logo
    tl.fromTo(
      ".boot-logo",
      { opacity: 0, scale: 0.8 },
      { opacity: 1, scale: 1, duration: 0.8, ease: "power2.out" }
    );

    // 2. Type out lines
    let lineIndex = 0;
    const typeNextLine = () => {
      if (lineIndex >= BOOT_LINES.length) {
        // 3. Fade out
        tl.to(container, { opacity: 0, duration: 0.5, delay: 0.3 });
        return;
      }

      const line = BOOT_LINES[lineIndex];
      let charIndex = 0;

      const typeInterval = setInterval(() => {
        if (skipped.current) {
          clearInterval(typeInterval);
          return;
        }
        setCurrentLine(lineIndex);
        setDisplayText(line.slice(0, charIndex + 1));
        charIndex++;
        if (charIndex >= line.length) {
          clearInterval(typeInterval);
          lineIndex++;
          setTimeout(typeNextLine, 200);
        }
      }, 30);
    };

    tl.call(typeNextLine, [], "+=0.4");

    return () => {
      window.removeEventListener("keydown", handleSkip);
      window.removeEventListener("click", handleSkip);
      if (timelineRef.current) timelineRef.current.kill();
    };
  }, [onComplete]); // skip is stable — it only closes over refs and onComplete

  return (
    <div
      ref={containerRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        background: "var(--bg)",
        zIndex: 10000,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 40,
      }}
      role="alert"
      aria-live="polite"
      aria-label="System booting"
    >
      {/* Logo */}
      <div
        className="boot-logo"
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 32,
          fontWeight: 700,
          color: "var(--accent)",
          letterSpacing: "0.1em",
          textTransform: "uppercase",
        }}
      >
        Mission Control
      </div>

      {/* Boot lines */}
      <div
        style={{
          fontFamily: "var(--font-jetbrains)",
          fontSize: 11,
          color: "var(--muted)",
          textAlign: "left",
          lineHeight: 1.8,
          minHeight: 100,
        }}
      >
        {BOOT_LINES.slice(0, currentLine).map((line, i) => (
          <div key={i}>{line}</div>
        ))}
        {currentLine < BOOT_LINES.length && (
          <div>
            {displayText}
            <span
              style={{
                display: "inline-block",
                width: 6,
                height: 12,
                background: "var(--accent)",
                marginLeft: 2,
                animation: "blink 1s step-end infinite",
              }}
            />
          </div>
        )}
      </div>

      {/* Skip hint */}
      <div
        style={{
          position: "absolute",
          bottom: 40,
          fontFamily: "var(--font-jetbrains)",
          fontSize: 10,
          color: "var(--line)",
          textTransform: "uppercase",
          letterSpacing: "0.08em",
        }}
      >
        Press any key or click to skip
      </div>

      <style jsx>{`
        @keyframes blink {
          0%, 50% { opacity: 1; }
          51%, 100% { opacity: 0; }
        }
      `}</style>
    </div>
  );
}
