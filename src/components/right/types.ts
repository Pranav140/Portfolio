export type EventType = "http" | "db" | "cache" | "ai" | "infra" | "error" | "metrics";

export interface TelemetryEvent {
  id:        string;
  ts:        string;
  projectId: string | null;
  service:   string;
  type:      EventType;
  method:    string;
  route:     string;
  status:    number;
  latency:   number;
  label:     string;
}

export interface LiveMetrics {
  uptime:     number;   // seconds
  requests:   number;
  deployedAt: string;
  mockMode:   boolean;
  memMb:      number;
}

// Visual config per event type
export const EVENT_CONFIG: Record<string, { color: string; icon: string; label: string }> = {
  http:    { color: "var(--accent)",  icon: "→",  label: "HTTP"    },
  db:      { color: "var(--warn)",    icon: "◆",  label: "DB"      },
  cache:   { color: "#4a90d9",        icon: "◉",  label: "Cache"   },
  ai:      { color: "#a78bfa",        icon: "✦",  label: "AI"      },
  infra:   { color: "var(--muted)",   icon: "⬡",  label: "Infra"   },
  error:   { color: "var(--danger)",  icon: "✕",  label: "Error"   },
  metrics: { color: "var(--muted)",   icon: "⟳",  label: "Metrics" },
};

export const STATUS_COLOR: Record<number, string> = {
  200: "var(--accent)",
  201: "var(--accent)",
  202: "var(--accent)",
  400: "var(--warn)",
  401: "var(--warn)",
  403: "var(--warn)",
  404: "var(--muted)",
  500: "var(--danger)",
  503: "var(--danger)",
};
