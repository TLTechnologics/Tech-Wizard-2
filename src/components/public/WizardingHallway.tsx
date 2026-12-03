"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { ChevronLeft, ChevronRight, Home } from "lucide-react";
import { getLjccaPortalAnchor } from "@/components/public/HeroWizardingCampusScene";
import { GrandSpellCanvas } from "@/components/public/GrandSpellCanvas";
import { AboutCastleDoor } from "@/components/public/AboutCastleDoor";
import { GrandPortalHall } from "@/components/public/GrandPortalHall";
import { TechWizardLogo } from "@/components/public/TechWizardLogo";
import type { PublicSiteSettings } from "@/lib/settings";
import type { PublicScheduleItem } from "@/components/public/HomeSections";
import type { PortalId } from "@/lib/portals";

export interface StationMeta {
  id: "home" | "about" | "portals" | "contact";
  shortLabel: string;
  chamberLabel: string;
  boardTitle: string;
}

export const JOURNEY_STATIONS: readonly StationMeta[] = [
  {
    id: "home",
    shortLabel: "Gate",
    chamberLabel: "Entrance",
    boardTitle: "LJCCA Main Courtyard",
  },
  {
    id: "about",
    shortLabel: "About",
    chamberLabel: "Threshold",
    boardTitle: "About TECH WIZARD 2027",
  },
  {
    id: "portals",
    shortLabel: "Portals",
    chamberLabel: "Grand Hall",
    boardTitle: "Five Magical Portals",
  },
  {
    id: "contact",
    shortLabel: "Contact",
    chamberLabel: "Directory",
    boardTitle: "Venue & Quick Portals",
  },
] as const;

// 0: Hero -> 1: LJCCA Entrance -> 2: About Door -> 3: Door Opens -> 4: Grand Portal Hall -> 5: Contact
const MAX_PROGRESS = 5;

