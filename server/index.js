/**
 * server/index.js — Mission Control WebSocket + REST backend.
 *
 * Responsibilities:
 *  1. Stream project-specific scenario events over WebSocket
 *  2. Emit genuine live backend metrics (uptime, request count, deploy time)
 *  3. Rate-limit connections with Redis (falls back to in-memory if no REDIS_URL)
 *  4. Serve /api/chat (Gemini, env-gated), /api/projects, /health
 *
 * Scenario files live in /server/scenarios/*.json — replace events[]
 * with real OpenTelemetry traces later without touching this file.
 */

"use strict";

const express  = require("express");
const http     = require("http");
const { WebSocketServer } = require("ws");
const cors     = require("cors");
const dotenv   = require("dotenv");
const path     = require("path");
const fs       = require("fs");

dotenv.config();

// ─── constants ────────────────────────────────────────────────────────────────

const PORT          = Number(process.env.PORT) || 8080;
const IS_MOCK       = !process.env.DATABASE_URL || !process.env.GEMINI_API_KEY;
const DEPLOY_TIME   = new Date().toISOString();
const MAX_CONNS_IP  = 10; // per IP per window
const RATE_WINDOW   = 60_000; // ms

// ─── load scenarios ───────────────────────────────────────────────────────────

function loadScenarios() {
  const dir = path.join(__dirname, "scenarios");
  const out = {};
  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith(".json")) continue;
    const raw  = fs.readFileSync(path.join(dir, file), "utf8");
    const data = JSON.parse(raw);
    const key  = data.projectId ?? "idle";
    out[key]   = data;
  }
  return out;
}

const SCENARIOS = loadScenarios();
console.log("[SCENARIOS] Loaded:", Object.keys(SCENARIOS).join(", "));

// ─── optional Redis rate-limiter ─────────────────────────────────────────────

let redis = null;
if (process.env.REDIS_URL) {
  try {
    const Redis = require("ioredis");
    redis = new Redis(process.env.REDIS_URL, { lazyConnect: true, enableOfflineQueue: false });
    redis.on("error", (e) => console.warn("[REDIS] Rate-limiter unavailable:", e.message));
    console.log("[REDIS] Rate-limiter connected");
  } catch {
    console.warn("[REDIS] ioredis not available, using in-memory fallback");
  }
}

// In-memory fallback rate-limit store: ip → { count, resetAt }
const ipHits = new Map();

async function checkRateLimit(ip) {
  if (redis) {
    const key = `rl:ws:${ip}`;
    const cnt = await redis.incr(key);
    if (cnt === 1) await redis.pexpire(key, RATE_WINDOW);
    return cnt <= MAX_CONNS_IP;
  }
  const now  = Date.now();
  const rec  = ipHits.get(ip) ?? { count: 0, resetAt: now + RATE_WINDOW };
  if (now > rec.resetAt) { rec.count = 0; rec.resetAt = now + RATE_WINDOW; }
  rec.count++;
  ipHits.set(ip, rec);
  return rec.count <= MAX_CONNS_IP;
}

// ─── live metrics ─────────────────────────────────────────────────────────────

let reqCount = 0;

function liveMetrics() {
  return {
    uptime:       Math.floor(process.uptime()),
    requests:     reqCount,
    deployedAt:   DEPLOY_TIME,
    mockMode:     IS_MOCK,
    memMb:        Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
  };
}

// ─── Express app ─────────────────────────────────────────────────────────────

const app    = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());
app.use((_req, _res, next) => { reqCount++; next(); });

// Health — used by Render/Fly/Docker health checks
app.get("/health", (_req, res) => {
  res.json({
    status:  "ok",
    uptime:  Math.floor(process.uptime()),
    requests: reqCount,
    deployedAt: DEPLOY_TIME,
    mockMode: IS_MOCK,
    services: {
      database: !!process.env.DATABASE_URL,
      redis:    !!redis,
      gemini:  !!process.env.GEMINI_API_KEY,
    },
  });
});

// Projects list (matches the structure clients curl)
app.get("/api/projects", (_req, res) => {
  res.json({
    projects: Object.values(SCENARIOS)
      .filter((s) => s.projectId)
      .map((s) => ({ id: s.projectId, name: s.name })),
  });
});

// Gemini chat (env-gated — returns clear error when key missing)
app.post("/api/chat", async (req, res) => {
  const { message } = req.body ?? {};
  if (!message) return res.status(400).json({ error: "message required" });

  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({
      error:   "AI is offline in this build",
      message: "Set GEMINI_API_KEY in .env to enable AI features",
    });
  }

  try {
    const { GoogleGenerativeAI } = require("@google/generative-ai");
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const result   = await model.generateContent(message);
    const response = await result.response;
    res.json({ response: response.text() });
  } catch (err) {
    console.error("[GEMINI]", err);
    res.status(500).json({ error: "AI request failed", message: String(err) });
  }
});

// ─── WebSocket server ─────────────────────────────────────────────────────────

const wss = new WebSocketServer({ server });

/** send a JSON frame, ignore if socket already closed */
function send(ws, payload) {
  if (ws.readyState !== ws.OPEN) return;
  try { ws.send(JSON.stringify(payload)); } catch { /* ignore */ }
}

// Shared event id counter (monotonic for the lifetime of this process)
let eid = 0;

