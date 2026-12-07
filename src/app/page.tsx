"use client";

import { useState, useEffect, Suspense } from "react";
import dynamic from "next/dynamic";
import TopBar from "@/components/TopBar";
import MobileView from "@/components/MobileView";

const LeftPane = dynamic(() => import("@/components/LeftPane"), { ssr: false });
const CenterPane = dynamic(() => import("@/components/CenterPane"), { ssr: false });
const RightPane = dynamic(() => import("@/components/RightPane"), { ssr: false });

export default function Home() {
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile on mount and resize
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  if (isMobile) {
    return <MobileView />;
  }

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden">
      <TopBar />
      <div className="flex-1 flex overflow-hidden">
        <Suspense fallback={<div className="w-1/4 bg-panel" />}>
          <LeftPane />
        </Suspense>
        <div className="divider-vertical" />
        <Suspense fallback={<div className="flex-1 bg-panel" />}>
          <CenterPane />
        </Suspense>
        <div className="divider-vertical" />
        <Suspense fallback={<div className="w-1/4 bg-panel" />}>
          <RightPane />
        </Suspense>
      </div>
    </div>
  );
}
