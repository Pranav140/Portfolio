"use client";

import { useState, useEffect, Suspense } from "react";
import dynamic from "next/dynamic";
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
  const [isMobile, setIsMobile] = useState(false);
  const [showBoot, setShowBoot] = useState(false);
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
        <TopBar />

        {/* Three panes — direct children of the flex row, no wrapper divs */}
        <div style={{ flex: 1, display: "flex", overflow: "hidden", minHeight: 0 }}>
          <Suspense fallback={<div style={{ width: 300, background: "var(--panel)" }} />}>
            <LeftPane />
          </Suspense>

          <div style={{ width: 1, background: "var(--line)", flexShrink: 0 }} />

          <Suspense fallback={<div style={{ flex: 1, background: "var(--bg)" }} />}>
            <CenterPane />
          </Suspense>

          <div style={{ width: 1, background: "var(--line)", flexShrink: 0 }} />

          <Suspense fallback={<div style={{ width: 300, background: "var(--panel)" }} />}>
            <RightPane />
          </Suspense>
        </div>
      </div>
    </>
  );
}
