"use client";

import { useState, useEffect, Suspense } from "react";
import dynamic from "next/dynamic";
import TopBar from "@/components/TopBar";
import MobileView from "@/components/MobileView";
import CommandPalette from "@/components/CommandPalette";
import { useStore } from "@/store/useStore";

// Lazy-load heavy components
const LeftPane = dynamic(() => import("@/components/LeftPane"), { ssr: false });
const CenterPane = dynamic(() => import("@/components/CenterPane"), { ssr: false });
const RightPane = dynamic(() => import("@/components/RightPane"), { ssr: false });
const ThreeBackground = dynamic(() => import("@/components/ThreeBackground"), { ssr: false });
const BootAnimation = dynamic(() => import("@/components/BootAnimation"), { ssr: false });

export default function Home() {
  const [isMobile, setIsMobile] = useState(false);
  const [booted, setBooted] = useState(false);
  const crtEffect = useStore((s) => s.crtEffect);
  const focusedPane = useStore((s) => s.focusedPane);
  const setFocusedPane = useStore((s) => s.setFocusedPane);

  // Detect mobile on mount and resize (900px breakpoint)
  useEffect(() => {
    const checkMobile = () => {
      let forceDesktop = false;
      try { forceDesktop = sessionStorage.getItem("force-desktop") === "1"; } catch {}
      // ?full=1 query also forces desktop
      if (typeof window !== "undefined" && window.location.search.includes("full=1")) {
        forceDesktop = true;
        try { sessionStorage.setItem("force-desktop", "1"); } catch {}
      }
      setIsMobile(window.innerWidth < 900 && !forceDesktop);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Skip boot animation in development or when returning user
  useEffect(() => {
    const hasBooted = sessionStorage.getItem("mission-control-booted");
    if (hasBooted) {
      setBooted(true);
    }
  }, []);

  const handleBootComplete = () => {
    sessionStorage.setItem("mission-control-booted", "true");
    setBooted(true);
  };

  if (isMobile) {
    return <MobileView />;
  }

  return (
    <>
      {/* Boot animation overlay */}
      {!booted && <BootAnimation onComplete={handleBootComplete} />}

      {/* Three.js background */}
      {booted && <ThreeBackground />}

      {/* Command palette */}
      <CommandPalette />

      {/* Main UI */}
      <div className={`h-screen w-screen flex flex-col overflow-hidden ${crtEffect ? "crt-effect" : ""}`}>
        <TopBar />
        <div className="flex-1 flex overflow-hidden" style={{ position: "relative", zIndex: 1 }}>
          <Suspense fallback={<div className="w-1/4 bg-panel" />}>
            <div
              className={focusedPane === "left" ? "pane-focus" : ""}
              onFocus={() => setFocusedPane("left")}
              onBlur={() => setFocusedPane(null)}
              tabIndex={-1}
              style={{ width: "25%", position: "relative" }}
            >
              <LeftPane />
            </div>
          </Suspense>
          <div className="divider-vertical" />
          <Suspense fallback={<div className="flex-1 bg-panel" />}>
            <div
              className={focusedPane === "center" ? "pane-focus" : ""}
              onFocus={() => setFocusedPane("center")}
              onBlur={() => setFocusedPane(null)}
              tabIndex={-1}
              style={{ flex: 1, position: "relative" }}
            >
              <CenterPane />
            </div>
          </Suspense>
          <div className="divider-vertical" />
          <Suspense fallback={<div className="w-1/4 bg-panel" />}>
            <div
              className={focusedPane === "right" ? "pane-focus" : ""}
              onFocus={() => setFocusedPane("right")}
              onBlur={() => setFocusedPane(null)}
              tabIndex={-1}
              style={{ width: "25%", position: "relative" }}
            >
              <RightPane />
            </div>
          </Suspense>
        </div>
      </div>
    </>
  );
}
