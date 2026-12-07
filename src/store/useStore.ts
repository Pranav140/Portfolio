import { create } from "zustand";

export type View = "projects" | "skills" | "experience" | "about" | "contact";

interface StoreState {
  // Current active view
  currentView: View;
  setCurrentView: (view: View) => void;

  // Selected project (for skills map highlighting)
  selectedProject: string | null;
  setSelectedProject: (projectId: string | null) => void;

  // Terminal command history
  terminalHistory: string[];
  addToHistory: (command: string) => void;

  // WebSocket connection status
  wsConnected: boolean;
  setWsConnected: (connected: boolean) => void;

  // Telemetry mode (mock vs real)
  isMockMode: boolean;
  setMockMode: (isMock: boolean) => void;
}

export const useStore = create<StoreState>((set) => ({
  currentView: "projects",
  setCurrentView: (view) => set({ currentView: view }),

  selectedProject: null,
  setSelectedProject: (projectId) => set({ selectedProject: projectId }),

  terminalHistory: [],
  addToHistory: (command) =>
    set((state) => ({
      terminalHistory: [...state.terminalHistory, command].slice(-50), // Keep last 50
    })),

  wsConnected: false,
  setWsConnected: (connected) => set({ wsConnected: connected }),

  isMockMode: true, // Default to mock until backend confirms real mode
  setMockMode: (isMock) => set({ isMockMode: isMock }),
}));