/** Build a wire event from a scenario event entry */
function wireEvent(raw, projectId) {
  return {
    id:        `e${++eid}`,
    ts:        new Date().toISOString(),
    projectId: projectId ?? null,
    service:   raw.service,
    type:      raw.type,
    method:    raw.method,
    route:     raw.route,
    status:    raw.status,
    latency:   raw.latency,
    label:     raw.label,
  };
}

/** Play a scenario once, emitting events with correct delays */
async function playScenario(ws, scenario) {
  for (const raw of scenario.events) {
    if (ws.readyState !== ws.OPEN) return;
    if (raw.delay > 0) await sleep(raw.delay);
    if (ws.readyState !== ws.OPEN) return;
    send(ws, wireEvent(raw, scenario.projectId));
  }
}

/** Continuously emit idle + metrics heartbeats */
async function idleLoop(ws) {
  const idle = SCENARIOS["idle"] ?? SCENARIOS[null];

  while (ws.readyState === ws.OPEN) {
    // Live metrics ping every 5 s
    send(ws, { id: `e${++eid}`, ts: new Date().toISOString(), type: "metrics", ...liveMetrics() });

    // Idle scenario events (health checks etc.)
    if (idle) {
      for (const raw of idle.events) {
        if (ws.readyState !== ws.OPEN) return;
        if (raw.delay > 0) await sleep(raw.delay);
        if (ws.readyState !== ws.OPEN) return;
        send(ws, wireEvent(raw, null));
      }
    } else {
      await sleep(8000);
    }
  }
}

wss.on("connection", async (ws, req) => {
  const ip = req.socket.remoteAddress ?? "unknown";

  // Rate limit
  const allowed = await checkRateLimit(ip).catch(() => true);
  if (!allowed) {
    send(ws, { type: "error", message: "Rate limit exceeded. Try again later." });
    ws.close(1008, "Rate limit");
    return;
  }

  console.log(`[WS] +1 client (${ip})  total=${wss.clients.size}`);

  // Init handshake — tells client which mode we're in
  send(ws, {
    type:     "init",
    mockMode: IS_MOCK,
    message:  `Connected — ${IS_MOCK ? "simulated telemetry" : "live telemetry"}`,
    metrics:  liveMetrics(),
  });

  // State per connection
  let currentScenarioId = null;
  let scenarioAbort     = { cancelled: false };

  // Client can send { action: "startScenario", projectId: "ums" }
  ws.on("message", async (raw) => {
    let msg;
    try { msg = JSON.parse(String(raw)); } catch { return; }

    if (msg.action === "startScenario") {
      const scenario = SCENARIOS[msg.projectId];
      if (!scenario) return;

      // Cancel any running scenario
      scenarioAbort.cancelled = true;
      scenarioAbort = { cancelled: false };
      currentScenarioId = msg.projectId;

      const token = scenarioAbort;
      console.log(`[WS] Starting scenario: ${msg.projectId}`);

      for (const raw of scenario.events) {
        if (token.cancelled || ws.readyState !== ws.OPEN) break;
        if (raw.delay > 0) await sleep(raw.delay);
        if (token.cancelled || ws.readyState !== ws.OPEN) break;
        send(ws, wireEvent(raw, scenario.projectId));
      }
    }

    if (msg.action === "stopScenario") {
      scenarioAbort.cancelled = true;
      currentScenarioId = null;
    }
  });

  // Start idle loop (runs in background)
  idleLoop(ws).catch(() => {});

  ws.on("close", () => {
    scenarioAbort.cancelled = true;
    console.log(`[WS] -1 client (${ip})  total=${wss.clients.size}`);
  });

  ws.on("error", (e) => console.error(`[WS] Error (${ip}):`, e.message));
});

// Contact message endpoint (Prisma + Redis rate-limit)
app.post("/api/contact", async (req, res) => {
  const { name, email, message } = req.body ?? {};

  // Validate
  if (!name?.trim() || !email?.trim() || !message?.trim()) {
    return res.status(400).json({ error: "name, email, and message are required" });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "invalid email address" });
  }
  if (message.trim().length > 2000) {
    return res.status(400).json({ error: "message must be under 2000 characters" });
  }

  // Rate-limit: 3 messages per IP per hour
  const ip = req.socket?.remoteAddress ?? "unknown";
  if (redis) {
    try {
      const key = `rl:contact:${ip}`;
      const cnt = await redis.incr(key);
      if (cnt === 1) await redis.pexpire(key, 3_600_000);
      if (cnt > 3) {
        return res.status(429).json({ error: "Too many messages. Try again in an hour." });
      }
    } catch { /* Redis down — allow through */ }
  }

  // Persist via Prisma (env-gated)
  if (process.env.DATABASE_URL) {
    try {
      const { PrismaClient } = require("@prisma/client");
      const prisma = new PrismaClient();
      await prisma.contactMessage.create({
        data: { name: name.trim(), email: email.trim(), message: message.trim(), ip },
      });
      await prisma.$disconnect();
    } catch (err) {
      console.error("[CONTACT] Prisma error:", err);
      // Don't surface DB errors to the client — log and continue
    }
  } else {
    console.log(`[CONTACT] (no DB) ${name} <${email}>: ${message.slice(0, 60)}…`);
  }

  res.json({ ok: true, message: "Message received. I'll get back to you soon." });
});



server.listen(PORT, () => {
  console.log(`[SERVER] http://localhost:${PORT}  ws://localhost:${PORT}`);
  console.log(`[SERVER] Mode: ${IS_MOCK ? "MOCK (simulated telemetry)" : "REAL"}`);
});

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
