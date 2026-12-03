"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { Sparkles } from "lucide-react";
import type { PublicSiteSettings } from "@/lib/settings";
import type { PublicScheduleItem } from "@/components/public/HomeSections";
import {
  getPortalConfig,
  PORTAL_CONFIGS,
  type PortalId,
} from "@/lib/portals";
import { PortalExperienceView } from "@/components/public/PortalExperienceView";

const FLOATING_MOTES = [
  { left: "18%", top: "62%", delay: "0s", size: 4 },
  { left: "24%", top: "48%", delay: "1.4s", size: 3 },
  { left: "33%", top: "58%", delay: "0.7s", size: 4 },
  { left: "41%", top: "44%", delay: "2.6s", size: 3 },
  { left: "49%", top: "64%", delay: "1.9s", size: 5 },
  { left: "54%", top: "46%", delay: "3.1s", size: 3 },
  { left: "62%", top: "60%", delay: "0.9s", size: 4 },
  { left: "69%", top: "49%", delay: "2.2s", size: 3 },
  { left: "77%", top: "62%", delay: "1.1s", size: 4 },
  { left: "83%", top: "50%", delay: "2.9s", size: 3 },
  { left: "46%", top: "28%", delay: "0.4s", size: 4 },
  { left: "56%", top: "24%", delay: "1.7s", size: 3 },
] as const;

