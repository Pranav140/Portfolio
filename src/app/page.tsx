"use client";

import { useState, useEffect, Suspense } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import TopBar from "@/components/TopBar";
import MobileView from "@/components/MobileView";
import CommandPalette from "@/components/CommandPalette";
import { useStore } from "@/store/useStore";

const LeftPane        = dynamic(() => import("@/components/LeftPane"),        { ssr: false });
const CenterPane      = dynamic(() => import("@/components/CenterPane"),      { ssr: false });
const RightPane       = dynamic(() => import("@/components/RightPane"),       { ssr: false });
const ThreeBackground = dynamic(() => import("@/components/ThreeBackground"), { ssr: false });
const BootAnimation   = dynamic(() => import("@/components/BootAnimation"),   { ssr: false });

export default function Home() {
  const [isMobile, setIsMobile]   = useState(false);
  const [showBoot, setShowBoot]   = useState(false);
  const [leftOpen, setLeftOpen]   = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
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
          leftOpen={leftOpen}
          rightOpen={rightOpen}
          onToggleLeft={() => setLeftOpen((v) => !v)}
          onToggleRight={() => setRightOpen((v) => !v)}
        />

        <div style={{ flex: 1, display: "flex", overflow: "hidden", minHeight: 0 }}>

          {/* LEFT PANE — collapsible */}
          <AnimatePresence initial={false}>
            {leftOpen && (
              <motion.div
                key="left"
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: "clamp(240px, 24vw, 320px)", opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
                style={{ overflow: "hidden", flexShrink: 0, height: "100%" }}
              >
                <Suspense fallback={<div style={{ width: "100%", height: "100%", background: "var(--panel)" }} />}>
                  <LeftPane />
                </Suspense>
              </motion.div>
            )}
          </AnimatePresence>

          {leftOpen && <div style={{ width: 1, background: "var(--line)", flexShrink: 0 }} />}

          {/* CENTER — always visible, takes remaining space */}
          <Suspense fallback={<div style={{ flex: 1, background: "var(--bg)" }} />}>
            <CenterPane />
          </Suspense>

          {rightOpen && <div style={{ width: 1, background: "var(--line)", flexShrink: 0 }} />}

          {/* RIGHT PANE — collapsible */}
          <AnimatePresence initial={false}>
            {rightOpen && (
              <motion.div
                key="right"
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: "clamp(220px, 22vw, 300px)", opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
                style={{ overflow: "hidden", flexShrink: 0, height: "100%" }}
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
