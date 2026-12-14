"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import TopBar from "@/components/TopBar";
import MobileView from "@/components/MobileView";
import CommandPalette from "@/components/CommandPalette";
import ResizeHandle from "@/components/ResizeHandle";
import { useStore } from "@/store/useStore";

const CenterPane      = dynamic(() => import("@/components/CenterPane"),      { ssr: false });
const RightPane       = dynamic(() => import("@/components/RightPane"),       { ssr: false });
const ThreeBackground = dynamic(() => import("@/components/ThreeBackground"), { ssr: false });
const BootAnimation   = dynamic(() => import("@/components/BootAnimation"),   { ssr: false });

const RIGHT_MIN     = 160;
const RIGHT_MAX     = 520;
const RIGHT_DEFAULT = 280;

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export default function Home() {
  const [isMobile,   setIsMobile]   = useState(false);
  const [showBoot,   setShowBoot]   = useState(false);
  const [rightOpen,  setRightOpen]  = useState(true);
  const [rightWidth, setRightWidth] = useState(RIGHT_DEFAULT);
  const crtEffect = useStore((s) => s.crtEffect);

  useEffect(() => {
    const check = () => {
      let forceDesktop = false;
      try { forceDesktop = sessionStorage.getItem("force-desktop") === "1"; } catch {}
      if (window.location.search.includes("full=1")) {
        forceDesktop = true;
        try { sessionStorage.setItem("force-desktop", "1"); } catch {}
      }
      setIsMobile(window.innerWidth < 900 && !forceDesktop);
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    try {
      if (!sessionStorage.getItem("mc-booted")) setShowBoot(true);
    } catch {}
  }, []);

  const onRightDelta = useCallback((dx: number) => {
    setRightWidth((w) => clamp(w - dx, RIGHT_MIN, RIGHT_MAX));
  }, []);

  if (isMobile) return <MobileView />;

  return (
    <>
      {showBoot && (
        <BootAnimation onComplete={() => {
          try { sessionStorage.setItem("mc-booted", "1"); } catch {}
          setShowBoot(false);
        }} />
      )}

      <ThreeBackground />
      <CommandPalette />

      <div
        className={crtEffect ? "crt-effect" : ""}
        style={{ height: "100vh", width: "100vw", display: "flex", flexDirection: "column", overflow: "hidden", position: "relative", zIndex: 1 }}
      >
        <TopBar
          rightOpen={rightOpen}
          onToggleRight={() => setRightOpen((v) => !v)}
        />

        <div style={{ flex: 1, display: "flex", overflow: "hidden", minHeight: 0 }}>

          {/* CENTER — takes all space */}
          <Suspense fallback={<div style={{ flex: 1, background: "var(--bg)" }} />}>
            <CenterPane />
          </Suspense>

          {/* RIGHT RESIZE HANDLE */}
          {rightOpen && <ResizeHandle onDelta={onRightDelta} />}

          {/* RIGHT PANE — telemetry, collapsible + resizable */}
          <AnimatePresence initial={false}>
            {rightOpen && (
              <motion.div
                key="right"
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: rightWidth, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.22, ease: "easeInOut" }}
                style={{ flexShrink: 0, height: "100%", overflow: "hidden" }}
              >
                <Suspense fallback={<div style={{ width: "100%", height: "100%", background: "var(--panel)" }} />}>
                  <RightPane />
                </Suspense>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </div>
    </>
  );
}
