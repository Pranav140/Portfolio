"use client";

/**
 * CommandPalette.tsx — Cmd/Ctrl+K command palette.
 *
 * Mirrors terminal commands with fuzzy search.
 * Uses portal rendering for accessibility.
 */

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useStore } from "@/store/useStore";

interface Command {
  id:          string;
  label:       string;
  description: string;
  keywords:    string[];
  execute:     () => void;
}

export default function CommandPalette() {
  const isOpen = useStore((s) => s.commandPaletteOpen);
  const close = useStore((s) => s.closeCommandPalette);
  const toggle = useStore((s) => s.toggleCommandPalette);

  const setCurrentView = useStore((s) => s.setCurrentView);
  const setSelectedProject = useStore((s) => s.setSelectedProject);
  const toggleCrt = useStore((s) => s.toggleCrt);

  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Build command list
  const commands = useRef<Command[]>([
    {
      id: "projects",
      label: "View Projects",
      description: "Browse project demos",
      keywords: ["projects", "demos", "ls"],
      execute: () => setCurrentView("projects"),
    },
    {
      id: "skills",
      label: "View Skills Map",
      description: "Interactive architecture map",
      keywords: ["skills", "map", "tech"],
      execute: () => setCurrentView("skills"),
    },
    {
      id: "experience",
      label: "View Experience",
      description: "Git-log timeline",
      keywords: ["experience", "work", "git", "log"],
      execute: () => setCurrentView("experience"),
    },
    {
      id: "about",
      label: "About",
      description: "Profile and stats",
      keywords: ["about", "profile", "intro"],
      execute: () => setCurrentView("about"),
    },
    {
      id: "contact",
      label: "Contact",
      description: "Get in touch",
      keywords: ["contact", "email", "reach"],
      execute: () => setCurrentView("contact"),
    },
    {
      id: "repolens",
      label: "Open RepoLens",
      description: "Codebase analysis demo",
      keywords: ["repolens", "open", "demo"],
      execute: () => {
        setSelectedProject("repolens");
        setCurrentView("projects");
      },
    },
    {
      id: "ums",
      label: "Open UMS",
      description: "User Management System demo",
      keywords: ["ums", "open", "demo"],
      execute: () => {
        setSelectedProject("ums");
        setCurrentView("projects");
      },
    },
    {
      id: "theme",
      label: "Toggle CRT Effect",
      description: "Scanline theme",
      keywords: ["theme", "crt", "scanline"],
      execute: () => toggleCrt(),
    },
  ]).current;

  // Filter commands
  const filtered = query.trim()
    ? commands.filter((cmd) =>
        cmd.keywords.some((kw) => kw.toLowerCase().includes(query.toLowerCase())) ||
        cmd.label.toLowerCase().includes(query.toLowerCase())
      )
    : commands;

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      // Open/close with Cmd+K or Ctrl+K
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        toggle();
        return;
      }

      if (!isOpen) return;

      switch (e.key) {
        case "Escape":
          e.preventDefault();
          close();
          break;
        case "ArrowDown":
          e.preventDefault();
          setSelected((s) => (s + 1) % filtered.length);
          break;
        case "ArrowUp":
          e.preventDefault();
          setSelected((s) => (s - 1 + filtered.length) % filtered.length);
          break;
        case "Enter":
          e.preventDefault();
          if (filtered[selected]) {
            filtered[selected].execute();
            close();
            setQuery("");
            setSelected(0);
          }
          break;
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, filtered, selected, toggle, close]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Reset on close
  useEffect(() => {
    if (!isOpen) {
      setQuery("");
      setSelected(0);
    }
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={close}
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              background: "rgba(7, 9, 12, 0.8)",
              backdropFilter: "blur(4px)",
              zIndex: 9998,
            }}
            aria-hidden="true"
          />

          {/* Palette */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            role="dialog"
            aria-label="Command palette"
            aria-modal="true"
            style={{
              position: "fixed",
              top: "20%",
              left: "50%",
              transform: "translateX(-50%)",
              width: "min(600px, 90vw)",
              background: "var(--panel)",
              border: "1px solid var(--line)",
              borderRadius: 8,
              boxShadow: "0 8px 32px rgba(0, 0, 0, 0.6)",
              zIndex: 9999,
              overflow: "hidden",
            }}
          >
            {/* Search input */}
            <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--line)" }}>
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command or search…"
                style={{
                  width: "100%",
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  fontFamily: "var(--font-jetbrains)",
                  fontSize: 14,
                  color: "var(--text)",
                }}
                aria-label="Command search"
                autoComplete="off"
              />
            </div>

            {/* Results */}
            <div
              style={{
                maxHeight: 400,
                overflowY: "auto",
              }}
            >
              {filtered.length === 0 ? (
                <div
                  style={{
                    padding: "20px",
                    textAlign: "center",
                    fontFamily: "var(--font-jetbrains)",
                    fontSize: 12,
                    color: "var(--muted)",
                  }}
                >
                  No commands found
                </div>
              ) : (
                filtered.map((cmd, i) => (
                  <button
                    key={cmd.id}
                    onClick={() => {
                      cmd.execute();
                      close();
                      setQuery("");
                      setSelected(0);
                    }}
                    onMouseEnter={() => setSelected(i)}
                    style={{
                      width: "100%",
                      padding: "12px 20px",
                      background: selected === i ? "var(--line)" : "transparent",
                      border: "none",
                      borderBottom: "1px solid var(--line)",
                      textAlign: "left",
                      cursor: "pointer",
                      transition: "background 0.1s ease",
                      display: "flex",
                      flexDirection: "column",
                      gap: 4,
                    }}
                    aria-current={selected === i ? "true" : undefined}
                  >
                    <div
                      style={{
                        fontFamily: "var(--font-jetbrains)",
                        fontSize: 13,
                        color: "var(--text)",
                      }}
                    >
                      {cmd.label}
                    </div>
                    <div
                      style={{
                        fontFamily: "var(--font-jetbrains)",
                        fontSize: 11,
                        color: "var(--muted)",
                      }}
                    >
                      {cmd.description}
                    </div>
                  </button>
                ))
              )}
            </div>

            {/* Footer hint */}
            <div
              style={{
                padding: "10px 20px",
                borderTop: "1px solid var(--line)",
                display: "flex",
                gap: 16,
                fontFamily: "var(--font-jetbrains)",
                fontSize: 10,
                color: "var(--muted)",
              }}
            >
              <span>↑↓ Navigate</span>
              <span>⏎ Select</span>
              <span>Esc Close</span>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
