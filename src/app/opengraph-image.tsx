import { ImageResponse } from "next/og";

/**
 * opengraph-image.tsx — Open Graph image generated at build time.
 * Uses next/og (Satori) — same visual style as the site:
 * dark background, faint grid, accent title, monospace.
 */

export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";
export const alt = "Mission Control — Pranav Garg, Full-Stack Developer";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#07090c",
          backgroundImage:
            "linear-gradient(rgba(28,36,48,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(28,36,48,0.4) 1px, transparent 1px)",
          backgroundSize: "50px 50px",
          fontFamily: "monospace",
        }}
      >
        {/* Terminal prompt */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            marginBottom: 40,
            color: "#7d8b9a",
            fontSize: 22,
          }}
        >
          <span
            style={{
              display: "flex",
              width: 14,
              height: 14,
              borderRadius: 999,
              backgroundColor: "#3ee6c4",
            }}
          />
          <span>pranav@mission-control:~$</span>
        </div>

        {/* Title */}
        <div
          style={{
            fontSize: 84,
            fontWeight: 700,
            color: "#3ee6c4",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            display: "flex",
          }}
        >
          Mission Control
        </div>

        {/* Subtitle */}
        <div
          style={{
            marginTop: 24,
            fontSize: 30,
            color: "#7d8b9a",
            display: "flex",
          }}
        >
          Pranav Garg — Full-Stack Developer
        </div>

        {/* Footer strip */}
        <div
          style={{
            position: "absolute",
            bottom: 48,
            display: "flex",
            alignItems: "center",
            gap: 24,
            color: "#3ee6c4",
            fontSize: 20,
          }}
        >
          <span style={{ display: "flex" }}>React</span>
          <span style={{ display: "flex", color: "#1c2430" }}>|</span>
          <span style={{ display: "flex" }}>Node.js</span>
          <span style={{ display: "flex", color: "#1c2430" }}>|</span>
          <span style={{ display: "flex" }}>TypeScript</span>
          <span style={{ display: "flex", color: "#1c2430" }}>|</span>
          <span style={{ display: "flex" }}>System Design</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