export function GrandPortalHall({
  active,
  schedule,
  settings,
}: {
  active: boolean;
  schedule: PublicScheduleItem[];
  settings: PublicSiteSettings;
}) {
  const stageLayerRef = useRef<HTMLDivElement | null>(null);
  const transitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [hoveredPortal, setHoveredPortal] = useState<PortalId | null>(null);
  const [enteringPortal, setEnteringPortal] = useState<PortalId | null>(null);
  const [openPortal, setOpenPortal] = useState<PortalId | null>(null);

  const isHallAnimating = active && openPortal === null;

  const handleSelectPortal = useCallback((id: PortalId) => {
    if (transitionTimerRef.current) {
      clearTimeout(transitionTimerRef.current);
    }
    setHoveredPortal(null);
    setEnteringPortal(id);

    transitionTimerRef.current = setTimeout(() => {
      setOpenPortal(id);
      setEnteringPortal(null);
    }, 380);
  }, []);

  const handleBackToHall = useCallback(() => {
    if (transitionTimerRef.current) {
      clearTimeout(transitionTimerRef.current);
    }
    setOpenPortal(null);
    setEnteringPortal(null);
  }, []);

  // Support navbar / deep-link portal activation
  useEffect(() => {
    const onOpenPortal = (e: Event) => {
      const detail = (e as CustomEvent<{ id?: PortalId }>).detail;
      if (detail?.id) {
        handleSelectPortal(detail.id);
      }
    };
    window.addEventListener("tw:open-portal", onOpenPortal);
    return () => {
      window.removeEventListener("tw:open-portal", onOpenPortal);
      if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
    };
  }, [handleSelectPortal]);

  // Subtle GPU-composited pointer parallax on desktop without React re-renders
  const handlePointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (!isHallAnimating || !stageLayerRef.current) return;
      const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
      const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
      stageLayerRef.current.style.transform = `translate3d(${(-nx * 10).toFixed(2)}px, ${(-ny * 6).toFixed(2)}px, 0) scale(1.022)`;
    },
    [isHallAnimating]
  );

  const handlePointerLeave = useCallback(() => {
    if (stageLayerRef.current) {
      stageLayerRef.current.style.transform = "translate3d(0, 0, 0) scale(1.018)";
    }
  }, []);

  const enteringCfg = enteringPortal ? getPortalConfig(enteringPortal) : null;

  return (
    <div
      data-testid="grand-portal-hall"
      data-portal-hall-active={isHallAnimating ? "true" : "false"}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative flex h-screen w-screen items-center justify-center overflow-hidden bg-[#090706]"
    >
      {/* 1. Desktop & Tablet Full-Bleed 16:9 Portal Hall Stage (>= 768px, unchanged) */}
      <div
        ref={stageLayerRef}
        style={{ transform: "translate3d(0, 0, 0) scale(1.018)" }}
        className="relative hidden aspect-video min-h-full min-w-full shrink-0 transition-transform duration-300 ease-out will-change-transform md:block"
      >
        {/* Exact Attached Cinematic Portal Hall Artwork */}
        <img
          src="/assets/images/portal-hall.jpg"
          alt="TECH WIZARD 2027 Grand Portal Hall"
          data-testid="portal-hall-background-image"
          draggable={false}
          className="pointer-events-none h-full w-full select-none object-cover object-center"
        />

        {/* Subtle Chandelier Warm Glow & Golden Sunray Overlay */}
        <div
          aria-hidden="true"
          className="tw-chandelier-flicker pointer-events-none absolute left-[41%] top-0 h-[26%] w-[18%] rounded-full bg-[radial-gradient(ellipse_at_50%_38%,rgba(255,222,140,0.34)_0%,rgba(232,168,56,0.1)_52%,transparent_75%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(125deg,transparent_38%,rgba(255,214,128,0.08)_55%,transparent_72%)]"
        />

        {/* Lightweight CSS Floating Golden Particles */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden md:block">
          {FLOATING_MOTES.map((m, idx) => (
            <span
              key={idx}
              style={{
                left: m.left,
                top: m.top,
                width: `${m.size}px`,
                height: `${m.size}px`,
                animationDelay: m.delay,
              }}
              className="tw-mote-rise absolute rounded-full bg-[#FFE29A] shadow-[0_0_8px_rgba(255,215,120,0.85)]"
            />
          ))}
        </div>

        {/* 2. Precisely Aligned Transparent Portal Hotspots (Desktop & Tablet) */}
        <div className="hidden md:block">
          {PORTAL_CONFIGS.map((portal) => {
            const isHovered = hoveredPortal === portal.id;
            const isEntering = enteringPortal === portal.id;
            const isDimmed = Boolean(enteringPortal && !isEntering);

            return (
              <button
                key={portal.id}
                type="button"
                aria-label={`${portal.numberLabel}: ${portal.title}`}
                data-testid={`portal-trigger-${portal.id}`}
                onClick={() => handleSelectPortal(portal.id)}
                onMouseEnter={() => setHoveredPortal(portal.id)}
                onMouseLeave={() => setHoveredPortal(null)}
                onFocus={() => setHoveredPortal(portal.id)}
                onBlur={() => setHoveredPortal(null)}
                style={{
                  left: `${portal.hotspot.leftPct}%`,
                  top: `${portal.hotspot.topPct}%`,
                  width: `${portal.hotspot.widthPct}%`,
                  height: `${portal.hotspot.heightPct}%`,
                }}
                className={`group absolute cursor-pointer rounded-t-[999px] rounded-b-xl transition-opacity duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CC65] ${
                  isDimmed ? "opacity-25" : "opacity-100"
                }`}
              >
                {/* Animated Energy Aura Inside Portal Arch */}
                <span
                  aria-hidden="true"
                  style={{
                    background: `radial-gradient(ellipse at 50% 54%, ${portal.theme.glow}66 0%, ${portal.theme.primary}33 48%, transparent 74%)`,
                    opacity: isEntering ? 1 : isHovered ? 0.92 : 0.45,
                  }}
                  className="tw-portal-pulse pointer-events-none absolute inset-[8%] rounded-t-[999px] rounded-b-lg transition-opacity duration-300"
                />

                {/* Subtle Swirling Energy Core */}
                <span
                  aria-hidden="true"
                  style={{
                    background: `conic-gradient(from 0deg, transparent 0%, ${portal.theme.glow}35 25%, transparent 50%, ${portal.theme.primary}35 75%, transparent 100%)`,
                    opacity: isEntering ? 0.9 : isHovered ? 0.72 : 0.28,
                  }}
                  className="tw-portal-swirl pointer-events-none absolute inset-[18%] rounded-full blur-[6px] transition-opacity duration-300"
                />

                {/* Hover / Focus Rim Highlight */}
                <span
                  aria-hidden="true"
                  style={{
                    boxShadow:
                      isHovered || isEntering
                        ? `inset 0 0 26px ${portal.theme.glow}88, 0 0 28px ${portal.theme.primary}77`
                        : "none",
                  }}
                  className="pointer-events-none absolute inset-[4%] rounded-t-[999px] rounded-b-lg transition-shadow duration-300"
                />

                {/* Elegant Floating Title Label (appears cleanly on hover/focus) */}
                <span
                  style={{
                    borderColor: `${portal.theme.primary}b8`,
                    backgroundColor: `${portal.theme.background}eb`,
                    color: portal.theme.text,
                  }}
                  className={`pointer-events-none absolute -bottom-11 left-1/2 flex -translate-x-1/2 flex-col items-center whitespace-nowrap rounded-lg border px-3 py-1.5 text-center shadow-xl backdrop-blur-md transition-all duration-200 ${
                    isHovered || isEntering
                      ? "translate-y-0 opacity-100"
                      : "translate-y-1 opacity-0"
                  }`}
                >
                  <span
                    style={{ color: portal.theme.glow }}
                    className="text-[9px] font-bold uppercase tracking-[0.18em]"
                  >
                    {portal.numberLabel}
                  </span>
                  <span className="font-display text-xs font-bold">
                    {portal.title}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Subtle Bottom Hint Bar (Desktop & Tablet) */}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-10 hidden justify-center md:flex">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#D6AD60]/40 bg-black/60 px-4 py-1.5 text-[11px] font-medium tracking-[0.16em] text-[#F4EBD5]/90 uppercase backdrop-blur-sm">
          <Sparkles className="h-3.5 w-3.5 text-[#F2CC65]" />
          <span>Select any of the Five Portals to Enter</span>
        </span>
      </div>

      {/* 3. Mobile Magical Academy Compass (< 768px) */}
      <div
        data-testid="mobile-magical-compass"
        className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#090705] md:hidden"
      >
        {/* Full-bleed atmospheric library backdrop filling 100vw x 100svh */}
        <img
          src="/assets/images/mobile-compass.jpg"
          alt=""
          aria-hidden="true"
          draggable={false}
          className="pointer-events-none absolute inset-0 h-full w-full scale-105 select-none object-cover object-center opacity-40"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgba(12,8,5,0.22)_0%,rgba(7,5,3,0.72)_100%)]"
        />

        {/* Proportionally Locked 3:4 Compass Stage (all 5 compass directions 100% visible) */}
        <div className="relative z-10 aspect-[3/4] w-full max-w-[440px] max-h-[calc(100svh-5.25rem)] [mask-image:linear-gradient(to_bottom,transparent_0%,black_6%,black_94%,transparent_100%)]">
          <img
            src="/assets/images/mobile-compass.jpg"
            alt="TECH WIZARD 2027 — The Grand Portal Compass"
            data-testid="mobile-compass-background-image"
            draggable={false}
            className="pointer-events-none h-full w-full select-none object-contain object-center"
          />

          {/* Subtle Rotating Outer Compass Ring Overlay (accelerates gently on selection) */}
          <div
            aria-hidden="true"
            style={{
              borderColor: enteringCfg
                ? `${enteringCfg.theme.glow}99`
                : "rgba(214, 173, 96, 0.32)",
              transform: enteringPortal ? "rotate(28deg) scale(1.03)" : "rotate(0deg) scale(1)",
            }}
            className="pointer-events-none absolute left-[8.5%] top-[23.5%] h-[53%] w-[83%] rounded-full border border-dashed transition-all duration-500 ease-out"
          />

          {/* Magical Energy Ray from Central TW Emblem toward Selected Direction */}
          {enteringCfg && (
            <span
              aria-hidden="true"
              style={{
                left: "50%",
                top: "51.5%",
                width: "26%",
                background: `linear-gradient(90deg, #FFF7DF 0%, ${enteringCfg.theme.glow} 45%, transparent 100%)`,
                boxShadow: `0 0 18px ${enteringCfg.theme.glow}`,
                transform: `translateY(-50%) rotate(${enteringCfg.compass.rayAngleDeg}deg) scaleX(1)`,
              }}
              className="pointer-events-none absolute h-[3px] origin-left rounded-full transition-transform duration-300"
            />
          )}

          {/* Five Interactive Compass Direction Hotspots */}
          {PORTAL_CONFIGS.map((portal) => {
            const isEntering = enteringPortal === portal.id;
            const isDimmed = Boolean(enteringPortal && !isEntering);

            return (
              <button
                key={portal.id}
                type="button"
                aria-label={`${portal.title} — ${portal.theme.identity}`}
                data-testid={`portal-mobile-trigger-${portal.id}`}
                onClick={() => handleSelectPortal(portal.id)}
                style={{
                  left: `${portal.compass.leftPct}%`,
                  top: `${portal.compass.topPct}%`,
                  width: `${portal.compass.widthPct}%`,
                  height: `${portal.compass.heightPct}%`,
                }}
                className={`group absolute cursor-pointer rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CC65] active:scale-95 ${
                  isDimmed ? "opacity-30" : "opacity-100"
                }`}
              >
                {/* Color-Matched Compass Glow */}
                <span
                  aria-hidden="true"
                  style={{
                    background: `radial-gradient(circle, ${portal.theme.glow}75 0%, ${portal.theme.primary}33 52%, transparent 74%)`,
                    boxShadow: isEntering
                      ? `0 0 34px ${portal.theme.glow}, inset 0 0 22px ${portal.theme.glow}`
                      : `0 0 14px ${portal.theme.primary}55`,
                    opacity: isEntering ? 1 : 0.45,
                  }}
                  className="tw-portal-pulse pointer-events-none absolute inset-[4%] rounded-full transition-all duration-300 group-hover:opacity-90"
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Color-Matched Portal Entry Transition Veil */}
      <div
        aria-hidden="true"
        style={{
          background: enteringCfg
            ? `radial-gradient(circle at 50% 50%, ${enteringCfg.theme.glow}d8 0%, ${enteringCfg.theme.primary}a8 45%, ${enteringCfg.theme.background} 100%)`
            : "transparent",
        }}
        className={`pointer-events-none fixed inset-0 z-[70] transition-opacity duration-300 ${
          enteringPortal ? "opacity-95" : "opacity-0"
        }`}
      />

      {/* 5. Full-Screen Portal Experience (lazily mounted only when entered) */}
      {openPortal && (
        <PortalExperienceView
          key={openPortal}
          portalId={openPortal}
          schedule={schedule}
          settings={settings}
          onBack={handleBackToHall}
        />
      )}
    </div>
  );
}
