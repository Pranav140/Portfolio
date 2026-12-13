"use client";

/**
 * DemoViewer.tsx
 *
 * Shown in the center pane when a project is active.
 * Layout (top→bottom):
 *   1. Header   — name, tagline, tech chips, Live / GitHub links
 *   2. Media    — video player OR synthesized demo (toggle: "How it's built" switches to ArchDiagram)
 *   3. Content  — Problem / What I built / Outcome blocks
 *
 * Smooth enter/exit with Framer Motion; reduced-motion aware.
 */

import {
  useEffect,
  useRef,
  useState,
  useCallback,
} from "react";
import React from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import type { Project } from "@/content/projects";

// ── dynamically import heavy pieces ──────────────────────────────────────────
const SynthDemo     = dynamic(() => import("./SynthDemo"),      { ssr: false });
const ArchDiagram   = dynamic(() => import("./ArchDiagram"),    { ssr: false });
const RepoLensDemo  = dynamic(() => import("./RepoLensDemo"),   { ssr: false });
const UMSDemo       = dynamic(() => import("./UMSDemo"),        { ssr: false });

// Map project id → animated demo component
const ANIMATED_DEMOS: Record<string, React.ComponentType> = {
  repolens: RepoLensDemo,
  ums:      UMSDemo,
};

// ─────────────────────────────────────────────────────────────────────────────

type MediaMode = "demo" | "arch" | "sandbox";

interface DemoViewerProps {
  project:  Project;
  onClose?: () => void;
}

// ── lane chip colours ─────────────────────────────────────────────────────────
const CHIP_COLORS: Record<string, { bg: string; text: string }> = {
  frontend: { bg: "rgba(62,230,196,0.12)",  text: "#3ee6c4" },
  backend:  { bg: "rgba(255,180,84,0.12)",  text: "#ffb454" },
  data:     { bg: "rgba(255,92,122,0.12)",  text: "#ff5c7a" },
  devops:   { bg: "rgba(125,139,154,0.12)", text: "#7d8b9a" },
  concept:  { bg: "rgba(215,224,234,0.08)", text: "#d7e0ea" },
};

// ── motion variants ───────────────────────────────────────────────────────────
const SLIDE = {
  initial:   { opacity: 0, y: 12 },
  animate:   { opacity: 1, y: 0  },
  exit:      { opacity: 0, y: -8 },
  transition:{ duration: 0.22, ease: "easeOut" },
};

const FADE = {
  initial:   { opacity: 0 },
  animate:   { opacity: 1 },
  exit:      { opacity: 0 },
  transition:{ duration: 0.18 },
};

// ─────────────────────────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────────────────────────

