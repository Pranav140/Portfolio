/**
 * useStore.ts — Zustand global store for Mission Control.
 *
 * Uses the subscribeWithSelector middleware so the Terminal component
 * can subscribe to terminalHistory changes without causing re-renders.
 */
import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export type View =
  | "projects"
  | "skills"
  | "experience"
  | "about"
  | "contact";

export interface StoreState {
  // ── navigation ──────────────────────────────────────────────────────────────
  currentView:    View;
  setCurrentView: (view: View) => void;

  // ── project selection (drives architecture map highlights) ──────────────────
  activeProject:    string | null;
  setSelectedProject: (id: string | null) => void;

  // ── selected nodes in the React Flow graph ──────────────────────────────────
  selectedNodes:    string[];
  setSelectedNodes: (ids: string[]) => void;
  toggleNode:       (id: string) => void;

  // ── terminal history (last 100 commands) ───────────────────────────────────
  terminalHistory: string[];
  addToHistory:    (cmd: string) => void;
  clearHistory:    () => void;

  // ── pulsed nodes — set by RightPane when an event touches a service ────────
  pulsedNodes:    Set<string>;
  pulseNode:      (id: string) => void;
  clearPulse:     (id: string) => void;

  wsConnected: boolean;
  setWsConnected: (v: boolean) => void;

  isMockMode:  boolean;
  setMockMode: (v: boolean) => void;

  // ── view mode (workspace layout) ───────────────────────────────────────────
  viewMode:    "split" | "terminal" | "map";
  setViewMode: (m: "split" | "terminal" | "map") => void;

  // ── visual theme ────────────────────────────────────────────────────────────
  crtEffect:   boolean;
  toggleCrt:   () => void;

  // ── focused pane (for glow effect) ──────────────────────────────────────────
  focusedPane: "left" | "center" | "right" | null;
  setFocusedPane: (pane: "left" | "center" | "right" | null) => void;

  // ── command palette ─────────────────────────────────────────────────────────
  commandPaletteOpen: boolean;
  toggleCommandPalette: () => void;
  closeCommandPalette: () => void;
}

export const useStore = create<StoreState>()(
  subscribeWithSelector((set) => ({
    // navigation
    currentView:    "projects",
    setCurrentView: (view)  => set({ currentView: view }),

    // project
    activeProject:      null,
    setSelectedProject: (id) => set({ activeProject: id }),

    // nodes
    selectedNodes:    [],
    setSelectedNodes: (ids) => set({ selectedNodes: ids }),
    toggleNode: (id) =>
      set((s) => ({
        selectedNodes: s.selectedNodes.includes(id)
          ? s.selectedNodes.filter((n) => n !== id)
          : [...s.selectedNodes, id],
      })),

    // history
    terminalHistory: [],
    addToHistory: (cmd) =>
      set((s) => ({
        terminalHistory: [...s.terminalHistory, cmd].slice(-100),
      })),
    clearHistory: () => set({ terminalHistory: [] }),

    // pulsed nodes
    pulsedNodes: new Set<string>(),
    pulseNode: (id) =>
      set((s) => ({ pulsedNodes: new Set([...s.pulsedNodes, id]) })),
    clearPulse: (id) =>
      set((s) => {
        const next = new Set(s.pulsedNodes);
        next.delete(id);
        return { pulsedNodes: next };
      }),

    // ws
    wsConnected: false,
    setWsConnected: (v) => set({ wsConnected: v }),

    isMockMode:  true,
    setMockMode: (v) => set({ isMockMode: v }),

    // layout
    viewMode:    "split",
    setViewMode: (m) => set({ viewMode: m }),

    // visual theme
    crtEffect:   false,
    toggleCrt:   () => set((s) => ({ crtEffect: !s.crtEffect })),

    // focus
    focusedPane: null,
    setFocusedPane: (pane) => set({ focusedPane: pane }),

    // command palette
    commandPaletteOpen: false,
    toggleCommandPalette: () => set((s) => ({ commandPaletteOpen: !s.commandPaletteOpen })),
    closeCommandPalette: () => set({ commandPaletteOpen: false }),
  }))
);
