import { ImageResponse } from "next/og";

/**
 * icon.tsx — favicon generated at build time by Next.js.
 * Simple "MC" monogram in accent green on the dark background.
 */

export const size = {
  width: 64,
  height: 64,
};
export const contentType = "image/png";
export const alt = "Mission Control";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#07090c",
          border: "2px solid #1c2430",
          borderRadius: 8,
          fontFamily: "monospace",
        }}
      >
        <span
          style={{
            fontSize: 30,
            fontWeight: 700,
            color: "#3ee6c4",
            display: "flex",
          }}
        >
          MC
        </span>
      </div>
    ),
    { ...size }
  );
}
