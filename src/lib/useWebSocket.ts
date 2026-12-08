/**
 * useWebSocket.ts
 *
 * Manages a single WebSocket connection to the backend.
 * - Automatic reconnect with exponential back-off (max 30 s)
 * - Falls back to replaying local scenario data when the socket fails
 * - Sends { action: "startScenario", projectId } when activeProject changes
 * - Pulses matching skill/arch nodes in the Zustand store for each event
 */

"use client";

import { useEffect, useRef, useCallback } from "react";
import { useStore } from "@/store/useStore";
import type { TelemetryEvent, LiveMetrics } from "@/components/right/types";

// Local fallback data — replayed when WebSocket is unavailable
import repolensScenario from "../../server/scenarios/repolens.json";
import umsScenario      from "../../server/scenarios/ums.json";
import idleScenario     from "../../server/scenarios/idle.json";

const FALLBACK_SCENARIOS: Record<string, typeof repolensScenario> = {
  repolens: repolensScenario as any,
  ums:      umsScenario      as any,
  idle:     idleScenario     as any,
};

const WS_URL       = process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:8080";
const MAX_BACKOFF  = 30_000;
const PULSE_DURATION = 1_200; // ms a node stays pulsed

interface UseWebSocketOptions {
  onEvent:   (e: TelemetryEvent) => void;
  onMetrics: (m: LiveMetrics)    => void;
}

export function useWebSocket({ onEvent, onMetrics }: UseWebSocketOptions) {
  const wsRef        = useRef<WebSocket | null>(null);
  const backoffRef   = useRef(1_000);
  const reconnectRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fallbackRef  = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef   = useRef(true);
  const eidRef       = useRef(0);

  const setWsConnected = useStore((s) => s.setWsConnected);
  const setMockMode    = useStore((s) => s.setMockMode);
  const pulseNode      = useStore((s) => s.pulseNode);
  const clearPulse     = useStore((s) => s.clearPulse);
  const activeProject  = useStore((s) => s.activeProject);

  // ── pulse a node for PULSE_DURATION ms ───────────────────────────────────
  const triggerPulse = useCallback((nodeId: string) => {
    pulseNode(nodeId);
    setTimeout(() => clearPulse(nodeId), PULSE_DURATION);
  }, [pulseNode, clearPulse]);

  // ── handle one wire frame ─────────────────────────────────────────────────
  const handleFrame = useCallback((raw: string) => {
    let frame: any;
    try { frame = JSON.parse(raw); } catch { return; }

    if (frame.type === "init") {
      setMockMode(frame.mockMode ?? false);
      return;
    }

    if (frame.type === "metrics") {
      onMetrics({
        uptime:     frame.uptime,
        requests:   frame.requests,
        deployedAt: frame.deployedAt,
        mockMode:   frame.mockMode,
        memMb:      frame.memMb,
      });
      return;
    }

    // Telemetry event
    const evt: TelemetryEvent = {
      id:        frame.id ?? `loc-${eidRef.current++}`,
      ts:        frame.ts ?? new Date().toISOString(),
      projectId: frame.projectId ?? null,
      service:   frame.service ?? "express",
      type:      frame.type,
      method:    frame.method,
      route:     frame.route,
      status:    frame.status,
      latency:   frame.latency,
      label:     frame.label,
    };

    onEvent(evt);
    if (evt.service) triggerPulse(evt.service);
  }, [onEvent, onMetrics, setMockMode, triggerPulse]);

  // ── fallback replay ───────────────────────────────────────────────────────
  const startFallback = useCallback((projectId: string | null) => {
    if (fallbackRef.current) clearTimeout(fallbackRef.current);
    setMockMode(true);

    const scenario = FALLBACK_SCENARIOS[projectId ?? "idle"]
                  ?? FALLBACK_SCENARIOS["idle"];
    if (!scenario) return;

    let i = 0;
    function next() {
      if (!mountedRef.current || i >= scenario.events.length) {
        i = 0; // loop
      }
      const ev = scenario.events[i++];
      handleFrame(JSON.stringify({
        id:        `fb-${eidRef.current++}`,
        ts:        new Date().toISOString(),
        projectId: scenario.projectId,
        ...ev,
      }));
      fallbackRef.current = setTimeout(next, Math.max(ev.delay, 800));
    }
    next();
  }, [handleFrame, setMockMode]);

  // ── connect ───────────────────────────────────────────────────────────────
  const connect = useCallback(() => {
    if (!mountedRef.current) return;
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    let ws: WebSocket;
    try {
      ws = new WebSocket(WS_URL);
    } catch {
      scheduleReconnect(); // eslint-disable-line react-hooks/exhaustive-deps
      return;
    }

    wsRef.current = ws;

    ws.onopen = () => {
      if (!mountedRef.current) { ws.close(); return; }
      backoffRef.current = 1_000;
      setWsConnected(true);
      // Cancel any running fallback
      if (fallbackRef.current) { clearTimeout(fallbackRef.current); fallbackRef.current = null; }
      // Start scenario if project already selected
      const proj = useStore.getState().activeProject;
      if (proj) ws.send(JSON.stringify({ action: "startScenario", projectId: proj }));
    };

    ws.onmessage = (e) => handleFrame(e.data);

    ws.onerror = () => {};   // onclose handles everything

    ws.onclose = () => {
      setWsConnected(false);
      wsRef.current = null;
      if (!mountedRef.current) return;
      startFallback(useStore.getState().activeProject);
      scheduleReconnect(); // eslint-disable-line react-hooks/exhaustive-deps
    };
  }, [handleFrame, setWsConnected, startFallback]);

  function scheduleReconnect() {
    if (!mountedRef.current) return;
    if (reconnectRef.current) clearTimeout(reconnectRef.current);
    reconnectRef.current = setTimeout(() => {
      if (mountedRef.current) connect();
    }, backoffRef.current);
    backoffRef.current = Math.min(backoffRef.current * 2, MAX_BACKOFF);
  }

  // ── mount / unmount ───────────────────────────────────────────────────────
  useEffect(() => {
    mountedRef.current = true;
    connect();
    return () => {
      mountedRef.current = false;
      if (reconnectRef.current) clearTimeout(reconnectRef.current);
      if (fallbackRef.current)  clearTimeout(fallbackRef.current);
      wsRef.current?.close();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── react to project changes ──────────────────────────────────────────────
  useEffect(() => {
    const ws = wsRef.current;
    if (ws?.readyState === WebSocket.OPEN) {
      if (activeProject) {
        ws.send(JSON.stringify({ action: "startScenario", projectId: activeProject }));
      } else {
        ws.send(JSON.stringify({ action: "stopScenario" }));
      }
    }
    // Also update fallback if running
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      startFallback(activeProject);
    }
  }, [activeProject, startFallback]);
}
