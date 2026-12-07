"use client";

import { useEffect, useState, useRef } from "react";
import { useStore } from "@/store/useStore";

interface TelemetryEvent {
  id: string;
  timestamp: string;
  type: "http" | "db" | "cache" | "queue" | "error";
  message: string;
  meta?: Record<string, any>;
}

export default function RightPane() {
  const { wsConnected, setWsConnected, isMockMode, setMockMode } = useStore();
  const [events, setEvents] = useState<TelemetryEvent[]>([]);
  const wsRef = useRef<WebSocket | null>(null);
  const eventsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Connect to WebSocket backend
    const ws = new WebSocket("ws://localhost:8080");

    ws.onopen = () => {
      setWsConnected(true);
      console.log("[WS] Connected to backend");
    };

    ws.onmessage = (msg) => {
      try {
        const data = JSON.parse(msg.data);

        // Check if backend is in mock mode
        if (data.type === "init") {
          setMockMode(data.mockMode || false);
          return;
        }

        // Add telemetry event
        if (data.type && data.message) {
          setEvents((prev) => [...prev.slice(-99), data]); // Keep last 100
        }
      } catch (err) {
        console.error("[WS] Parse error:", err);
      }
    };

    ws.onerror = (err) => {
      console.error("[WS] Error:", err);
      setWsConnected(false);
    };

    ws.onclose = () => {
      setWsConnected(false);
      console.log("[WS] Disconnected");
    };

    wsRef.current = ws;

    return () => {
      ws.close();
    };
  }, [setWsConnected, setMockMode]);

  // Auto-scroll to bottom
  useEffect(() => {
    eventsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [events]);

  const getEventColor = (type: TelemetryEvent["type"]) => {
    switch (type) {
      case "http":
        return "text-accent";
      case "db":
        return "text-warn";
      case "cache":
        return "text-text";
      case "queue":
        return "text-muted";
      case "error":
        return "text-danger";
      default:
        return "text-text";
    }
  };

  const getEventIcon = (type: TelemetryEvent["type"]) => {
    switch (type) {
      case "http":
        return "→";
      case "db":
        return "◆";
      case "cache":
        return "◉";
      case "queue":
        return "⚡";
      case "error":
        return "✕";
      default:
        return "▪";
    }
  };

  return (
    <div className="w-1/4 bg-panel flex flex-col" role="region" aria-label="Backend telemetry">
      {/* Header */}
      <div className="p-3 border-b border-line flex items-center justify-between">
        <div className="text-xs font-display">
          Backend Events
          {isMockMode && (
            <span className="ml-2 text-[10px] text-muted px-1.5 py-0.5 border border-line rounded">
              Simulated
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <div
            className={`w-2 h-2 rounded-full ${wsConnected ? "bg-accent" : "bg-danger"}`}
            aria-label={wsConnected ? "Connected" : "Disconnected"}
          />
          <span className="text-[10px] text-muted">
            {wsConnected ? "LIVE" : "OFFLINE"}
          </span>
        </div>
      </div>

      {/* Event stream */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1 text-xs">
        {events.length === 0 && (
          <div className="text-muted text-center mt-8">
            {wsConnected ? "Waiting for events..." : "Connect backend to see telemetry"}
          </div>
        )}
        {events.map((event) => (
          <div
            key={event.id}
            className="p-2 bg-bg border border-line rounded hover:border-accent/50 transition-colors"
          >
            <div className="flex items-start gap-2">
              <span className={`${getEventColor(event.type)} font-bold`}>
                {getEventIcon(event.type)}
              </span>
              <div className="flex-1">
                <div className={`${getEventColor(event.type)} font-mono`}>
                  {event.message}
                </div>
                {event.meta && (
                  <div className="text-muted text-[10px] mt-1">
                    {JSON.stringify(event.meta, null, 0)}
                  </div>
                )}
                <div className="text-muted text-[10px] mt-1">
                  {new Date(event.timestamp).toLocaleTimeString()}
                </div>
              </div>
            </div>
          </div>
        ))}
        <div ref={eventsEndRef} />
      </div>

      {/* Footer info */}
      {isMockMode && (
        <div className="p-2 border-t border-line text-[10px] text-muted">
          <div>
            Simulated telemetry based on real project architectures. Set DATABASE_URL, REDIS_URL,
            and GEMINI_API_KEY in .env for live mode.
          </div>
        </div>
      )}
    </div>
  );
}
