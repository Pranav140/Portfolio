"use client";

/**
 * UMSDemo.tsx — Animated demo for the User Management System.
 *
 * Shows a live request trace through the real UMS architecture:
 *   POST /auth/login → JWT middleware → RBAC check → Prisma query
 *   → Redis cache hit/miss → Gemini analytics → 200 response
 *
 * Each step animates in with timing that matches realistic latency numbers.
 * Loops continuously with a slight pause between runs.
 */

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

// ── request trace steps ───────────────────────────────────────────────────────

interface Step {
  label:    string;
  service:  string;
  detail:   string;
  latency:  number;   // ms shown in the UI
  delay:    number;   // ms before this step animates in
  color:    string;
}

const LOGIN_TRACE: Step[] = [
  { label: "POST /auth/login",          service: "API Gateway",   detail: "Body: { email, password }",             latency:  2,  delay: 0,    color: "#3ee6c4" },
  { label: "Validate JWT secret",        service: "Auth Middleware",detail: "HS256 · access=15m · refresh=7d",      latency: 11,  delay: 400,  color: "#ffb454" },
  { label: "RBAC permission check",      service: "RBAC Layer",    detail: "role=admin → scope=[read,write,delete]", latency: 4,   delay: 850,  color: "#ffb454" },
  { label: "SELECT user WHERE email",    service: "Prisma ORM",    detail: "PostgreSQL · compound index hit",        latency: 18,  delay: 1300, color: "#ff5c7a" },
  { label: "Cache lookup: user:4f2a",    service: "Redis",         detail: "HIT — TTL 240s remaining",              latency: 1,   delay: 1750, color: "#3ee6c4" },
  { label: "Analytics: login_event",     service: "Gemini API",    detail: "Anomaly score: 0.02 (normal)",          latency: 142, delay: 2200, color: "#7d8b9a" },
  { label: "Set-Cookie: refresh_token",  service: "Response",      detail: "HttpOnly · Secure · SameSite=Strict",   latency: 1,   delay: 2700, color: "#3ee6c4" },
  { label: "200 OK",                     service: "API Gateway",   detail: "Total: 179ms",                          latency: 179, delay: 3100, color: "#3ee6c4" },
];

const DASHBOARD_TRACE: Step[] = [
  { label: "GET /api/users?page=1",     service: "API Gateway",   detail: "Authorization: Bearer <jwt>",           latency: 2,   delay: 0,    color: "#3ee6c4" },
  { label: "Verify token signature",    service: "Auth Middleware",detail: "JWT valid · exp in 8m",                 latency: 3,   delay: 350,  color: "#ffb454" },
  { label: "RBAC: users:read",          service: "RBAC Layer",    detail: "✓ Permission granted",                  latency: 2,   delay: 650,  color: "#3ee6c4" },
  { label: "Cache lookup: users:list",  service: "Redis",         detail: "MISS — fetching from DB",               latency: 1,   delay: 1000, color: "#ff5c7a" },
  { label: "SELECT users LIMIT 20",     service: "Prisma ORM",    detail: "195ms → 86ms after index (P95)",         latency: 86,  delay: 1400, color: "#ff5c7a" },
  { label: "Cache SET: users:list",     service: "Redis",         detail: "TTL: 120s",                             latency: 1,   delay: 1900, color: "#3ee6c4" },
  { label: "200 OK — 20 records",       service: "API Gateway",   detail: "Total: 95ms",                           latency: 95,  delay: 2300, color: "#3ee6c4" },
];

const TRACES = [LOGIN_TRACE, DASHBOARD_TRACE];
const TRACE_LABELS = ["POST /auth/login", "GET /api/users"];

function serviceIcon(s: string) {
  if (s.includes("Prisma"))   return "🗄";
  if (s.includes("Redis"))    return "⚡";
  if (s.includes("Gemini"))   return "✨";
  if (s.includes("RBAC"))     return "🔒";
  if (s.includes("Auth"))     return "🔑";
  if (s.includes("Response")) return "📤";
  return "→";
}

