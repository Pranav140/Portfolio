"use client";

import { useEffect, useState, useRef } from "react";
import { projects } from "@/content/projects";

interface DemoPlayerProps {
  projectId: string;
}

export default function DemoPlayer({ projectId }: DemoPlayerProps) {
  const project = projects.find((p) => p.id === projectId);
  const [frameIndex, setFrameIndex] = useState(0);
  const [displayedContent, setDisplayedContent] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const hasVideo = !!project?.videoSrc;

  // Reset on project change
  useEffect(() => {
    setFrameIndex(0);
    setDisplayedContent("");
  }, [projectId]);

  // Synthesized demo playback
  useEffect(() => {
    if (hasVideo) return;
    if (!project?.demoScript) return;
    if (!project?.demoScript) return;

    const script = project.demoScript;
    if (frameIndex >= script.frames.length) return;

    const frame = script.frames[frameIndex];
    const timer = setTimeout(() => {
      setDisplayedContent((prev) => prev + frame.content);
      setFrameIndex((i) => i + 1);
    }, frame.duration);

    return () => clearTimeout(timer);
  }, [frameIndex, project, hasVideo]);

  // If project has videoSrc, show video player
  if (hasVideo && project?.videoSrc) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-bg">
        <video
          ref={videoRef}
          src={project.videoSrc}
          controls
          autoPlay
          className="max-w-full max-h-full"
          aria-label={`${project.name} demo video`}
        >
          Your browser does not support the video tag.
        </video>
      </div>
    );
  }

  if (!project?.demoScript) {
    return (
      <div className="w-full h-full flex items-center justify-center text-muted">
        No demo available for this project.
      </div>
    );
  }

  return (
    <div className="w-full h-full p-4 font-mono text-sm overflow-auto bg-bg text-text">
      <div className="mb-2 text-xs text-muted">
        {project.name} — Synthesized Demo (drop video in /public/demos to override)
      </div>
      <pre className="whitespace-pre-wrap">{displayedContent}</pre>
      {frameIndex >= project.demoScript.frames.length && (
        <div className="mt-4 text-accent text-xs">▪ Demo complete</div>
      )}
    </div>
  );
}