export default function DemoViewer({ project, onClose }: DemoViewerProps) {
  const shouldReduce        = useReducedMotion();
  const variants            = shouldReduce ? FADE : SLIDE;

  const [mediaMode, setMediaMode] = useState<MediaMode>("demo");
  const videoRef                  = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [vidError,  setVidError ] = useState(false);

  // Reset state when project changes
  useEffect(() => {
    setMediaMode("demo");
    setIsPlaying(true);
    setVidError(false);
  }, [project.id]);

  // ── video play/pause ──────────────────────────────────────────────────────
  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) { v.play(); setIsPlaying(true); }
    else          { v.pause(); setIsPlaying(false); }
  }, []);

  // ── derived flags ─────────────────────────────────────────────────────────
  const hasVideo   = !!project.videoSrc && !vidError;
  const hasSandbox = !!project.sandboxUrl;
  const hasLive    = !!project.liveUrl;

  return (
    <motion.div
      key={project.id}
      {...variants}
      className="flex flex-col h-full overflow-hidden"
      style={{ background: "var(--panel)" }}
    >
      {/* ── 1. HEADER ──────────────────────────────────────────────────────── */}
      <header
        style={{
          flexShrink: 0,
          padding: "16px 20px 14px",
          borderBottom: "1px solid var(--line)",
          background: "var(--panel)",
        }}
      >
        {/* top row: name + close */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 6 }}>
          <h2 style={{
            fontFamily: "var(--font-sans)",
            fontSize: 18,
            fontWeight: 600,
            color: "var(--text)",
            lineHeight: 1.2,
            letterSpacing: "-0.01em",
          }}>
            {project.name}
          </h2>

          {onClose && (
            <button
              onClick={onClose}
              aria-label="Close project viewer"
              style={{
                flexShrink: 0,
                fontFamily: "var(--font-mono)",
                fontSize: 10,
                color: "var(--muted)",
                background: "transparent",
                border: "1px solid var(--line)",
                borderRadius: "var(--radius-sm)",
                padding: "3px 10px",
                cursor: "pointer",
                transition: "all 0.15s",
              }}
              className="hover:text-[var(--text)] hover:border-[var(--muted)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
            >
              esc
            </button>
          )}
        </div>

        {/* tagline */}
        <p style={{ fontFamily: "var(--font-sans)", fontSize: 12, color: "var(--muted)", marginBottom: 12, lineHeight: 1.5 }}>
          {project.tagline}
        </p>

        {/* tech chips */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
          {project.chips.map((chip) => {
            const c = CHIP_COLORS[chip.lane] ?? CHIP_COLORS.concept;
            return (
              <span key={chip.label} style={{
                fontFamily: "var(--font-mono)",
                fontSize: 9,
                color: c.text,
                background: c.bg,
                border: `1px solid ${c.text}25`,
                borderRadius: 4,
                padding: "2px 8px",
                letterSpacing: "0.03em",
              }}>
                {chip.label}
              </span>
            );
          })}
        </div>

        {/* links */}
        <div style={{ display: "flex", gap: 8 }}>
          {hasLive && (
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer"
              style={{
                display: "flex", alignItems: "center", gap: 6,
                fontFamily: "var(--font-mono)", fontSize: 10,
                color: "var(--accent)",
                border: "1px solid var(--accent-dim)",
                borderRadius: "var(--radius-sm)",
                padding: "4px 12px",
                textDecoration: "none",
                transition: "all 0.15s",
                background: "var(--accent-glow)",
              }}
              className="hover:border-[var(--accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
            >
              <span style={{
                width: 5, height: 5, borderRadius: "50%",
                background: "var(--accent)",
                boxShadow: "0 0 5px var(--accent)",
                display: "inline-block",
              }} />
              Live
            </a>
          )}
          <a href={project.repo} target="_blank" rel="noopener noreferrer"
            style={{
              fontFamily: "var(--font-mono)", fontSize: 10,
              color: "var(--muted)",
              border: "1px solid var(--line)",
              borderRadius: "var(--radius-sm)",
              padding: "4px 12px",
              textDecoration: "none",
              transition: "all 0.15s",
            }}
            className="hover:text-[var(--text)] hover:border-[var(--muted)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          >
            GitHub ↗
          </a>
        </div>
      </header>

      {/* ── 2. MEDIA AREA ─────────────────────────────────────────────────── */}
      <div
        className="flex-shrink-0 relative"
        style={{ height: 240, background: "var(--bg)" }}
      >
        {/* mode toggle bar */}
        <div
          className="absolute top-0 left-0 right-0 z-10 flex gap-px"
          style={{ borderBottom: "1px solid var(--line)" }}
        >
          {(["demo", "arch", ...(hasSandbox ? ["sandbox"] : [])] as MediaMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setMediaMode(mode)}
              aria-pressed={mediaMode === mode}
              className="
                flex-1 py-1.5 text-[10px] uppercase tracking-widest
                transition-colors duration-150
                focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]
              "
              style={{
                fontFamily: "var(--font-jetbrains)",
                background: mediaMode === mode ? "var(--line)" : "transparent",
                color:      mediaMode === mode ? "var(--accent)" : "var(--muted)",
                border:     "none",
                cursor:     "pointer",
              }}
            >
              {mode === "demo"    && "Demo"}
              {mode === "arch"    && "How it's built"}
              {mode === "sandbox" && "Live Sandbox"}
            </button>
          ))}
        </div>

        {/* media content — animated swap */}
        <div
          className="absolute inset-0"
          style={{ top: 32 }}   // below toggle bar
        >
          <AnimatePresence mode="wait">
            {mediaMode === "demo" && (
              <motion.div key="demo" {...FADE} className="w-full h-full">
                {hasVideo ? (
                  <VideoPlayer
                    src={project.videoSrc!}
                    poster={project.posterSrc}
                    projectId={project.id}
                    projectName={project.name}
                    videoRef={videoRef}
                    isPlaying={isPlaying}
                    onTogglePlay={togglePlay}
                    onError={() => setVidError(true)}
                  />
                ) : (() => {
                  const AnimatedDemo = ANIMATED_DEMOS[project.id];
                  return AnimatedDemo ? <AnimatedDemo /> : <SynthDemo project={project} />;
                })()}
              </motion.div>
            )}

            {mediaMode === "arch" && (
              <motion.div key="arch" {...FADE} className="w-full h-full">
                <ArchDiagram projectId={project.id} />
              </motion.div>
            )}

            {mediaMode === "sandbox" && hasSandbox && (
              <motion.div key="sandbox" {...FADE} className="w-full h-full relative">
                <iframe
                  src={project.sandboxUrl}
                  title={`${project.name} live sandbox`}
                  className="w-full h-full border-0"
                  loading="lazy"
                  sandbox="allow-scripts allow-same-origin allow-forms"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ── 3. CONTENT BLOCKS ─────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
        <ContentBlock
          title="Problem"
          accentColor="var(--warn)"
          text={project.content.problem}
        />
        <ContentBlock
          title="What I built"
          accentColor="var(--accent)"
          text={project.content.built}
        />
        <ContentBlock
          title="Outcome"
          accentColor="var(--accent)"
          text={project.content.outcome}
        />
      </div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────────────────

function ContentBlock({ title, text, accentColor }: { title: string; text: string; accentColor: string; }) {
  return (
    <section aria-label={title}>
      <h3 style={{
        fontFamily: "var(--font-mono)",
        fontSize: 9,
        textTransform: "uppercase",
        letterSpacing: "0.12em",
        color: accentColor,
        marginBottom: 8,
      }}>
        {title}
      </h3>
      <p style={{
        fontFamily: "var(--font-sans)",
        fontSize: 12,
        lineHeight: 1.8,
        color: "var(--text-dim)",
      }}>
        {text}
      </p>
    </section>
  );
}

// ── Video player ──────────────────────────────────────────────────────────────

interface VideoPlayerProps {
  src:          string;
  poster?:      string;
  projectId:    string;
  projectName:  string;
  videoRef:     React.RefObject<HTMLVideoElement | null>;
  isPlaying:    boolean;
  onTogglePlay: () => void;
  onError:      () => void;
}

function VideoPlayer({
  src, poster, projectId, projectName, videoRef, isPlaying, onTogglePlay, onError,
}: VideoPlayerProps) {
  return (
    <div className="relative w-full h-full group">
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        autoPlay
        preload="metadata"
        onError={onError}
        className="w-full h-full object-cover"
        aria-label={`${projectName} demo video`}
      >
        {/* Captions — WebVTT per project in /public/demos/ */}
        <track
          kind="captions"
          src={`/demos/${projectId}.vtt`}
          srcLang="en"
          label="English"
          default
        />
      </video>

      {/* play/pause overlay */}
      <button
        onClick={onTogglePlay}
        aria-label={isPlaying ? "Pause video" : "Play video"}
        className="
          absolute inset-0 flex items-center justify-center
          opacity-0 group-hover:opacity-100
          transition-opacity duration-200
          focus-visible:opacity-100
          focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]
        "
        style={{ background: "rgba(0,0,0,0.3)" }}
      >
        <span
          style={{
            fontSize:   28,
            color:      "var(--accent)",
            filter:     "drop-shadow(0 0 8px var(--accent))",
          }}
        >
          {isPlaying ? "⏸" : "▶"}
        </span>
      </button>
    </div>
  );
}
