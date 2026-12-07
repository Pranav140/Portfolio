"use client";

import { useStore, View } from "@/store/useStore";

const views: { id: View; label: string }[] = [
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

export default function TopBar() {
  const { currentView, setCurrentView } = useStore();

  return (
    <header
      className="h-12 bg-panel border-b border-line flex items-center px-4 gap-6"
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="font-display text-accent font-semibold tracking-wide">
        MISSION CONTROL
      </div>
      <nav className="flex gap-1">
        {views.map((view) => (
          <button
            key={view.id}
            onClick={() => setCurrentView(view.id)}
            className={`px-3 py-1 text-sm transition-colors rounded ${
              currentView === view.id
                ? "bg-line text-accent active-glow"
                : "text-muted hover:text-text hover:bg-line/50"
            }`}
            aria-current={currentView === view.id ? "page" : undefined}
          >
            {view.label}
          </button>
        ))}
      </nav>
    </header>
  );
}
