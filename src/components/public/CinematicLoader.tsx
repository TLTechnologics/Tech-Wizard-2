"use client";

import { useEffect, useRef, useState } from "react";
import {
  FordAngliaSilhouetteSvg,
  HogwartsCastleLayer,
  LjccaSilhouetteLayer,
  WizardingSkyBackdrop,
  getHogwartsWidthPx,
  getLjccaWidthPx,
} from "@/components/public/HeroWizardingCampusScene";
import { TechWizardLogo } from "@/components/public/TechWizardLogo";

// Tracks whether the cinematic intro has completed during this page load/refresh.
// Intentionally kept in-memory (not sessionStorage) so browser open and refresh both play it.
let hasPlayedIntroThisLoad = false;

function cubicBezierPoint(
  t: number,
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  p3: [number, number]
): [number, number] {
  const u = 1 - t;
  const uu = u * u;
  const tt = t * t;
  const uuu = uu * u;
  const ttt = tt * t;
  return [
    uuu * p0[0] + 3 * uu * t * p1[0] + 3 * u * tt * p2[0] + ttt * p3[0],
    uuu * p0[1] + 3 * uu * t * p1[1] + 3 * u * tt * p2[1] + ttt * p3[1],
  ];
}

function cubicBezierTangent(
  t: number,
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  p3: [number, number]
): [number, number] {
  const u = 1 - t;
  return [
    3 * u * u * (p1[0] - p0[0]) +
      6 * u * t * (p2[0] - p1[0]) +
      3 * t * t * (p3[0] - p2[0]),
    3 * u * u * (p1[1] - p0[1]) +
      6 * u * t * (p2[1] - p1[1]) +
      3 * t * t * (p3[1] - p2[1]),
  ];
}

