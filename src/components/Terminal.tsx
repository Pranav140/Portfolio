"use client";

import "@xterm/xterm/css/xterm.css";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/store/useStore";
import { CommandRegistry } from "@/lib/terminal/commandRegistry";
import { parseCommand } from "@/lib/terminal/parser";
import { bootSequence, introText } from "@/lib/terminal/bootSequence";

// ─── constants ────────────────────────────────────────────────────────────────

/** Prompt string.  Leading \r\n so every command output ends cleanly. */
const PROMPT = "\r\n\x1b[32mpranav@mission-control\x1b[0m:\x1b[34m~\x1b[0m$ ";

/** Bare prompt used when re-drawing the current line (no leading newline). */
const PROMPT_BARE = "\x1b[32mpranav@mission-control\x1b[0m:\x1b[34m~\x1b[0m$ ";

function sleep(ms: number) {
  return new Promise<void>((r) => setTimeout(r, ms));
}

// ─── component ────────────────────────────────────────────────────────────────

export default function Terminal() {
  const containerRef   = useRef<HTMLDivElement>(null);

  // All xterm state lives in refs — we never want re-renders from these
  const termRef        = useRef<import("@xterm/xterm").Terminal | null>(null);
  const fitRef         = useRef<import("@xterm/addon-fit").FitAddon | null>(null);
  const registryRef    = useRef<CommandRegistry | null>(null);

  const lineRef        = useRef("");   // current input line buffer
  const histIdxRef     = useRef(-1);   // position in history (-1 = not browsing)
  const bootingRef     = useRef(true); // true while boot animation plays
  const skipRef        = useRef(false);// set to true when user clicks Skip

  const [showSkip, setShowSkip]   = useState(true);

  // Store interaction — pull stable actions; subscribe for history snapshots
  const addToHistory = useStore((s) => s.addToHistory);
  const histSnap     = useRef<string[]>([]);

  useEffect(() => {
    // Mirror history into a ref so the onData closure never goes stale
    const unsub = useStore.subscribe(
      (s) => s.terminalHistory,
      (h) => { histSnap.current = h; }
    );
    return unsub;
  }, []);

  // ── skip intro ───────────────────────────────────────────────────────────────
  function handleSkip() {
    skipRef.current    = true;
    bootingRef.current = false;
    setShowSkip(false);
    termRef.current?.clear();
    termRef.current?.write(PROMPT);
  }

  // ── boot sequence ─────────────────────────────────────────────────────────────
  async function runBoot(term: import("@xterm/xterm").Terminal) {
    for (const line of bootSequence) {
      if (skipRef.current) return;
      term.writeln(line);
      await sleep(70);
    }
    await sleep(250);
    for (const line of introText) {
      if (skipRef.current) return;
      term.writeln(line);
      await sleep(90);
    }
    await sleep(400);
    if (!skipRef.current) {
      bootingRef.current = false;
      setShowSkip(false);
      term.write(PROMPT);
    }
  }

  // ── redraw current input line after history navigation ───────────────────────
  function redrawLine(
    term: import("@xterm/xterm").Terminal,
    text: string
  ) {
    term.write(`\r\x1b[K${PROMPT_BARE}${text}`);
    lineRef.current = text;
  }

  // ── mount (runs once) ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!containerRef.current || termRef.current) return;

    let cleanupRO: (() => void) | undefined;

    // Dynamic import keeps the heavy xterm bundle out of SSR
    import("@xterm/xterm").then(async ({ Terminal: XTermClass }) => {
      const { FitAddon }   = await import("@xterm/addon-fit");
      // CSS imported at top level to avoid type error with dynamic import

      if (!containerRef.current) return; // component may have unmounted

      const term = new XTermClass({
        theme: {
          background:    "#0d1117",
          foreground:    "#d7e0ea",
          cursor:        "#3ee6c4",
          cursorAccent:  "#07090c",
          black:         "#07090c",
          red:           "#ff5c7a",
          green:         "#3ee6c4",
          yellow:        "#ffb454",
          blue:          "#3ee6c4",
          magenta:       "#3ee6c4",
          cyan:          "#3ee6c4",
          white:         "#d7e0ea",
          brightBlack:   "#1c2430",
          brightRed:     "#ff5c7a",
          brightGreen:   "#3ee6c4",
          brightYellow:  "#ffb454",
          brightBlue:    "#3ee6c4",
          brightMagenta: "#3ee6c4",
          brightCyan:    "#3ee6c4",
          brightWhite:   "#ffffff",
        },
        fontFamily:   '"JetBrains Mono", monospace',
        fontSize:     13,
        lineHeight:   1.55,
        cursorBlink:  true,
        cursorStyle:  "block",
        scrollback:   2000,
        convertEol:   true,
        allowProposedApi: true,
      });

      const fit = new FitAddon();
      term.loadAddon(fit);
      term.open(containerRef.current!);
      fit.fit();

      termRef.current     = term;
      fitRef.current      = fit;
      registryRef.current = new CommandRegistry();

      // ── input handler ────────────────────────────────────────────────────────
      term.onData((data) => {
        if (bootingRef.current) return;

        const code = data.charCodeAt(0);

        // ── Enter ──
        if (code === 13) {
          term.write("\r\n");
          const raw = lineRef.current.trim();
          lineRef.current    = "";
          histIdxRef.current = -1;

          if (raw) {
            addToHistory(raw);
            // Update snapshot immediately so the next history browse works
            histSnap.current = useStore.getState().terminalHistory;
            registryRef.current?.execute(parseCommand(raw), term);
          }
          term.write(PROMPT);
          return;
        }

        // ── Backspace ──
        if (code === 127) {
          if (lineRef.current.length > 0) {
            lineRef.current = lineRef.current.slice(0, -1);
            term.write("\b \b");
          }
          return;
        }

        // ── Up arrow — history back ──
        if (data === "\x1b[A") {
          const h = histSnap.current;
          if (!h.length) return;
          if (histIdxRef.current === -1)      histIdxRef.current = h.length - 1;
          else if (histIdxRef.current > 0)    histIdxRef.current--;
          redrawLine(term, h[histIdxRef.current]);
          return;
        }

        // ── Down arrow — history forward ──
        if (data === "\x1b[B") {
          const h = histSnap.current;
          if (histIdxRef.current === -1) return;
          histIdxRef.current++;
          const entry = histIdxRef.current < h.length
            ? h[histIdxRef.current]
            : "";
          if (histIdxRef.current >= h.length) histIdxRef.current = -1;
          redrawLine(term, entry);
          return;
        }

        // ── Tab — completion ──
        if (code === 9) {
          const matches = registryRef.current?.getCompletions(lineRef.current) ?? [];
          if (matches.length === 1) {
            const add = matches[0].slice(lineRef.current.length);
            lineRef.current += add;
            term.write(add);
          } else if (matches.length > 1) {
            term.write(`\r\n${matches.join("   ")}`);
            term.write(`\r\n${PROMPT_BARE}${lineRef.current}`);
          }
          return;
        }

        // ── Ctrl+C — cancel line ──
        if (code === 3) {
          term.write("^C");
          lineRef.current    = "";
          histIdxRef.current = -1;
          term.write(PROMPT);
          return;
        }

        // ── Ctrl+L — clear screen ──
        if (code === 12) {
          term.clear();
          term.write(PROMPT_BARE + lineRef.current);
          return;
        }

        // ── Printable ASCII ──
        if (code >= 32 && code < 127) {
          lineRef.current += data;
          term.write(data);
        }
      });

      // ── resize observer ────────────────────────────────────────────────────
      const ro = new ResizeObserver(() => fit.fit());
      ro.observe(containerRef.current!);
      cleanupRO = () => ro.disconnect();

      // ── start boot ────────────────────────────────────────────────────────
      runBoot(term);
    });

    return () => {
      cleanupRO?.();
      termRef.current?.dispose();
      termRef.current     = null;
      fitRef.current      = null;
      registryRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // runs once — all mutable state lives in refs

  return (
    <div className="relative w-full h-full">
      {showSkip && (
        <button
          onClick={handleSkip}
          className="
            absolute top-3 right-3 z-10
            px-3 py-1 text-xs rounded
            border border-[var(--accent)] text-[var(--accent)]
            hover:bg-[var(--accent)] hover:text-[var(--bg)]
            transition-colors duration-150
            focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]
          "
          aria-label="Skip boot intro"
        >
          skip intro ↵
        </button>
      )}
      <div
        ref={containerRef}
        className="w-full h-full"
        role="region"
        aria-label="Interactive terminal. Type help for available commands."
      />
    </div>
  );
}
