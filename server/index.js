const express = require("express");
const { WebSocketServer } = require("ws");
const cors = require("cors");
const http = require("http");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

app.use(cors());
app.use(express.json());

// Check if running in mock mode (no env vars)
const isMockMode =
  !process.env.DATABASE_URL || !process.env.REDIS_URL || !process.env.GEMINI_API_KEY;

console.log(
  `[SERVER] Starting in ${isMockMode ? "MOCK" : "REAL"} mode`
);

// Mock telemetry generator
let eventId = 0;
const mockEvents = [
  {
    type: "http",
    templates: [
      "GET /api/users - 200 OK (45ms)",
      "POST /api/auth/login - 200 OK (120ms)",
      "GET /api/projects - 200 OK (32ms)",
      "GET /api/analytics - 200 OK (88ms)",
      "PUT /api/users/123 - 200 OK (67ms)",
    ],
  },
  {
    type: "db",
    templates: [
      "SELECT * FROM users WHERE id = $1 (8ms)",
      "INSERT INTO sessions (user_id, token) VALUES ($1, $2) (12ms)",
      "UPDATE users SET last_login = NOW() WHERE id = $1 (5ms)",
      "SELECT COUNT(*) FROM projects (3ms)",
    ],
  },
  {
    type: "cache",
    templates: [
      "Redis GET user:123 - HIT (2ms)",
      "Redis SET session:abc123 TTL 3600 (1ms)",
      "Redis GET projects:list - MISS (1ms)",
      "Redis INCR api:requests (1ms)",
    ],
  },
  {
    type: "queue",
    templates: [
      "Job enqueued: send-email (priority: normal)",
      "Job completed: generate-report (duration: 3.2s)",
      "Job enqueued: process-upload (priority: high)",
    ],
  },
  {
    type: "error",
    templates: [
      "Validation error: email required",
      "Retry failed: external API timeout",
    ],
  },
];

function generateMockEvent() {
  const category = mockEvents[Math.floor(Math.random() * mockEvents.length)];
  const template =
    category.templates[Math.floor(Math.random() * category.templates.length)];

  return {
    id: `evt-${eventId++}`,
    timestamp: new Date().toISOString(),
    type: category.type,
    message: template,
    meta:
      Math.random() > 0.7
        ? {
            userId: Math.floor(Math.random() * 1000),
            source: "RepoLens",
          }
        : undefined,
  };
}

// WebSocket connection handler
wss.on("connection", (ws) => {
  console.log("[WS] Client connected");

  // Send init message with mode
  ws.send(
    JSON.stringify({
      type: "init",
      mockMode: isMockMode,
      message: `Connected to backend (${isMockMode ? "mock" : "real"} mode)`,
    })
  );

  // Start streaming telemetry
  const interval = setInterval(() => {
    if (ws.readyState === ws.OPEN) {
      if (isMockMode) {
        // Generate mock events
        const event = generateMockEvent();
        ws.send(JSON.stringify(event));
      } else {
        // TODO: Real telemetry from Prisma/Redis/Gemini
        ws.send(
          JSON.stringify({
            id: `evt-${eventId++}`,
            timestamp: new Date().toISOString(),
            type: "http",
            message: "Real telemetry not yet implemented",
          })
        );
      }
    }
  }, 2000 + Math.random() * 3000); // Random interval 2-5s

  ws.on("close", () => {
    console.log("[WS] Client disconnected");
    clearInterval(interval);
  });
});

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    mode: isMockMode ? "mock" : "real",
    uptime: process.uptime(),
  });
});

// Gemini chat endpoint (env-gated)
app.post("/api/chat", async (req, res) => {
  const { message } = req.body;

  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({
      error: "AI is offline in this build",
      message:
        "Set GEMINI_API_KEY in .env to enable AI features",
    });
  }

  try {
    // TODO: Real Gemini integration
    res.json({
      response:
        "Gemini integration coming soon. This is a placeholder response.",
    });
  } catch (error) {
    console.error("[GEMINI] Error:", error);
    res.status(500).json({
      error: "AI request failed",
      message: error.message,
    });
  }
});

const PORT = process.env.PORT || 8080;
server.listen(PORT, () => {
  console.log(`[SERVER] Listening on http://localhost:${PORT}`);
  console.log(`[WS] WebSocket on ws://localhost:${PORT}`);
  if (isMockMode) {
    console.log(
      "[INFO] Running in mock mode. Set DATABASE_URL, REDIS_URL, and GEMINI_API_KEY in .env for real mode."
    );
  }
});
