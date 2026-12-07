"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Terminal as XTerm } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import "@xterm/xterm/css/xterm.css";
import { useStore } from "@/store/useStore";
import DemoPlayer from "./DemoPlayer";
import { projects } from "@/content/projects";

export default function CenterPane() {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<XTerm | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const { setCurrentView, setSelectedProject, addToHistory } = useStore();

  const [showDemo, setShowDemo] = useState(false);
  const [currentDemo, setCurrentDemo] = useState<string | null>(null);

  const handleCommand = useCallback(
    (cmd: string, term: XTerm) => {
      const parts = cmd.split(" ");
      const command = parts[0].toLowerCase();
      const args = parts.slice(1);

      switch (command) {
        case "help":
          term.writeln("\x1b[33mAvailable commands:\x1b[0m");
          term.writeln("  \x1b[36mprojects\x1b[0m       - View projects");
          term.writeln("  \x1b[36mskills\x1b[0m         - View skills");
          term.writeln("  \x1b[36mexperience\x1b[0m     - View experience");
          term.writeln("  \x1b[36mabout\x1b[0m          - About me");
          term.writeln("  \x1b[36mcontact\x1b[0m        - Contact info");
          term.writeln("  \x1b[36mdemo <project>\x1b[0m - Play project demo");
          term.writeln("  \x1b[36mselect <project>\x1b[0m- Highlight project in skills map");
          term.writeln("  \x1b[36mclear\x1b[0m          - Clear terminal");
          term.writeln("  \x1b[36mhelp\x1b[0m           - Show this help");
          break;

        case "projects":
        case "skills":
        case "experience":
        case "about":
        case "contact":
          setCurrentView(command as any);
          term.writeln(`\x1b[32m✓\x1b[0m Switched to ${command}`);
          break;

        case "demo":
          if (!args[0]) {
            term.writeln("\x1b[31m✗\x1b[0m Usage: demo <project>");
            term.writeln(`  Available: ${projects.map((p) => p.id).join(", ")}`);
          } else {
            const project = projects.find((p) => p.id === args[0].toLowerCase());
            if (project) {
              setCurrentDemo(project.id);
              setShowDemo(true);
              term.writeln(`\x1b[32m✓\x1b[0m Playing demo: ${project.name}`);
            } else {
              term.writeln(`\x1b[31m✗\x1b[0m Project not found: ${args[0]}`);
            }
          }
          break;

        case "select":
          if (!args[0]) {
            term.writeln("\x1b[31m✗\x1b[0m Usage: select <project>");
            setSelectedProject(null);
          } else {
            const project = projects.find((p) => p.id === args[0].toLowerCase());
            if (project) {
              setSelectedProject(project.id);
              term.writeln(`\x1b[32m✓\x1b[0m Selected: ${project.name}`);
            } else {
              term.writeln(`\x1b[31m✗\x1b[0m Project not found: ${args[0]}`);
            }
          }
          break;

        case "clear":
          term.clear();
          break;

        default:
          term.writeln(`\x1b[31m✗\x1b[0m Command not found: ${command}`);
          term.writeln("Type \x1b[36mhelp\x1b[0m for available commands.");
          break;
      }
    },
    [setCurrentView, setSelectedProject]
  );

  useEffect(() => {
    if (!terminalRef.current || xtermRef.current) return;

    const term = new XTerm({
      theme: {
        background: "#0d1117",
        foreground: "#d7e0ea",
        cursor: "#3ee6c4",
        black: "#07090c",
        red: "#ff5c7a",
        green: "#3ee6c4",
        yellow: "#ffb454",
        blue: "#3ee6c4",
        magenta: "#3ee6c4",
        cyan: "#3ee6c4",
        white: "#d7e0ea",
        brightBlack: "#1c2430",
        brightRed: "#ff5c7a",
        brightGreen: "#3ee6c4",
        brightYellow: "#ffb454",
        brightBlue: "#3ee6c4",
        brightMagenta: "#3ee6c4",
        brightCyan: "#3ee6c4",
        brightWhite: "#ffffff",
      },
      fontFamily: "var(--font-jetbrains)",
      fontSize: 13,
      cursorBlink: true,
      cursorStyle: "block",
    });

    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    term.open(terminalRef.current);
    fitAddon.fit();

    xtermRef.current = term;
    fitAddonRef.current = fitAddon;

    // Welcome message
    term.writeln("\x1b[32m╔═══════════════════════════════════════╗\x1b[0m");
    term.writeln("\x1b[32m║      MISSION CONTROL v1.0.0          ║\x1b[0m");
    term.writeln("\x1b[32m║   Developer Portfolio - Pranav Garg   ║\x1b[0m");
    term.writeln("\x1b[32m╚═══════════════════════════════════════╝\x1b[0m");
    term.writeln("");
    term.writeln("Type \x1b[36mhelp\x1b[0m for available commands.");
    term.writeln("");
    term.write("\x1b[32m❯\x1b[0m ");

    let currentLine = "";

    term.onData((data) => {
      const code = data.charCodeAt(0);

      // Handle Enter
      if (code === 13) {
        term.write("\r\n");
        const command = currentLine.trim();
        if (command) {
          handleCommand(command, term);
          addToHistory(command);
        }
        currentLine = "";
        term.write("\x1b[32m❯\x1b[0m ");
      }
      // Handle Backspace
      else if (code === 127) {
        if (currentLine.length > 0) {
          currentLine = currentLine.slice(0, -1);
          term.write("\b \b");
        }
      }
      // Handle printable characters
      else if (code >= 32 && code < 127) {
        currentLine += data;
        term.write(data);
      }
    });

    // Fit on resize
    const handleResize = () => fitAddon.fit();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      term.dispose();
    };
  }, [addToHistory, handleCommand]);

  return (
    <div className="flex-1 bg-bg flex flex-col relative">
      {/* Terminal */}
      <div
        className={`${showDemo ? "h-1/2" : "flex-1"} bg-panel`}
        ref={terminalRef}
        role="region"
        aria-label="Terminal"
      />

      {/* Demo player */}
      {showDemo && currentDemo && (
        <>
          <div className="divider-horizontal" />
          <div className="h-1/2 bg-panel relative">
            <button
              onClick={() => {
                setShowDemo(false);
                setCurrentDemo(null);
              }}
              className="absolute top-2 right-2 z-10 px-2 py-1 text-xs bg-danger text-bg rounded hover:opacity-80"
              aria-label="Close demo"
            >
              Close
            </button>
            <DemoPlayer projectId={currentDemo} />
          </div>
        </>
      )}
    </div>
  );
}
