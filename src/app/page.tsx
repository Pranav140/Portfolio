"use client";

import { useState, useEffect, Suspense } from "react";
import dynamic from "next/dynamic";
import TopBar from "@/components/TopBar";
import MobileView from "@/components/MobileView";
import CommandPalette from "@/components/CommandPalette";
import { useStore } from "@/store/useStore";

// Lazy-load heavy components
const LeftPane        = dynamic(() => import("@/components/LeftPane"),        { ssr: false });
const CenterPane      = dynamic(() => import("@/components/CenterPane"),      { ssr: false });
const RightPane       = dynamic(() => import("@/components/RightPane"),       { ssr: false });
const ThreeBackground = dynamic(() => import("@/components/ThreeBackground"), { ssr: false });
const BootAnimation   = dynamic(() => import("@/components/BootAnimation"),   { ssr: false });

export default function Home() {
  const [isMobile, setIsMobile]   = useState(false);
  const [showBoot, setShowBoot]   = useState(false);
  const crtEffect                  = useStore((s) => s.crtEffect);
  const focusedPane                = useStore((s) => s.focusedPane);
  const setFocusedPane             = useStore((s) => s.setFocusedPane);

  // Detect mobile (900px breakpoint)
  useEffect(() => {
    const checkMobile = () => {
      let forceDesktop = false;
      try { forceDesktop = sessionStorage.getItem("force-desktop") === "1"; } catch {}
      if (window.location.search.includes("full=1")) {
        forceDesktop = true;
        try { sessionStorage.setItem("force-desktop", "1"); } catch {}
      }
      setIsMobile(window.innerWidth < 900 && !forceDesktop);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Show boot animation only on first ever visit (not on refresh)
  useEffect(() => {
    try {
      const seen = sessionStorage.getItem("mc-booted");
      if (!seen) setShowBoot(true);
    } catch {}
  }, []);

  const handleBootComplete = () => {
    try { sessionStorage.setItem("mc-booted", "1"); } catch {}
    setShowBoot(false);
  };

  if (isMobile) return <MobileView />;

  return (
    <>
      {/* Boot animation — overlays on top, panes render underneath always */}
      {showBoot && <BootAnimation onComplete={handleBootComplete} />}

      {/* R3F background (low-priority canvas) */}
      <ThreeBackground />

      {/* Cmd+K command palette */}
      <CommandPalette />

      {/* Three-pane shell */}
      <div
        className={`h-screen w-screen flex flex-col overflow-hidden ${crtEffect ? "crt-effect" : ""}`}
        style={{ position: "relative", zIndex: 1 }}
      >
        <TopBar />
        <div className="flex-1 flex overflow-hidden min-h-0">

          {/* LEFT — architecture map */}
          <Suspense fallback={<div style={{ width: "25%", background: "var(--panel)" }} />}>
            <div
              className={focusedPane === "left" ? "pane-focus" : ""}
              onFocus={() => setFocusedPane("left")}
              onBlur={() => setFocusedPane(null)}
              tabIndex={-1}
              style={{ width: "25%", minWidth: 220, position: "relative", height: "100%" }}
            >
              <LeftPane />
            </div>
          </Suspense>

          <div className="divider-vertical" />

          {/* CENTER — terminal / views */}
          <Suspense fallback={<div style={{ flex: 1, background: "var(--bg)" }} />}>
            <div
              className={focusedPane === "center" ? "pane-focus" : ""}
              onFocus={() => setFocusedPane("center")}
              onBlur={() => setFocusedPane(null)}
              tabIndex={-1}
              style={{ flex: 1, minWidth: 0, position: "relative", height: "100%" }}
            >
              <CenterPane />
            </div>
          </Suspense>

          <div className="divider-vertical" />

          {/* RIGHT — telemetry */}
          <Suspense fallback={<div style={{ width: "25%", background: "var(--panel)" }} />}>
            <div
              className={focusedPane === "right" ? "pane-focus" : ""}
              onFocus={() => setFocusedPane("right")}
              onBlur={() => setFocusedPane(null)}
              tabIndex={-1}
              style={{ width: "25%", minWidth: 200, position: "relative", height: "100%" }}
            >
              <RightPane />
            </div>
          </Suspense>

        </div>
      </div>
    </>
  );
}
