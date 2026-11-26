"use client";

import { useEffect, useRef, useState } from "react";

const SESSION_KEY = "tw27_intro_seen_v1";

export function CinematicLoader() {
  const [visible, setVisible] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [progress, setProgress] = useState(18);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SESSION_KEY) === "1") {
        return;
      }
    } catch {
      return;
    }

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    setVisible(true);

    const minDurationMs = prefersReduced ? 450 : 2100;
    const maxTimeoutMs = prefersReduced ? 600 : 3200;

    const progressTimer = window.setInterval(() => {
      setProgress((prev) => (prev >= 92 ? prev : prev + 14));
    }, 260);

    const dismiss = () => {
      setProgress(100);
      setFadingOut(true);
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        // Ignore storage errors
      }
      window.setTimeout(() => {
        setVisible(false);
      }, 450);
    };

    const readyTimer = window.setTimeout(dismiss, minDurationMs);
    const hardCapTimer = window.setTimeout(dismiss, maxTimeoutMs);

    return () => {
      window.clearInterval(progressTimer);
      window.clearTimeout(readyTimer);
      window.clearTimeout(hardCapTimer);
    };
  }, []);

  const handleEnterNow = () => {
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Ignore
    }
    setFadingOut(true);
    window.setTimeout(() => setVisible(false), 320);
  };

  if (!visible) return null;

  return (
    <div
      aria-label="Loading TECH WIZARD 2027"
      role="status"
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#091526] transition-opacity duration-500 ${
        fadingOut ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      {/* Attached MP4 cinematic video with poster fallback */}
      {!videoFailed ? (
        <video
          ref={videoRef}
          src="/media/tech-wizard-loader.mp4"
          poster="/media/loader-poster.webp"
          autoPlay
          muted
          playsInline
          preload="metadata"
          onError={() => setVideoFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src="/media/loader-poster.webp"
          alt="TECH WIZARD 2027 Magical Castle"
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}

      {/* Subtle atmospheric dark overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#081322]/90 via-[#081322]/45 to-[#081322]/75" />

      {/* Branding and non-blocking indicator */}
      <div className="relative z-10 mx-auto flex max-w-lg flex-col items-center px-6 text-center">
        <span className="mb-3 text-xs font-semibold uppercase tracking-[0.28em] text-[#D6AD60]">
          LJCCA • AiRA Lab
        </span>
        <h2 className="font-display text-3xl font-bold tracking-wider text-[#F4EBD5] sm:text-5xl">
          TECH WIZARD
        </h2>
        <p className="font-serif-accent mt-2 text-lg italic text-[#E8EDF4]/90 sm:text-xl">
          Where Imagination Meets Innovation
        </p>

        {/* Progress Track */}
        <div className="mt-8 h-1 w-56 overflow-hidden rounded-full bg-[#E8EDF4]/20">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#A87545] via-[#D6AD60] to-[#F2CC65] transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <button
          type="button"
          onClick={handleEnterNow}
          className="mt-6 rounded-full border border-[#D6AD60]/50 bg-[#102B4C]/70 px-5 py-1.5 text-xs font-medium tracking-wider text-[#F4EBD5] transition-colors hover:border-[#D6AD60] hover:bg-[#102B4C]"
        >
          Enter Academy
        </button>
      </div>
    </div>
  );
}
