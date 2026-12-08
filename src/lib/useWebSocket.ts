/**
 * useWebSocket.ts
 *
 * Manages a single WebSocket connection to the backend.
 * - Automatic reconnect with exponential back-off (max 30 s)
 * - Falls back to replaying local scenario data when socket fails
 * - Sends { action: "startScenario", projectId } when activeProject changes
 * - Pulses matching arch nodes in Zustand for each event
 */

"use client";

import { useEffect, useRef, useCallback } from "react";
import { useStore } from "@/store/useStore";
import type { TelemetryEvent, LiveMetrics } from "@/components/right/types";

import repolensScenario from "../../server/scenarios/repolens.json";
import umsScenario      from "../../server/scenarios/ums.json";
import idleScenario     from "../../server/scenarios/idle.json";

const FALLBACK: Record<string, unknown> = {
  repolens: repolensScenario,
  ums:      umsScenario,
  idle:     idleScenario,
};

const WS_URL         = process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:8080";
const MAX_BACKOFF    = 30_000;
const PULSE_DURATION = 1_200;

interface Opts {
  onEvent:   (e: TelemetryEvent) => void;
  onMetrics: (m: LiveMetrics)    => void;
}

export function useWebSocket({ onEvent, onMetrics }: Opts) {
  const wsRef        = useRef<WebSocket | null>(null);
  const backoffRef   = useRef(1_000);
  const reconnTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef   = useRef(true);
  const eidRef       = useRef(0);

  const setWsConnected = useStore((s) => s.setWsConnected);
  const setMockMode    = useStore((s) => s.setMockMode);
  const pulseNode      = useStore((s) => s.pulseNode);
  const clearPulse     = useStore((s) => s.clearPulse);
  const activeProject  = useStore((s) => s.activeProject);

  // ── pulse a node briefly ─────────────────────────────────────────────────
  const triggerPulse = useCallback((nodeId: string) => {
    pulseNode(nodeId);
    setTimeout(() => clearPulse(nodeId), PULSE_DURATION);
  }, [pulseNode, clearPulse]);

  // ── parse + dispatch one wire frame ──────────────────────────────────────
  const handleFrame = useCallback((raw: string) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let frame: Record<string, unknown>;
    try { frame = JSON.parse(raw) as Record<string, unknown>; } catch { return; }

    if (frame["type"] === "init") {
      setMockMode((frame["mockMode"] as boolean) ?? false);
      return;
    }
    if (frame["type"] === "metrics") {
      onMetrics({
        uptime:     frame["uptime"]     as number,
        requests:   frame["requests"]   as number,
        deployedAt: frame["deployedAt"] as string,
        mockMode:   frame["mockMode"]   as boolean,
        memMb:      frame["memMb"]      as number,
      });
      return;
    }

    const evt: TelemetryEvent = {
      id:        (frame["id"]        as string)  ?? `loc-${eidRef.current++}`,
      ts:        (frame["ts"]        as string)  ?? new Date().toISOString(),
      projectId: (frame["projectId"] as string)  ?? null,
      service:   (frame["service"]   as string)  ?? "express",
      type:      frame["type"]      as TelemetryEvent["type"],
      method:    frame["method"]    as string,
      route:     frame["route"]     as string,
      status:    frame["status"]    as number,
      latency:   frame["latency"]   as number,
      label:     frame["label"]     as string,
    };
    onEvent(evt);
    if (evt.service) triggerPulse(evt.service);
  }, [onEvent, onMetrics, setMockMode, triggerPulse]);

  // ── local fallback replay (loops scenario JSON) ───────────────────────────
  const startFallback = useCallback((projectId: string | null) => {
    if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
    setMockMode(true);

    const scenario = (FALLBACK[projectId ?? "idle"] ?? FALLBACK["idle"]) as typeof repolensScenario;
    if (!scenario) return;

    let i = 0;
    function next() {
      if (!mountedRef.current) return;
      if (i >= scenario.events.length) i = 0;
      const ev = scenario.events[i++];
      handleFrame(JSON.stringify({
        id:        `fb-${eidRef.current++}`,
        ts:        new Date().toISOString(),
        projectId: scenario.projectId ?? null,
        ...ev,
      }));
      fallbackTimerRef.current = setTimeout(next, Math.max(ev.delay ?? 0, 800));
    }
    next();
  }, [handleFrame, setMockMode]);

  // ── schedule reconnect with back-off ─────────────────────────────────────
  // Defined as a plain function (not callback) so connect can reference it
  // without circular useCallback deps.
  function scheduleReconnect() {
    if (!mountedRef.current) return;
    if (reconnTimerRef.current) clearTimeout(reconnTimerRef.current);
    reconnTimerRef.current = setTimeout(() => {
      if (mountedRef.current) connectRef.current?.();
    }, backoffRef.current);
    backoffRef.current = Math.min(backoffRef.current * 2, MAX_BACKOFF);
  }

  // Store connect in a ref so scheduleReconnect can call it without stale closures
  const connectRef = useRef<(() => void) | null>(null);

  const connect = useCallback(() => {
    if (!mountedRef.current) return;
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    let ws: WebSocket;
    try {
      ws = new WebSocket(WS_URL);
    } catch {
      scheduleReconnect();
      return;
    }

    wsRef.current = ws;

    ws.onopen = () => {
      if (!mountedRef.current) { ws.close(); return; }
      backoffRef.current = 1_000;
      setWsConnected(true);
      if (fallbackTimerRef.current) {
        clearTimeout(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }
      const proj = useStore.getState().activeProject;
      if (proj) ws.send(JSON.stringify({ action: "startScenario", projectId: proj }));
    };

    ws.onmessage = (e) => handleFrame(e.data);
    ws.onerror   = () => { /* onclose handles cleanup */ };
    ws.onclose   = () => {
      setWsConnected(false);
      wsRef.current = null;
      if (!mountedRef.current) return;
      startFallback(useStore.getState().activeProject);
      scheduleReconnect();
    };
  }, [handleFrame, setWsConnected, startFallback]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keep connectRef in sync
  useEffect(() => { connectRef.current = connect; }, [connect]);

  // ── mount / unmount ───────────────────────────────────────────────────────
  useEffect(() => {
    mountedRef.current = true;
    connect();
    return () => {
      mountedRef.current = false;
      if (reconnTimerRef.current)   clearTimeout(reconnTimerRef.current);
      if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
      wsRef.current?.close();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── react to project changes ──────────────────────────────────────────────
  useEffect(() => {
    const ws = wsRef.current;
    if (ws?.readyState === WebSocket.OPEN) {
      if (activeProject) {
        ws.send(JSON.stringify({ action: "startScenario", projectId: activeProject }));
      } else {
        ws.send(JSON.stringify({ action: "stopScenario" }));
      }
    } else {
      // Socket not open — update fallback
      startFallback(activeProject);
    }
  }, [activeProject, startFallback]);
}