export default function UMSDemo() {
  const shouldReduce = useReducedMotion();
  const [traceIndex, setTraceIndex] = useState(0);
  const [visibleSteps, setVisibleSteps] = useState(0);
  const [done, setDone] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  function clear() { timers.current.forEach(clearTimeout); timers.current = []; }

  function run(tIdx: number) {
    clear();
    setVisibleSteps(0);
    setDone(false);
    const trace = TRACES[tIdx];

    if (shouldReduce) {
      setVisibleSteps(trace.length);
      setDone(true);
      return;
    }

    trace.forEach((step, i) => {
      timers.current.push(setTimeout(() => {
        setVisibleSteps(i + 1);
        if (i === trace.length - 1) {
          timers.current.push(setTimeout(() => {
            setDone(true);
            const nextIdx = (tIdx + 1) % TRACES.length;
            timers.current.push(setTimeout(() => {
              setTraceIndex(nextIdx);
              run(nextIdx);
            }, 2000));
          }, 400));
        }
      }, step.delay));
    });
  }

  useEffect(() => { run(0); return clear; }, []);

  const trace = TRACES[traceIndex];

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "var(--bg)",
        display: "flex",
        flexDirection: "column",
        fontFamily: "var(--font-jetbrains), monospace",
        overflow: "hidden",
      }}
    >
      {/* ── header ── */}
      <div style={{ padding: "8px 12px", borderBottom: "1px solid var(--line)", display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
        <div style={{ display: "flex", gap: 1 }}>
          {TRACES.map((_, i) => (
            <div
              key={i}
              style={{
                padding: "2px 8px",
                fontSize: 9,
                borderRadius: 3,
                background: traceIndex === i ? "var(--line)" : "transparent",
                color: traceIndex === i ? "var(--accent)" : "var(--muted)",
                border: "1px solid",
                borderColor: traceIndex === i ? "var(--accent)" : "var(--line)",
                cursor: "default",
              }}
            >
              {TRACE_LABELS[i]}
            </div>
          ))}
        </div>
        <div style={{ marginLeft: "auto", fontSize: 9, color: done ? "var(--accent)" : "var(--muted)" }}>
          {done ? "✓ complete" : "⠿ tracing…"}
        </div>
      </div>

      {/* ── trace steps ── */}
      <div style={{ flex: 1, overflowY: "auto", padding: "6px 0" }}>
        {trace.slice(0, visibleSteps).map((step, i) => (
          <motion.div
            key={`${traceIndex}-${i}`}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2 }}
            style={{
              display: "flex",
              gap: 8,
              padding: "5px 12px",
              alignItems: "flex-start",
              borderLeft: `2px solid ${step.color}30`,
              marginLeft: 12,
              marginBottom: 2,
            }}
          >
            {/* connector dot */}
            <div style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: step.color,
              marginTop: 3,
              flexShrink: 0,
              boxShadow: `0 0 6px ${step.color}`,
            }} />

            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 6, flexWrap: "wrap" }}>
                <span style={{ fontSize: 11, color: "var(--text)", fontWeight: 500 }}>
                  {step.label}
                </span>
                <span style={{ fontSize: 9, color: "var(--muted)", background: "var(--line)", borderRadius: 3, padding: "0 5px" }}>
                  {serviceIcon(step.service)} {step.service}
                </span>
                <span style={{ fontSize: 9, color: step.color, marginLeft: "auto" }}>
                  {step.latency}ms
                </span>
              </div>
              <div style={{ fontSize: 9, color: "var(--muted)", marginTop: 1, opacity: 0.8 }}>
                {step.detail}
              </div>
            </div>
          </motion.div>
        ))}

        {/* timing bar */}
        <AnimatePresence>
          {done && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              style={{ margin: "8px 12px 4px", padding: "6px 10px", border: "1px solid var(--line)", borderRadius: 5 }}
            >
              <div style={{ fontSize: 9, color: "var(--muted)", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.1em" }}>
                Latency breakdown
              </div>
              <div style={{ display: "flex", height: 10, borderRadius: 3, overflow: "hidden", gap: 1 }}>
                {trace.map((s, i) => (
                  <motion.div
                    key={i}
                    title={`${s.service}: ${s.latency}ms`}
                    style={{
                      background: s.color,
                      flex: s.latency,
                      minWidth: 2,
                      opacity: 0.8,
                    }}
                    initial={{ scaleX: 0, transformOrigin: "left" }}
                    animate={{ scaleX: 1 }}
                    transition={{ delay: i * 0.05, duration: 0.3 }}
                  />
                ))}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 3, fontSize: 8, color: "var(--muted)" }}>
                <span>0ms</span>
                <span style={{ color: "var(--accent)" }}>
                  total: {trace.reduce((a, s) => a + s.latency, 0)}ms
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