/** Gentle acceleration from Hogwarts followed by long silky deceleration approaching LJCCA. */
function easeCinematicJourney(u: number): number {
  const clamped = Math.max(0, Math.min(1, u));
  return Math.pow(1 - Math.pow(1 - clamped, 2.25), 1.35);
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function CinematicLoader() {
  const [visible, setVisible] = useState(() => !hasPlayedIntroThisLoad);
  const [fadingOut, setFadingOut] = useState(false);
  const [stageHeightPx, setStageHeightPx] = useState<number | null>(null);
  const carRef = useRef<HTMLDivElement | null>(null);
  const carFadingRef = useRef(false);

  useEffect(() => {
    if (!visible) return;

    // Skip intro blocker immediately when navigating directly to a section (e.g. /#about)
    const initialHash = window.location.hash.replace(/^#/, "");
    if (initialHash && initialHash !== "home") {
      hasPlayedIntroThisLoad = true;
      setVisible(false);
      return;
    }

    const heroEl = document.getElementById("home");
    const syncStageHeight = () => {
      if (heroEl) {
        setStageHeightPx(heroEl.getBoundingClientRect().height);
      }
    };
    syncStageHeight();

    // Prevent wheel/touch/keyboard scrolling while intro plays without touching
    // body overflow (avoids any scrollbar-gutter layout shift when revealing).
    const preventScroll = (e: Event) => {
      e.preventDefault();
    };
    const preventScrollKeys = (e: KeyboardEvent) => {
      if (
        ["Space", "ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End"].includes(
          e.code
        )
      ) {
        e.preventDefault();
      }
    };

    window.addEventListener("wheel", preventScroll, { passive: false });
    window.addEventListener("touchmove", preventScroll, { passive: false });
    window.addEventListener("keydown", preventScrollKeys);
    window.addEventListener("resize", syncStageHeight);

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let rafId = 0;
    let dismissed = false;
    let startTime = 0;

    const finishIntro = () => {
      if (dismissed) return;
      dismissed = true;
      hasPlayedIntroThisLoad = true;
      setFadingOut(true);
      window.setTimeout(() => {
        setVisible(false);
      }, prefersReduced ? 360 : 720);
    };

    const getTrajectory = () => {
      const vw = window.innerWidth;
      const stageH =
        heroEl?.getBoundingClientRect().height ?? Math.round(window.innerHeight * 0.92);
      const hogW = getHogwartsWidthPx(vw);
      const ljccaW = getLjccaWidthPx(vw);
      const ljccaScale = ljccaW / 640;
      const ljccaH = 460 * ljccaScale;
      const ljccaLeft = vw * (vw < 640 ? 1.04 : 1.015) - ljccaW;
      const towerLeftX = ljccaLeft + 228 * ljccaScale;
      const towerTopY = stageH - ljccaH + 84 * ljccaScale;

      // Car base box is 184px wide (scaled responsively via transform so origin stays consistent)
      const baseCarW = 184;
      const endScale = vw >= 1280 ? 1.0 : vw >= 1024 ? 0.92 : vw >= 640 ? 0.8 : 0.64;
      const startScale = endScale * 0.48;

      // Start nestled right above Hogwarts castle spires
      const p0: [number, number] = [
        vw >= 640 ? hogW * 0.44 : hogW * 0.36,
        stageH - hogW * 0.56,
      ];

      // Arrive beside LJCCA's upper-left bays without covering institutional facade details
      const p3: [number, number] =
        vw >= 640
          ? [
              towerLeftX - baseCarW * endScale * 0.56,
              towerTopY + (vw >= 1024 ? 54 : 26),
            ]
          : [Math.max(vw * 0.36, towerLeftX - 58), Math.max(stageH * 0.54, towerTopY - 28)];

      const dx = p3[0] - p0[0];
      const p1: [number, number] = [
        p0[0] + dx * 0.28,
        Math.max(96, p0[1] - stageH * 0.25),
      ];
      const p2: [number, number] = [
        p0[0] + dx * 0.68,
        Math.max(82, p3[1] - stageH * 0.14),
      ];

      return { p0, p1, p2, p3, startScale, endScale };
    };

    if (prefersReduced) {
      // Static calm scene placement beside LJCCA with short smooth dissolve
      if (carRef.current) {
        const { p3, endScale } = getTrajectory();
        carRef.current.style.opacity = "1";
        carRef.current.style.transform = `translate3d(${p3[0].toFixed(1)}px, ${p3[1].toFixed(1)}px, 0) translate(-50%, -50%) scale(${endScale.toFixed(3)}) rotate(2deg)`;
      }
      const reducedTimer = window.setTimeout(finishIntro, 500);
      return () => {
        window.clearTimeout(reducedTimer);
        window.removeEventListener("wheel", preventScroll);
        window.removeEventListener("touchmove", preventScroll);
        window.removeEventListener("keydown", preventScrollKeys);
        window.removeEventListener("resize", syncStageHeight);
      };
    }

    const FLIGHT_START_MS = 180;
    const FLIGHT_END_MS = 3100;
    const CAR_EXIT_START_MS = 3150;
    const CAR_EXIT_END_MS = 3480;
    const REVEAL_START_MS = 3520;
    const HARD_FALLBACK_MS = 4900;

    const animateFrame = (now: number) => {
      if (!startTime) startTime = now;
      const elapsed = now - startTime;
      const carEl = carRef.current;

      if (carEl) {
        const { p0, p1, p2, p3, startScale, endScale } = getTrajectory();

        // Car fades in promptly right above Hogwarts towers at sequence start
        const entryOpacity = clamp((elapsed - 30) / 220, 0, 1);
        const progressRaw = clamp(
          (elapsed - FLIGHT_START_MS) / (FLIGHT_END_MS - FLIGHT_START_MS),
          0,
          1
        );
        const s = easeCinematicJourney(progressRaw);

        const [x, y] = cubicBezierPoint(s, p0, p1, p2, p3);
        const [tx, ty] = cubicBezierTangent(s, p0, p1, p2, p3);

        // Keep car tilted smoothly upward while banking gracefully along arc
        const rawSlopeDeg = (Math.atan2(ty, Math.max(tx, 1)) * 180) / Math.PI;
        const deltaTilt = clamp((rawSlopeDeg + 22) * 0.28, -9, 7);
        const hoverMicroTilt = Math.sin(elapsed * 0.004) * 0.8;
        const scale = lerp(startScale, endScale, Math.pow(s, 0.86));

        // Arriving car completes fade before overlay reveals hero text underneath
        const exitOpacity =
          elapsed >= CAR_EXIT_START_MS
            ? clamp(
                1 - (elapsed - CAR_EXIT_START_MS) / (CAR_EXIT_END_MS - CAR_EXIT_START_MS),
                0,
                1
              )
            : 1;

        carEl.style.opacity = (entryOpacity * exitOpacity).toFixed(3);
        carEl.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)}) rotate(${(deltaTilt + hoverMicroTilt).toFixed(2)}deg)`;
      }

      if (elapsed >= REVEAL_START_MS && !carFadingRef.current) {
        if (document.readyState === "complete" || elapsed >= HARD_FALLBACK_MS - 600) {
          carFadingRef.current = true;
          finishIntro();
          return;
        }
      }

      if (!dismissed) {
        rafId = window.requestAnimationFrame(animateFrame);
      }
    };

    rafId = window.requestAnimationFrame(animateFrame);
    const hardCapTimer = window.setTimeout(finishIntro, HARD_FALLBACK_MS);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(hardCapTimer);
      window.removeEventListener("wheel", preventScroll);
      window.removeEventListener("touchmove", preventScroll);
      window.removeEventListener("keydown", preventScrollKeys);
      window.removeEventListener("resize", syncStageHeight);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      data-testid="cinematic-loader"
      data-phase={fadingOut ? "revealing" : "playing"}
      aria-label="Opening Wizarding Campus Scene"
      aria-busy={!fadingOut}
      role="status"
      className={`tw-svh-screen fixed inset-0 z-[70] flex w-screen flex-col overflow-hidden bg-gradient-to-b from-[#071222] via-[#0F2747] to-[#0B1D36] select-none transition-opacity duration-700 ease-out ${
        fadingOut ? "pointer-events-none opacity-0" : "pointer-events-auto opacity-100"
      }`}
    >
      {/* Hero-aligned stage ensures 0px shift between loading vista and #home underneath */}
      <div
        className="relative w-full shrink-0 overflow-hidden"
        style={{ height: stageHeightPx ? `${stageHeightPx}px` : "92vh" }}
      >
        <WizardingSkyBackdrop />
        <HogwartsCastleLayer idPrefix="tw-loader" />

        {/* Official TECH WIZARD 2027 Shield Crest centered in upper twilight sky */}
        <div className="pointer-events-none absolute inset-x-0 top-[14%] z-10 flex flex-col items-center justify-center sm:top-[16%]">
          <div className="relative flex flex-col items-center">
            <div className="pointer-events-none absolute -inset-6 rounded-full bg-[radial-gradient(circle,rgba(214,173,96,0.22)_0%,transparent_72%)]" />
            <TechWizardLogo
              size="xl"
              eager
              className="relative shadow-[0_8px_28px_rgba(0,0,0,0.65)]"
            />
          </div>
        </div>

        {/* Flying Ford Anglia silhouette traveling from Hogwarts towards LJCCA */}
        <div
          ref={carRef}
          className="pointer-events-none absolute left-0 top-0 w-[184px] opacity-0 will-change-transform"
        >
          <div className="relative">
            <div className="pointer-events-none absolute inset-[10%] rounded-full bg-[radial-gradient(ellipse_at_54%_50%,rgba(48,88,136,0.28)_0%,rgba(22,48,82,0.12)_56%,transparent_80%)] blur-lg" />
            <span className="animate-exhaust-1 absolute left-[11%] top-[71%] h-1.5 w-2.5 rounded-full bg-[#9BBCE0]/24 blur-[1.5px]" />
            <span className="animate-exhaust-2 absolute left-[8%] top-[74%] h-2 w-3 rounded-full bg-[#9BBCE0]/18 blur-[2px]" />
            <FordAngliaSilhouetteSvg idPrefix="tw-loader" />
          </div>
        </div>

        <LjccaSilhouetteLayer idPrefix="tw-loader" />
      </div>

      {/* Bottom atmospheric terrain continuation below 92vh during fullscreen intro */}
      <div className="w-full flex-1 bg-gradient-to-b from-[#071221] to-[#040A15]" />
    </div>
  );
}
