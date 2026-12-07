"use client";

import dynamic from "next/dynamic";

// xterm.js uses browser-only APIs — load it only on the client
const Terminal = dynamic(() => import("./Terminal"), { ssr: false });

export default function CenterPane() {
  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[var(--bg)]">
      <Terminal />
    </div>
  );
}
