"use client";

/**
 * ThreeBackground.tsx — React Three Fiber background layer.
 *
 * - Faint perspective grid + slow floating accent-colored particles
 * - Soft "bloom" faked with additive blending and two particle sizes
 *   (avoids the heavy @react-three/postprocessing dependency)
 * - Low-power WebGL context, capped DPR, no antialias
 * - Pauses the render loop when the tab is hidden
 * - Disabled under prefers-reduced-motion and saveData connections
 * - Lazy-loaded by page.tsx to keep the initial bundle small
 *
 * The scene is built imperatively (no R3F JSX intrinsics) so it
 * type-checks cleanly under React 19.
 */

import { useEffect, useRef, useMemo, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

const PARTICLE_COUNT = 260;

// ── imperative scene: grid + particles ────────────────────────────────────────

function Scene() {
  const { scene } = useThree();
  const pointsRef = useRef<THREE.Points | null>(null);

  // Build everything once
  const objects = useMemo(() => {
    // ── grid ──
    const grid = new THREE.GridHelper(
      50,
      50,
      new THREE.Color("#1c2430"),
      new THREE.Color("#10151c")
    );
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.35;
    grid.position.y = -8;

    // ── particles ──
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 40;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 40;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color:      new THREE.Color("#3ee6c4"),
      size:       0.12,
      sizeAttenuation: true,
      transparent: true,
      opacity:    0.5,
      depthWrite: false,
      blending:   THREE.AdditiveBlending, // cheap bloom feel
    });

    const points = new THREE.Points(geometry, material);

    return { grid, points, geometry, material };
  }, []);

  // Add to scene on mount, dispose on unmount
  useEffect(() => {
    scene.add(objects.grid);
    scene.add(objects.points);
    pointsRef.current = objects.points;
    return () => {
      scene.remove(objects.grid);
      scene.remove(objects.points);
      objects.geometry.dispose();
      objects.material.dispose();
      objects.grid.geometry.dispose();
      (objects.grid.material as THREE.Material).dispose();
    };
  }, [scene, objects]);

  // Slow drift — negligible CPU cost
  useFrame((state) => {
    const points = pointsRef.current;
    if (!points) return;
    const t = state.clock.getElapsedTime();
    points.rotation.y = t * 0.01;
    points.position.y = Math.sin(t * 0.08) * 0.6;
  });

  return null;
}

// ── main component ───────────────────────────────────────────────────────────

export default function ThreeBackground() {
  const [enabled, setEnabled] = useState(false); // off until checks pass
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    // Reduced motion → no 3D
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Save-data / low-power connections → no 3D
    if ("connection" in navigator) {
      const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
      if (conn?.saveData) return;
    }

    setEnabled(true);

    // Pause render loop when tab hidden
    const onVisibility = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 0,
      }}
    >
      <Canvas
        camera={{ position: [0, 2, 12], fov: 55 }}
        dpr={[1, 1.5]}
        frameloop={visible ? "always" : "never"}
        gl={{
          alpha: true,
          antialias: false,
          powerPreference: "low-power",
        }}
      >
        <Scene />
      </Canvas>
    </div>
  );
}
