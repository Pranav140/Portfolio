"use client";

import Link from "next/link";

export default function Error() {
  return (
    <div style={{ background: "#07090c", color: "#d7e0ea", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "monospace" }}>
      <div style={{ textAlign: "center" }}>
        <h1 style={{ color: "#ff5c7a", fontSize: "48px", marginBottom: "16px" }}>Error</h1>
        <p>Something went wrong</p>
        <Link href="/" style={{ color: "#3ee6c4", textDecoration: "none", marginTop: "16px", display: "inline-block" }}>
          → Go Home
        </Link>
      </div>
    </div>
  );
}