const PORTAL_HASH_IDS = new Set<PortalId>([
  "schedule",
  "workshops",
  "hackathons",
  "tech-gallery",
  "tickets",
]);

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / Math.max(0.0001, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function LjccaEntranceInteriorStage({
  stageRef,
  apertureRef,
  hallColumnsRef,
  doorOverlayLeftRef,
  doorOverlayRightRef,
  boardMountRef,
  boardPlaqueRef,
}: {
  stageRef: RefObject<HTMLDivElement | null>;
  apertureRef: RefObject<HTMLDivElement | null>;
  hallColumnsRef: RefObject<HTMLDivElement | null>;
  doorOverlayLeftRef: RefObject<HTMLDivElement | null>;
  doorOverlayRightRef: RefObject<HTMLDivElement | null>;
  boardMountRef: RefObject<HTMLDivElement | null>;
  boardPlaqueRef: RefObject<HTMLDivElement | null>;
}) {
  return (
    <div
      ref={stageRef}
      data-testid="ljcca-entrance-interior"
      aria-label="LJCCA Grand Entrance Hall"
      className="pointer-events-none fixed inset-0 z-20 h-screen w-screen overflow-hidden [contain:layout_style_paint] will-change-[opacity]"
      style={{ opacity: 0, visibility: "hidden" }}
    >
      <div
        ref={apertureRef}
        className="relative h-full w-full overflow-hidden bg-gradient-to-b from-[#040B16] via-[#09172A] to-[#050C17] will-change-transform"
        style={{ transformOrigin: "50% 54%", transform: "translate3d(0, 0, 0) scale(0.84)" }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id="tw-ent-wall-l" x1="0" y1="450" x2="380" y2="450" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#050B16" />
              <stop offset="70%" stopColor="#0E1D34" />
              <stop offset="100%" stopColor="#071120" />
            </linearGradient>
            <linearGradient id="tw-ent-wall-r" x1="1440" y1="450" x2="1060" y2="450" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#050B16" />
              <stop offset="70%" stopColor="#0E1D34" />
              <stop offset="100%" stopColor="#071120" />
            </linearGradient>
            <linearGradient id="tw-ent-floor" x1="720" y1="620" x2="720" y2="900" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#07101E" />
              <stop offset="35%" stopColor="#102038" />
              <stop offset="100%" stopColor="#040810" />
            </linearGradient>
            <radialGradient id="tw-ent-sanctuary-glow" cx="50%" cy="46%" r="48%">
              <stop offset="0%" stopColor="#F5D376" stopOpacity="0.22" />
              <stop offset="45%" stopColor="#C5983D" stopOpacity="0.09" />
              <stop offset="100%" stopColor="#081322" stopOpacity="0" />
            </radialGradient>
          </defs>

          <path d="M0 0L290 175V635L0 900V0Z" fill="url(#tw-ent-wall-l)" />
          <path d="M1440 0L1150 175V635L1440 900V0Z" fill="url(#tw-ent-wall-r)" />
          <path d="M0 0H1440L1150 175H290L0 0Z" fill="#040913" />
          <path d="M0 900L290 635H1150L1440 900H0Z" fill="url(#tw-ent-floor)" />
          <rect x="290" y="175" width="860" height="460" fill="#091527" />
          <rect x="290" y="175" width="860" height="460" fill="url(#tw-ent-sanctuary-glow)" />
        </svg>

        <div
          ref={hallColumnsRef}
          className="pointer-events-none absolute inset-0 will-change-transform"
          style={{ transformOrigin: "50% 48%" }}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 900"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-full w-full"
          >
            <path d="M58 0H142V895L58 900V0Z" fill="#091526" stroke="#C5A46D" strokeOpacity="0.24" strokeWidth="1.5" />
            <path d="M1298 0H1382V900L1298 895V0Z" fill="#091526" stroke="#C5A46D" strokeOpacity="0.24" strokeWidth="1.5" />
            <path d="M245 110H295V675H245V110Z" fill="#0B192E" stroke="#C5A46D" strokeOpacity="0.28" strokeWidth="1.2" />
            <path d="M1145 110H1195V675H1145V110Z" fill="#0B192E" stroke="#C5A46D" strokeOpacity="0.28" strokeWidth="1.2" />
          </svg>
        </div>

        <div
          ref={boardMountRef}
          className="pointer-events-none absolute left-1/2 top-[48%] z-10 w-[90vw] max-w-[760px] will-change-transform sm:w-[88vw]"
          style={{
            transformOrigin: "center center",
            transform: "translate3d(0, 0, 0) translate(-50%, -50%) scale(0.38)",
          }}
        >
          <div ref={boardPlaqueRef} className="relative mx-auto w-full will-change-transform">
            <div className="relative rounded-[6px] border border-[#C5A46D]/35 bg-gradient-to-b from-[#132642] via-[#0B192E] to-[#060E1B] p-2 shadow-2xl sm:p-4">
              <div className="relative overflow-hidden rounded-[3px] border-2 border-[#B38842]/75 bg-[linear-gradient(155deg,#0C1C32_0%,#081324_48%,#050C17_100%)] px-4 py-9 text-center shadow-[inset_0_4px_28px_rgba(0,0,0,0.88)] sm:px-14 sm:py-16">
                <div className="relative mb-3 flex justify-center sm:mb-4">
                  <TechWizardLogo size="sm" />
                </div>
                <div
                  role="text"
                  aria-label="ABOUT US"
                  className="font-wizarding relative select-none font-bold uppercase tracking-[0.16em] text-[#E9C56B] sm:tracking-[0.22em]"
                  style={{
                    fontSize: "clamp(1.75rem, 6.2vw, 4.35rem)",
                    lineHeight: 1.08,
                  }}
                >
                  ABOUT US
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          ref={doorOverlayLeftRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 border-r border-[#C5A46D]/45 bg-gradient-to-r from-[#040B16] via-[#071325] to-[#0B1C34] will-change-transform"
        />
        <div
          ref={doorOverlayRightRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-20 w-1/2 border-l border-[#C5A46D]/45 bg-gradient-to-l from-[#040B16] via-[#071325] to-[#0B1C34] will-change-transform"
        />
      </div>
    </div>
  );
}

export function VirtualWizardingViewport({
  heroNode,
  schedule,
  settings,
  footerNode,
}: {
  heroNode: ReactNode;
  schedule: PublicScheduleItem[];
  settings: PublicSiteSettings;
  footerNode?: ReactNode;
}) {
  const [activeNavIdx, setActiveNavIdx] = useState(0);
  const [portalHallActive, setPortalHallActive] = useState(false);

  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const lastInputTimeRef = useRef(0);
  const activeNavIdxRef = useRef(0);
  const portalHallActiveRef = useRef(false);
  const touchLastYRef = useRef<number | null>(null);
  const prevScrolledRef = useRef<boolean | null>(null);
  const prevHeroIdleRef = useRef<boolean | null>(null);
  const mobileMenuOpenRef = useRef(false);
  const scheduleRenderRef = useRef<() => void>(() => {});
  const snapTimerRef = useRef<number>(0);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const heroUiCacheRef = useRef<HTMLElement | null>(null);
  const heroSceneCacheRef = useRef<HTMLElement | null>(null);
  const entranceStageRef = useRef<HTMLDivElement | null>(null);
  const entranceApertureRef = useRef<HTMLDivElement | null>(null);
  const entranceColumnsRef = useRef<HTMLDivElement | null>(null);
  const entranceDoorLRef = useRef<HTMLDivElement | null>(null);
  const entranceDoorRRef = useRef<HTMLDivElement | null>(null);
  const entranceBoardMountRef = useRef<HTMLDivElement | null>(null);
  const entranceBoardPlaqueRef = useRef<HTMLDivElement | null>(null);
  const spellRenderRef = useRef<((u: number) => void) | null>(null);
  const aboutDoorStageRef = useRef<HTMLDivElement | null>(null);
  const aboutDoorHeaderRef = useRef<HTMLDivElement | null>(null);
  const aboutDoorLeftLeafRef = useRef<HTMLDivElement | null>(null);
  const aboutDoorRightLeafRef = useRef<HTMLDivElement | null>(null);
  const portalHallStageRef = useRef<HTMLDivElement | null>(null);
  const contactStageRef = useRef<HTMLDivElement | null>(null);

  const stationIdxFromProgress = useCallback((u: number): number => {
    if (u < 0.45) return 0;
    if (u < 3.1) return 1;
    if (u < 4.55) return 2;
    return 3;
  }, []);

  const progressForStationIdx = useCallback((idx: number): number => {
    switch (idx) {
      case 0:
        return 0;
      case 1:
        return 2.05;
      case 2:
        return 4.0;
      case 3:
        return 5.0;
      default:
        return 0;
    }
  }, []);

  const emitNavUpdate = useCallback((idx: number, u: number) => {
    const st = JOURNEY_STATIONS[idx] ?? JOURNEY_STATIONS[0];
    const isScrolled = u > 0.12;
    prevScrolledRef.current = isScrolled;
    window.dispatchEvent(
      new CustomEvent("tw:nav-update", {
        detail: {
          stationId: st.id,
          index: idx,
          total: JOURNEY_STATIONS.length,
          scrolled: isScrolled,
        },
      })
    );
  }, []);

  const jumpToStation = useCallback(
    (idx: number) => {
      const clampedIdx = clamp(idx, 0, JOURNEY_STATIONS.length - 1);
      lastInputTimeRef.current = performance.now();
      targetProgressRef.current = progressForStationIdx(clampedIdx);
      scheduleRenderRef.current();
    },
    [progressForStationIdx]
  );

  const applyProgressStep = useCallback((stepDelta: number) => {
    lastInputTimeRef.current = performance.now();
    targetProgressRef.current = clamp(
      targetProgressRef.current + stepDelta,
      0,
      MAX_PROGRESS
    );

    if (snapTimerRef.current) window.clearTimeout(snapTimerRef.current);
    snapTimerRef.current = window.setTimeout(() => {
      const target = targetProgressRef.current;
      const snaps = [0, 2.05, 4.0, 5.0];
      let nearest = target;
      let bestDist = 0.36;
      for (const s of snaps) {
        const d = Math.abs(target - s);
        if (d < bestDist) {
          bestDist = d;
          nearest = s;
        }
      }
      if (nearest !== target) {
        targetProgressRef.current = nearest;
        scheduleRenderRef.current();
      }
    }, 180);

    scheduleRenderRef.current();
  }, []);

  useEffect(() => {
    const navigateToId = (rawId: string) => {
      const id = rawId.replace(/^#/, "");
      if (PORTAL_HASH_IDS.has(id as PortalId)) {
        jumpToStation(2);
        window.setTimeout(() => {
          window.dispatchEvent(
            new CustomEvent("tw:open-portal", { detail: { id } })
          );
        }, 280);
        return true;
      }
      const idx = JOURNEY_STATIONS.findIndex((s) => s.id === id);
      if (idx >= 0) {
        jumpToStation(idx);
        return true;
      }
      return false;
    };

    const initialHash = window.location.hash.replace(/^#/, "");
    if (initialHash) {
      navigateToId(initialHash);
    } else {
      emitNavUpdate(0, 0);
    }

    const handleNavigate = (e: Event) => {
      const custom = e as CustomEvent<{ id?: string; index?: number }>;
      if (typeof custom.detail?.index === "number") {
        jumpToStation(custom.detail.index);
        return;
      }
      if (custom.detail?.id) {
        navigateToId(custom.detail.id);
      }
    };

    const handleHashChange = () => {
      const id = window.location.hash.replace(/^#/, "");
      if (!id || id === "home") {
        jumpToStation(0);
        return;
      }
      navigateToId(id);
    };

    const handleHashLinkClick = (e: MouseEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      const rawHref = anchor.getAttribute("href") ?? "";
      if (rawHref === "/") {
        e.preventDefault();
        if (window.location.hash) {
          window.history.pushState(null, "", "/");
        }
        jumpToStation(0);
        return;
      }
      if (rawHref.startsWith("/#") || rawHref.startsWith("#")) {
        const hashId = rawHref.replace(/^\/?#/, "");
        if (navigateToId(hashId)) {
          e.preventDefault();
          const targetHash = `/#${hashId}`;
          if (window.location.pathname === "/" && window.location.hash !== `#${hashId}`) {
            window.history.pushState(null, "", targetHash);
          }
        }
      }
    };

    window.addEventListener("tw:navigate-station", handleNavigate);
    window.addEventListener("hashchange", handleHashChange);
    window.addEventListener("popstate", handleHashChange);
    document.addEventListener("click", handleHashLinkClick);
    return () => {
      window.removeEventListener("tw:navigate-station", handleNavigate);
      window.removeEventListener("hashchange", handleHashChange);
      window.removeEventListener("popstate", handleHashChange);
      document.removeEventListener("click", handleHashLinkClick);
    };
  }, [emitNavUpdate, jumpToStation]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");

    const isBlockingInput = () => {
      if (document.body.dataset.twModalOpen === "true") return true;
      const loader = document.querySelector('[data-testid="cinematic-loader"]');
      return loader?.getAttribute("data-phase") === "playing";
    };

    const onMobileMenuToggle = (e: Event) => {
      const detail = (e as CustomEvent<{ open?: boolean }>).detail;
      mobileMenuOpenRef.current = Boolean(detail?.open);
      if (mobileMenuOpenRef.current) touchLastYRef.current = null;
    };
    window.addEventListener("tw:mobile-menu-toggle", onMobileMenuToggle);

    const onWheel = (e: WheelEvent) => {
      if (isBlockingInput() || mobileMenuOpenRef.current) return;
      const el = e.target instanceof Element ? e.target : null;
      if (
        el?.closest("[data-hat-dialog='true']") ||
        el?.closest("#mobile-navigation-drawer")
      ) {
        return;
      }
      e.preventDefault();
      if (mq.matches) {
        if (Math.abs(e.deltaY) > 12 && performance.now() - lastInputTimeRef.current > 260) {
          jumpToStation(activeNavIdxRef.current + (e.deltaY > 0 ? 1 : -1));
        }
        return;
      }
      applyProgressStep(clamp(e.deltaY, -120, 120) * 0.0022);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (isBlockingInput() || mobileMenuOpenRef.current || e.touches.length === 0) return;
      touchLastYRef.current = e.touches[0].clientY;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (
        isBlockingInput() ||
        mobileMenuOpenRef.current ||
        touchLastYRef.current === null ||
        e.touches.length === 0
      ) {
        return;
      }
      const el = e.target instanceof Element ? e.target : null;
      if (
        el?.closest("[data-hat-dialog='true']") ||
        el?.closest("#mobile-navigation-drawer")
      ) {
        return;
      }
      const currentY = e.touches[0].clientY;
      const dy = touchLastYRef.current - currentY;
      touchLastYRef.current = currentY;
      if (Math.abs(dy) < 1) return;
      e.preventDefault();
      if (!mq.matches) {
        applyProgressStep(clamp(dy, -100, 100) * 0.003);
      }
    };

    const onTouchEnd = () => {
      touchLastYRef.current = null;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isBlockingInput() || mobileMenuOpenRef.current) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (["ArrowDown", "PageDown", "Space"].includes(e.code)) {
        e.preventDefault();
        applyProgressStep(0.45);
      } else if (["ArrowUp", "PageUp"].includes(e.code)) {
        e.preventDefault();
        applyProgressStep(-0.45);
      }
    };

    let rafId = 0;
    let lastFrame = performance.now();
    let dirtyLayout = true;
    let lastRenderedU = -1;

    const onResize = () => {
      dirtyLayout = true;
      scheduleRender();
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);

    const applyVisualState = (u: number) => {
      const anchor = getLjccaPortalAnchor(window.innerWidth || 1440, window.innerHeight || 900);

      // 1. HERO
      const heroEl = heroRef.current;
      if (heroEl) {
        const heroIdle = u <= 0.015;
        if (prevHeroIdleRef.current !== heroIdle) {
          prevHeroIdleRef.current = heroIdle;
          heroEl.dataset.heroIdle = heroIdle ? "true" : "false";
        }
        if (u <= 0.004) {
          heroEl.style.opacity = "1";
          heroEl.style.visibility = "visible";
          heroEl.style.pointerEvents = "auto";
          heroEl.style.transform = "translate3d(0, 0, 0)";
        } else if (u >= 0.96) {
          heroEl.style.opacity = "0";
          heroEl.style.visibility = "hidden";
          heroEl.style.pointerEvents = "none";
        } else {
          const heroAlpha = 1 - smoothstep(0.08, 0.94, u);
          heroEl.style.opacity = heroAlpha.toFixed(4);
          heroEl.style.visibility = heroAlpha > 0.01 ? "visible" : "hidden";
          heroEl.style.pointerEvents = heroAlpha > 0.45 ? "auto" : "none";
          heroEl.style.transform = "translate3d(0, 0, 0)";
        }

        if (!heroUiCacheRef.current) {
          heroUiCacheRef.current = heroEl.querySelector('[data-hero-ui="true"]') as HTMLElement | null;
        }
        if (heroUiCacheRef.current) {
          const uiAlpha = 1 - smoothstep(0.03, 0.36, u);
          heroUiCacheRef.current.style.opacity = uiAlpha.toFixed(4);
          heroUiCacheRef.current.style.transform = `translate3d(0, ${(-smoothstep(0.03, 0.36, u) * 14).toFixed(1)}px, 0)`;
        }
        if (!heroSceneCacheRef.current) {
          heroSceneCacheRef.current = heroEl.querySelector('[data-hero-scene="true"]') as HTMLElement | null;
        }
        if (heroSceneCacheRef.current) {
          const sceneZoom = 1 + smoothstep(0.08, 0.92, u) * 0.22;
          heroSceneCacheRef.current.style.transformOrigin = `${(anchor.doorX * 100).toFixed(2)}% ${(anchor.doorY * 100).toFixed(2)}%`;
          heroSceneCacheRef.current.style.transform = `translate3d(0, 0, 0) scale(${sceneZoom.toFixed(4)})`;
        }
      }

      // 2. GRAND SPELL CANVAS
      spellRenderRef.current?.(u);

      // 3. LJCCA ENTRANCE INTERIOR
      const entStage = entranceStageRef.current;
      if (entStage) {
        const entIn = smoothstep(0.35, 0.85, u);
        const entOut = 1 - smoothstep(1.38, 1.85, u);
        const entAlpha = entIn * entOut;
        entStage.style.opacity = entAlpha.toFixed(4);
        entStage.style.visibility = entAlpha > 0.01 ? "visible" : "hidden";
      }

      // 4. ABOUT CASTLE DOOR (Materializes u=1.22..2.02, Opens u=3.05..3.68)
      const aboutDoorEl = aboutDoorStageRef.current;
      if (aboutDoorEl) {
        const doorActive = u >= 1.2 && u <= 3.85;
        if (!doorActive) {
          aboutDoorEl.style.opacity = "0";
          aboutDoorEl.style.visibility = "hidden";
          aboutDoorEl.style.pointerEvents = "none";
        } else {
          const doorIn = smoothstep(1.22, 2.02, u);
          const doorOut = 1 - smoothstep(3.46, 3.82, u);
          const doorAlpha = doorIn * doorOut;
          const enterScale =
            u <= 2.05 ? 0.94 + smoothstep(1.22, 2.02, u) * 0.06 : 1.0;

          aboutDoorEl.style.opacity = doorAlpha.toFixed(4);
          aboutDoorEl.style.visibility = doorAlpha > 0.01 ? "visible" : "hidden";
          aboutDoorEl.style.pointerEvents = u >= 1.9 && u <= 3.12 ? "auto" : "none";
          aboutDoorEl.style.transform = `translate3d(0, 0, 0) scale(${enterScale.toFixed(4)})`;

          const openAmt = smoothstep(3.05, 3.68, u);
          aboutDoorEl.style.setProperty("--tw-door-deg", `${(openAmt * 80).toFixed(2)}deg`);
          if (aboutDoorLeftLeafRef.current) {
            aboutDoorLeftLeafRef.current.style.transform = `rotateY(${(openAmt * 80).toFixed(2)}deg)`;
          }
          if (aboutDoorRightLeafRef.current) {
            aboutDoorRightLeafRef.current.style.transform = `rotateY(${(-openAmt * 80).toFixed(2)}deg)`;
          }
          if (aboutDoorHeaderRef.current) {
            const headerFade = 1 - smoothstep(3.02, 3.35, u);
            aboutDoorHeaderRef.current.style.opacity = headerFade.toFixed(4);
          }
        }
      }

      // 5. GRAND PORTAL HALL (Revealed behind opening About Door u >= 3.02, fades out for Contact u=4.4..4.9)
      const portalEl = portalHallStageRef.current;
      const portalIn = smoothstep(3.02, 3.55, u);
      const portalOut = 1 - smoothstep(4.42, 4.92, u);
      const portalAlpha = portalIn * portalOut;
      const isPortalVisible = portalAlpha > 0.02;

      if (portalEl) {
        portalEl.style.opacity = portalAlpha.toFixed(4);
        portalEl.style.visibility = isPortalVisible ? "visible" : "hidden";
        portalEl.style.pointerEvents = portalAlpha > 0.45 ? "auto" : "none";
      }

      if (isPortalVisible !== portalHallActiveRef.current) {
        portalHallActiveRef.current = isPortalVisible;
        setPortalHallActive(isPortalVisible);
      }

      // 6. CONTACT & VENUE DIRECTORY (u = 4.45..5.0)
      const contactEl = contactStageRef.current;
      if (contactEl) {
        const contactAlpha = smoothstep(4.45, 4.95, u);
        contactEl.style.opacity = contactAlpha.toFixed(4);
        contactEl.style.visibility = contactAlpha > 0.01 ? "visible" : "hidden";
        contactEl.style.pointerEvents = contactAlpha > 0.5 ? "auto" : "none";
      }

      // Sync NavBar highlight
      const navIdx = stationIdxFromProgress(u);
      const isScrolled = u > 0.12;
      if (navIdx !== activeNavIdxRef.current) {
        activeNavIdxRef.current = navIdx;
        setActiveNavIdx(navIdx);
        emitNavUpdate(navIdx, u);
      } else if (isScrolled !== prevScrolledRef.current) {
        prevScrolledRef.current = isScrolled;
        window.dispatchEvent(
          new CustomEvent("tw:scroll-nav-tint", {
            detail: { scrolled: isScrolled },
          })
        );
      }

      if (stageRef.current) {
        stageRef.current.dataset.journeyProgress = u.toFixed(3);
        stageRef.current.dataset.activeStation = JOURNEY_STATIONS[navIdx].id;
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      const dt = Math.min(0.08, Math.max(0.001, (now - lastFrame) / 1000));
      lastFrame = now;

      const prev = currentProgressRef.current;
      const blend = mq.matches ? 1 : 1 - Math.exp(-12.5 * dt);
      const remaining = targetProgressRef.current - prev;
      const next =
        Math.abs(remaining) < 0.00025
          ? targetProgressRef.current
          : prev + remaining * blend;

      currentProgressRef.current = next;

      if (dirtyLayout || Math.abs(next - lastRenderedU) > 0.0001) {
        dirtyLayout = false;
        lastRenderedU = next;
        applyVisualState(next);
      }

      if (Math.abs(targetProgressRef.current - next) > 0.00025) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const scheduleRender = () => {
      if (!rafId) {
        lastFrame = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };
    scheduleRenderRef.current = scheduleRender;
    scheduleRender();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (snapTimerRef.current) window.clearTimeout(snapTimerRef.current);
      window.removeEventListener("tw:mobile-menu-toggle", onMobileMenuToggle);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [applyProgressStep, emitNavUpdate, jumpToStation, stationIdxFromProgress]);

  const activeMeta = useMemo(
    () => JOURNEY_STATIONS[activeNavIdx] ?? JOURNEY_STATIONS[0],
    [activeNavIdx]
  );

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("tw:mobile-dock-toggle", {
        detail: { active: activeNavIdx > 0 },
      })
    );
    return () => {
      window.dispatchEvent(
        new CustomEvent("tw:mobile-dock-toggle", { detail: { active: false } })
      );
    };
  }, [activeNavIdx]);

  return (
    <div
      ref={stageRef}
      data-testid="virtual-journey-viewport"
      data-active-station={activeMeta.id}
      data-journey-progress="0.000"
      className="tw-svh-screen relative w-screen overflow-hidden bg-[#071222]"
    >
      {/* ENTRANCE HERO COURTYARD (`#home`) */}
      <section
        id="home"
        ref={heroRef}
        data-hero-idle="true"
        aria-hidden={activeNavIdx !== 0}
        className="tw-svh-screen fixed inset-0 z-10 w-screen overflow-hidden [contain:layout_style_paint] will-change-transform"
        style={{ opacity: 1, visibility: "visible", pointerEvents: "auto" }}
      >
        {heroNode}
      </section>

      {/* LJCCA GROUND-FLOOR GRAND ENTRANCE INTERIOR */}
      <LjccaEntranceInteriorStage
        stageRef={entranceStageRef}
        apertureRef={entranceApertureRef}
        hallColumnsRef={entranceColumnsRef}
        doorOverlayLeftRef={entranceDoorLRef}
        doorOverlayRightRef={entranceDoorRRef}
        boardMountRef={entranceBoardMountRef}
        boardPlaqueRef={entranceBoardPlaqueRef}
      />

      {/* SCROLL-SCRUBBED SPELL VFX */}
      <GrandSpellCanvas renderFnRef={spellRenderRef} />

      {/* ABOUT CASTLE DOOR (Closes for reading, 3D hinges swing open into Grand Portal Hall) */}
      <AboutCastleDoor
        stageRef={aboutDoorStageRef}
        headerRef={aboutDoorHeaderRef}
        leftLeafRef={aboutDoorLeftLeafRef}
        rightLeafRef={aboutDoorRightLeafRef}
      />

      {/* NEW GRAND PORTAL HALL (Replaces old corridor, walking character & notice boards) */}
      <section
        id="portals"
        ref={portalHallStageRef}
        aria-label="Grand Portal Hall"
        className="tw-svh-screen fixed inset-0 z-30 w-screen overflow-hidden"
        style={{ opacity: 0, visibility: "hidden", pointerEvents: "none" }}
      >
        <GrandPortalHall
          active={portalHallActive}
          schedule={schedule}
          settings={settings}
        />
      </section>

      {/* CONTACT & VENUE DIRECTORY (`#contact`) */}
      <section
        id="contact"
        ref={contactStageRef}
        aria-label="Contact and Venue Directory"
        className="tw-svh-screen fixed inset-0 z-35 flex w-screen items-center justify-center overflow-y-auto bg-[#0D1014]/96 px-4 py-20"
        style={{ opacity: 0, visibility: "hidden", pointerEvents: "none" }}
      >
        <div className="mx-auto w-full max-w-6xl rounded-2xl border border-[#D6AD60]/45 bg-[#121417]/95 p-6 shadow-2xl sm:p-10">
          {footerNode}
        </div>
      </section>

      {/* Mobile Bottom Journey Dock */}
      {activeNavIdx > 0 && (
        <nav
          aria-label="Mobile hallway navigation"
          style={{
            bottom: "max(0.75rem, env(safe-area-inset-bottom))",
            left: "max(0.75rem, env(safe-area-inset-left))",
            right: "max(0.75rem, env(safe-area-inset-right))",
          }}
          className="no-print fixed z-[47] mx-auto flex max-w-md items-center justify-between gap-2 rounded-2xl border border-[#D6AD60]/55 bg-[#091526]/96 p-1.5 shadow-2xl lg:hidden"
        >
          <button
            type="button"
            onClick={() => jumpToStation(activeNavIdx - 1)}
            aria-label="Previous section"
            className="font-wizarding inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1 rounded-xl border border-white/15 bg-[#102B4C]/85 px-3 text-xs font-semibold uppercase tracking-wider text-[#F4EBD5]"
          >
            <ChevronLeft className="h-4 w-4 shrink-0" />
            <span className="hidden min-[360px]:inline">Prev</span>
          </button>

          <button
            type="button"
            onClick={() => jumpToStation(0)}
            className="flex min-h-[44px] min-w-0 flex-1 flex-col items-center justify-center rounded-xl px-2 py-1 text-center"
          >
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D6AD60]">
              {activeMeta.chamberLabel}
            </span>
            <span className="font-wizarding w-full truncate text-sm font-bold uppercase tracking-wider text-[#F2CC65]">
              {activeMeta.shortLabel}
            </span>
          </button>

          {activeNavIdx + 1 < JOURNEY_STATIONS.length ? (
            <button
              type="button"
              onClick={() => jumpToStation(activeNavIdx + 1)}
              aria-label="Next section"
              className="font-wizarding inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1 rounded-xl border border-[#D6AD60]/55 bg-[#740F20]/90 px-3 text-xs font-semibold uppercase tracking-wider text-[#F4EBD5]"
            >
              <span className="hidden min-[360px]:inline">Next</span>
              <ChevronRight className="h-4 w-4 shrink-0" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => jumpToStation(0)}
              aria-label="Return to Home"
              className="font-wizarding inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1 rounded-xl border border-[#D6AD60]/55 bg-[#740F20]/90 px-3 text-xs font-semibold uppercase tracking-wider text-[#F4EBD5]"
            >
              <Home className="h-4 w-4 shrink-0" />
              <span className="hidden min-[360px]:inline">Home</span>
            </button>
          )}
        </nav>
      )}
    </div>
  );
}
