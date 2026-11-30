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
import { TechWizardLogo } from "@/components/public/TechWizardLogo";

export type ClassroomHouseTone =
  | "burgundy"
  | "emerald"
  | "midnight"
  | "amber"
  | "portal"
  | "courtyard";

export interface StationMeta {
  id:
    | "home"
    | "about"
    | "schedule"
    | "workshops"
    | "tech-gallery"
    | "portals"
    | "contact";
  shortLabel: string;
  chamberLabel: string;
  boardTitle: string;
  teaserEyebrow: string;
  teaserHighlight: string;
  teaserActionHint: string;
  tone: ClassroomHouseTone;
  lightTextOnDark?: boolean;
}

export const JOURNEY_STATIONS: readonly StationMeta[] = [
  {
    id: "home",
    shortLabel: "Gate",
    chamberLabel: "Entrance",
    boardTitle: "LJCCA Main Courtyard",
    teaserEyebrow: "Entrance",
    teaserHighlight: "Enter College Hallway",
    teaserActionHint: "Scroll to begin tour",
    tone: "midnight",
    lightTextOnDark: true,
  },
  {
    id: "about",
    shortLabel: "About",
    chamberLabel: "Chamber I",
    boardTitle: "About TECH WIZARD 2027",
    teaserEyebrow: "Hosted by LJCCA & AiRA Lab",
    teaserHighlight: "Seven days of student innovation, craft & discovery",
    teaserActionHint: "Scroll to cast reveal spell",
    tone: "burgundy",
    lightTextOnDark: true,
  },
  {
    id: "schedule",
    shortLabel: "Schedule",
    chamberLabel: "Chamber II",
    boardTitle: "Official 7-Day Schedule",
    teaserEyebrow: "18–24 January 2027",
    teaserHighlight: "Workshops, 24h Sprints & External Visitor Passes",
    teaserActionHint: "Scroll to unlock full calendar",
    tone: "emerald",
    lightTextOnDark: true,
  },
  {
    id: "workshops",
    shortLabel: "Workshops",
    chamberLabel: "Chamber III",
    boardTitle: "Workshops & Hackathons",
    teaserEyebrow: "Technical Mastery",
    teaserHighlight: "Bhavesh & Thakkar streams plus Closing Ceremony",
    teaserActionHint: "Scroll to inspect tracks",
    tone: "midnight",
    lightTextOnDark: true,
  },
  {
    id: "tech-gallery",
    shortLabel: "Gallery",
    chamberLabel: "Chamber IV",
    boardTitle: "The Tech Gallery",
    teaserEyebrow: "Flagship Exhibition • 21–22 Jan",
    teaserHighlight: "Showcase student builds or claim visitor entry passes",
    teaserActionHint: "Scroll to enter gallery notice",
    tone: "amber",
    lightTextOnDark: false,
  },
  {
    id: "portals",
    shortLabel: "Portals",
    chamberLabel: "Chamber V",
    boardTitle: "Registry & Visitor Passes",
    teaserEyebrow: "Portals & Digital QR",
    teaserHighlight: "Submit a project roster or generate QR entry passes",
    teaserActionHint: "Scroll to open portals",
    tone: "portal",
    lightTextOnDark: true,
  },
  {
    id: "contact",
    shortLabel: "Contact",
    chamberLabel: "Directory",
    boardTitle: "Venue & Quick Portals",
    teaserEyebrow: "LJCCA Ahmedabad",
    teaserHighlight: "Venue directions, organizer contact & quick links",
    teaserActionHint: "Scroll to view directory",
    tone: "courtyard",
    lightTextOnDark: true,
  },
] as const;

const BOARD_STATIONS = JOURNEY_STATIONS.slice(1);
// 0: Hero -> 1: LJCCA Ground Floor / Doors -> 2: ABOUT US Board Focus -> 3: #about Content
// -> 4/5 Schedule -> 6/7 Workshops -> 8/9 Tech Gallery -> 10/11 Portals -> 12/13 Contact
const MAX_PROGRESS = BOARD_STATIONS.length * 2 + 1; // 13
const NUM_DEPTH_BAYS = 6;

interface TonePalette {
  boardFrame: string;
  boardSurface: string;
  badgeBg: string;
  badgeText: string;
  teaserAccent: string;
}

const HOUSE_PALETTES: Record<ClassroomHouseTone, TonePalette> = {
  burgundy: {
    boardFrame: "border-[#8D6936]/85 bg-[#26120D] shadow-2xl",
    boardSurface: "from-[#4A0B17]/97 via-[#5F0F1E]/97 to-[#420914]/97",
    badgeBg: "border-[#D6AD60]/60 bg-[#2D070F]/95",
    badgeText: "text-[#F2CC65]",
    teaserAccent: "border-[#D6AD60]/50 bg-[#3B0812]/90 text-[#F4EBD5]",
  },
  emerald: {
    boardFrame: "border-[#607E71]/80 bg-[#0D1E19] shadow-2xl",
    boardSurface: "from-[#0D2B22]/97 via-[#12392E]/97 to-[#0D261F]/97",
    badgeBg: "border-[#BFC8C4]/50 bg-[#0B1C17]/95",
    badgeText: "text-[#E1EBE7]",
    teaserAccent: "border-[#BFC8C4]/40 bg-[#0D241C]/90 text-[#F4EBD5]",
  },
  midnight: {
    boardFrame: "border-[#916A3F]/80 bg-[#0A172A] shadow-2xl",
    boardSurface: "from-[#0C203A]/97 via-[#102A4A]/97 to-[#0A1A30]/97",
    badgeBg: "border-[#A87545]/60 bg-[#081526]/95",
    badgeText: "text-[#F2CC65]",
    teaserAccent: "border-[#A87545]/50 bg-[#09182D]/90 text-[#F4EBD5]",
  },
  amber: {
    boardFrame: "border-[#9B7530]/85 bg-[#2A1D10] shadow-2xl",
    boardSurface: "from-[#F6ECD2] via-[#F2E5C4] to-[#EADAB1]",
    badgeBg: "border-[#C59835]/65 bg-[#2A1C0D]/95",
    badgeText: "text-[#F5D376]",
    teaserAccent: "border-[#740F20]/40 bg-[#191919]/92 text-[#F4EBD5]",
  },
  portal: {
    boardFrame: "border-[#8D6936]/80 bg-[#1B1110] shadow-2xl",
    boardSurface: "from-[#102620]/97 via-[#15201D]/97 to-[#340C16]/97",
    badgeBg: "border-[#D6AD60]/55 bg-[#1B0B10]/95",
    badgeText: "text-[#F2CC65]",
    teaserAccent: "border-[#D6AD60]/45 bg-[#16181A]/90 text-[#F4EBD5]",
  },
  courtyard: {
    boardFrame: "border-[#8D6936]/80 bg-[#14171E] shadow-2xl",
    boardSurface: "from-[#12151B]/98 via-[#151921]/98 to-[#0F1218]/98",
    badgeBg: "border-[#D6AD60]/50 bg-[#181B22]/95",
    badgeText: "text-[#F2CC65]",
    teaserAccent: "border-[#D6AD60]/40 bg-[#171A22]/92 text-[#F4EBD5]",
  },
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / Math.max(0.0001, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Rear 3/4 Harry Potter student rig with walking strides and a subtle golden
 * Lumos glow & drifting sparkles strictly at the wand tip when preparing/casting.
 */
function HarryHallwayRig() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative mx-auto h-full w-full"
    >
      {/* Grounded contact shadow on corridor carpet */}
      <div
        className="absolute bottom-[4%] left-1/2 h-[10%] w-[58%] -translate-x-1/2 rounded-full bg-black/60 blur-[4px]"
        style={{
          transform:
            "translate3d(-50%, 0, 0) scaleX(calc(1 + var(--hw-stride-abs, 0) * 0.14))",
        }}
      />

      {/* Body subtle gait bob & slight turn toward wall board during spell cast */}
      <div
        className="h-full w-full will-change-transform"
        style={{
          transform:
            "translate3d(0, calc(var(--hw-stride-abs, 0) * -5px), 0) rotate(calc(var(--hw-stride-sin, 0) * 1.4deg + var(--hw-cast, 0) * 3.5deg))",
        }}
      >
        <svg
          viewBox="0 0 150 205"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full overflow-visible"
        >
          <defs>
            <linearGradient
              id="tw-harry-walk-robe"
              x1="60"
              y1="48"
              x2="60"
              y2="178"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#141F32" />
              <stop offset="55%" stopColor="#0E1624" />
              <stop offset="100%" stopColor="#080D16" />
            </linearGradient>
            <linearGradient
              id="tw-harry-walk-lining"
              x1="60"
              y1="68"
              x2="60"
              y2="168"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#721121" />
              <stop offset="100%" stopColor="#3B0710" />
            </linearGradient>
            <radialGradient id="tw-harry-wand-orb" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFDF4" stopOpacity="0.95" />
              <stop offset="32%" stopColor="#F5D376" stopOpacity="0.72" />
              <stop offset="68%" stopColor="#D6AD60" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#D6AD60" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Left boot stride */}
          <g
            style={{
              transformBox: "fill-box",
              transformOrigin: "center top",
              transform:
                "translate3d(0, calc(var(--hw-leg-l, 0) * -6px), 0) scaleY(calc(1 - var(--hw-leg-l, 0) * 0.1))",
            }}
          >
            <path d="M44 150H54L52 183H43L44 150Z" fill="#0B111C" />
            <ellipse cx="47.5" cy="184.5" rx="6.5" ry="3.8" fill="#06090F" />
          </g>

          {/* Right boot stride */}
          <g
            style={{
              transformBox: "fill-box",
              transformOrigin: "center top",
              transform:
                "translate3d(0, calc(var(--hw-leg-r, 0) * -6px), 0) scaleY(calc(1 - var(--hw-leg-r, 0) * 0.1))",
            }}
          >
            <path d="M66 150H76L77 183H68L66 150Z" fill="#0B111C" />
            <ellipse cx="72.5" cy="184.5" rx="6.5" ry="3.8" fill="#06090F" />
          </g>

          {/* Left arm */}
          <g
            style={{
              transformBox: "fill-box",
              transformOrigin: "center top",
              transform:
                "rotate(calc(var(--hw-stride-sin, 0) * -4.8deg + var(--hw-cast, 0) * 6deg))",
            }}
          >
            <path
              d="M35 66C29 88 26 112 28 134L36 135C37 114 39 92 42 71Z"
              fill="#0D1524"
              stroke="#C5A46D"
              strokeOpacity="0.24"
              strokeWidth="0.7"
            />
          </g>

          {/* Robe Cloak Pleats */}
          <g
            style={{
              transformBox: "fill-box",
              transformOrigin: "center top",
              transform:
                "skewX(calc(var(--hw-stride-sin, 0) * 1.9deg)) scaleX(calc(1 + var(--hw-stride-abs, 0) * 0.045))",
            }}
          >
            <path
              d="M39 58C44 52 76 52 81 58L91 163C80 168 68 167 60 165C52 167 40 168 29 163L39 58Z"
              fill="url(#tw-harry-walk-robe)"
              stroke="#C5A46D"
              strokeOpacity="0.34"
              strokeWidth="0.9"
            />
            <path
              d="M55 72L65 72L68 164L52 164Z"
              fill="url(#tw-harry-walk-lining)"
              fillOpacity="0.75"
            />
            <path
              d="M46 84L41 162M74 84L79 162"
              stroke="#C5A46D"
              strokeOpacity="0.18"
              strokeWidth="0.8"
            />
          </g>

          {/* Right Arm + Normal Wooden Wand with Subtle Warm Wand-Tip Glow & Tiny Sparkles ONLY */}
          <g
            style={{
              transformOrigin: "82px 68px",
              transform:
                "rotate(calc(var(--hw-stride-sin, 0) * 4.2deg + var(--hw-cast, 0) * -76deg))",
            }}
          >
            <path
              d="M80 65C87 86 90 109 89 131L81 132C80 112 78 90 75 70Z"
              fill="#0E1728"
              stroke="#C5A46D"
              strokeOpacity="0.32"
              strokeWidth="0.8"
            />
            <circle cx="85" cy="133" r="3.4" fill="#E3B998" />
            {/* Natural carved wooden wand */}
            <path
              d="M86 134L98 166"
              stroke="#4E2A14"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M86 134L98 166"
              stroke="#C5A46D"
              strokeWidth="0.55"
              strokeOpacity="0.38"
              strokeLinecap="round"
            />

            {/* Soft warm golden magical glow ONLY around wand tip */}
            <g data-testid="wand-tip-glow">
              <circle
                cx="98.5"
                cy="167"
                r="14"
                fill="url(#tw-harry-wand-orb)"
                style={{
                  opacity: "calc(0.22 + var(--hw-wand-glow, 0) * 0.78)",
                  transformOrigin: "98.5px 167px",
                  transform: "scale(calc(0.65 + var(--hw-wand-glow, 0) * 0.6))",
                }}
              />
              <circle
                cx="98.5"
                cy="167"
                r="2.1"
                fill="#FFFDF0"
                style={{ opacity: "calc(0.28 + var(--hw-wand-glow, 0) * 0.72)" }}
              />
              {/* Delicate golden sparkles tightly clustered near wand tip */}
              <circle
                cx="92"
                cy="161"
                r="1.3"
                fill="#F5D376"
                style={{ opacity: "calc(var(--hw-wand-glow, 0) * 0.85)" }}
              />
              <circle
                cx="105.5"
                cy="162.5"
                r="1.1"
                fill="#FFF6CC"
                style={{ opacity: "calc(var(--hw-wand-glow, 0) * 0.75)" }}
              />
              <circle
                cx="103"
                cy="173"
                r="1.4"
                fill="#F2CC65"
                style={{ opacity: "calc(var(--hw-wand-glow, 0) * 0.8)" }}
              />
              <circle
                cx="94.5"
                cy="173.5"
                r="1"
                fill="#F5D376"
                style={{ opacity: "calc(var(--hw-wand-glow, 0) * 0.7)" }}
              />
            </g>
          </g>

          {/* Gryffindor Scarf Tail */}
          <g
            style={{
              transformBox: "fill-box",
              transformOrigin: "center top",
              transform: "rotate(calc(var(--hw-stride-sin, 0) * 3.4deg))",
            }}
          >
            <path
              d="M47 47C55 44 65 44 73 47L75 56C65 59 55 59 45 56Z"
              fill="#7E1325"
              stroke="#D6AD60"
              strokeOpacity="0.45"
              strokeWidth="0.7"
            />
            <path d="M55 56L63 56L66 96L57 98Z" fill="#740F20" />
            <path
              d="M56.2 66L63.8 66M56.5 76L64.4 76M56.8 86L65 86"
              stroke="#E4B83F"
              strokeWidth="2.1"
            />
          </g>

          {/* Harry Windswept Rear Head Silhouette & Warm Sconce Rim Light */}
          <path
            d="M44 33C42 21 50 13 60 13C70 13 77 20 76 32C78 35 76 40 73 43C69 47 64 47 60 47C51 47 45 41 44 33Z"
            fill="#0D1017"
          />
          <path
            d="M47 20C52 14 67 14 73 20M39 58C44 53 76 53 81 58"
            stroke="#DFBE82"
            strokeOpacity="0.38"
            strokeWidth="0.95"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}

/**
 * Physical Carved Oak Notice Board on the corridor side wall that transforms cleanly
 * from a compact teaser board on the wall into full-screen presentation on spell cast.
 */
function MorphingNoticeBoardShell({
  station,
  presentation,
  spellGlow,
  fullContent,
  onPrevStation,
  onNextStation,
  onHomeStation,
  hasNext,
}: {
  station: StationMeta;
  presentation: "teaser" | "zooming" | "fullscreen";
  spellGlow: boolean;
  fullContent: ReactNode;
  onPrevStation: () => void;
  onNextStation: () => void;
  onHomeStation: () => void;
  hasNext: boolean;
}) {
  const palette = HOUSE_PALETTES[station.tone];

  return (
    <div
      data-board-shell={station.id}
      data-presentation={presentation}
      className="tw-board-shell relative h-full w-full"
    >
      <div
        className={`relative h-full w-full rounded-2xl border-[4px] p-1 sm:border-[8px] sm:p-2 ${palette.boardFrame} ${
          spellGlow
            ? "ring-2 ring-[#F5D376]/75 shadow-[0_0_24px_rgba(242,204,101,0.3)]"
            : ""
        }`}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-2 top-2 z-20 h-2.5 w-2.5 rounded-full border border-[#F5D376]/70 bg-[#9C763B] sm:left-2.5 sm:top-2.5 sm:h-3 sm:w-3"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-2 top-2 z-20 h-2.5 w-2.5 rounded-full border border-[#F5D376]/70 bg-[#9C763B] sm:right-2.5 sm:top-2.5 sm:h-3 sm:w-3"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 left-2 z-20 h-2.5 w-2.5 rounded-full border border-[#F5D376]/70 bg-[#9C763B] sm:bottom-2.5 sm:left-2.5 sm:h-3 sm:w-3"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 right-2 z-20 h-2.5 w-2.5 rounded-full border border-[#F5D376]/70 bg-[#9C763B] sm:bottom-2.5 sm:right-2.5 sm:h-3 sm:w-3"
        />

        <div
          className={`relative h-full w-full overflow-hidden rounded-xl border border-[#C5A46D]/35 bg-gradient-to-b ${palette.boardSurface} ${
            station.lightTextOnDark !== false ? "text-[#F4EBD5]" : "text-[#191919]"
          }`}
        >
          {/* STATE A: Compact Side-Wall Teaser */}
          <div className="tw-board-teaser absolute inset-0 flex flex-col items-center justify-center p-4 text-center sm:p-10">
            <div className="tw-board-teaser-inner flex w-full max-w-xl flex-col items-center border-y border-[#C5A46D]/30 py-7 sm:max-w-none sm:border-0 sm:py-0">
              <div
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-bold uppercase tracking-[0.18em] shadow-md sm:gap-3 sm:px-6 sm:py-2 sm:text-lg ${palette.badgeBg} ${palette.badgeText}`}
              >
                <span className="h-2.5 w-2.5 rounded-full bg-[#F2CC65]" />
                <span>{station.chamberLabel}</span>
              </div>

              <h3 className="font-display mt-4 text-[36px] font-bold leading-[1.1] min-[390px]:text-[40px] sm:mt-8 sm:text-5xl lg:text-6xl">
                {station.boardTitle}
              </h3>

              <div
                className={`mt-4 w-full max-w-xl rounded-2xl border-2 px-5 py-4 shadow-xl sm:mt-8 sm:px-8 sm:py-7 ${palette.teaserAccent}`}
              >
                <p className="font-serif-accent text-sm font-semibold uppercase tracking-[0.16em] text-[#D6AD60] min-[390px]:text-base sm:text-xl sm:tracking-[0.18em]">
                  {station.teaserEyebrow}
                </p>
                <p className="mt-2 text-lg font-medium leading-snug min-[390px]:text-xl sm:mt-3 sm:text-2xl lg:text-3xl">
                  {station.teaserHighlight}
                </p>
              </div>

              <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#D6AD60]/50 bg-black/45 px-5 py-2 text-sm font-semibold uppercase tracking-[0.14em] text-[#F5D376] min-[390px]:text-base sm:mt-9 sm:gap-3 sm:px-6 sm:py-2.5 sm:text-lg">
                <span className="h-2 w-2 rounded-full bg-[#F5D376]" />
                {station.teaserActionHint}
              </p>
            </div>
          </div>

          {/* STATE B: Full-Screen Section Content */}
          <div
            data-board-scroll="true"
            data-board-active={presentation === "fullscreen" ? "true" : "false"}
            className="tw-board-content tw-board-full thin-scrollbar relative h-full w-full overflow-y-auto overscroll-contain px-3 py-3.5 sm:px-8 sm:py-8 lg:px-10"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#C5A46D]/25 pb-3 sm:mb-5">
              <div
                className={`inline-flex max-w-full items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.15em] sm:gap-2 sm:px-3.5 sm:tracking-[0.2em] ${palette.badgeBg} ${palette.badgeText}`}
              >
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#F2CC65]" />
                <span className="shrink-0">{station.chamberLabel}</span>
                <span className="opacity-45">•</span>
                <span className="truncate">{station.boardTitle}</span>
              </div>
              <span className="hidden text-[11px] font-medium uppercase tracking-[0.18em] opacity-65 lg:inline">
                Scroll to return to hallway
              </span>
              <div className="flex items-center gap-1.5 lg:hidden">
                <button
                  type="button"
                  onClick={onPrevStation}
                  aria-label="Back to previous chapter"
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#C5A46D]/45 bg-black/30 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-current hover:bg-black/45"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={onHomeStation}
                  aria-label="Return to Home"
                  className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-[#C5A46D]/40 bg-black/25 p-1.5 text-current hover:bg-black/45"
                >
                  <Home className="h-3.5 w-3.5" />
                </button>
                {hasNext && (
                  <button
                    type="button"
                    onClick={onNextStation}
                    aria-label="Continue to next chapter"
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#C5A46D]/55 bg-[#D6AD60]/20 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-current hover:bg-[#D6AD60]/35"
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {fullContent}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Layered LJCCA Ground-Floor Grand Entrance Hall + Monumental Stone & Antique-Gold
 * "ABOUT US" Architectural Wall Sign bridging building entry into About Us content.
 */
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
      {/* Pure GPU-composited interior scale & reveal layer behind the parting threshold doors (zero clip-path repaint) */}
      <div
        ref={apertureRef}
        className="relative h-full w-full overflow-hidden bg-gradient-to-b from-[#040B16] via-[#09172A] to-[#050C17] will-change-transform"
        style={{ transformOrigin: "50% 54%", transform: "translate3d(0, 0, 0) scale(0.84)" }}
      >
        {/* Static architectural stone lobby shell */}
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
            <linearGradient id="tw-ent-floor-sheen" x1="720" y1="620" x2="720" y2="900" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F2CC65" stopOpacity="0.16" />
              <stop offset="55%" stopColor="#C5A46D" stopOpacity="0.05" />
              <stop offset="100%" stopColor="#060D18" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Left & Right stone foyer walls + vaulted ceiling + honed floor */}
          <path d="M0 0L290 175V635L0 900V0Z" fill="url(#tw-ent-wall-l)" />
          <path d="M1440 0L1150 175V635L1440 900V0Z" fill="url(#tw-ent-wall-r)" />
          <path d="M0 0H1440L1150 175H290L0 0Z" fill="#040913" />
          <path d="M0 900L290 635H1150L1440 900H0Z" fill="url(#tw-ent-floor)" />

          {/* Back Focal Limestone Sanctuary Wall */}
          <rect x="290" y="175" width="860" height="460" fill="#091527" />
          <rect x="290" y="175" width="860" height="460" fill="url(#tw-ent-sanctuary-glow)" />

          {/* Architectural dado rail & dark marble wainscot along foyer perimeter */}
          <path d="M0 715L290 545H1150L1440 715V900H0V715Z" fill="#060D19" fillOpacity="0.72" />
          <path d="M0 715L290 545H1150L1440 715" stroke="#C5A46D" strokeOpacity="0.28" strokeWidth="1.4" />

          {/* Subtle golden sanctuary floor reflection beneath ABOUT US wall monument */}
          <path d="M460 635H980L1140 900H300L460 635Z" fill="url(#tw-ent-floor-sheen)" />

          {/* Perspective stone floor joints */}
          {[0.18, 0.36, 0.5, 0.64, 0.82].map((t) => (
            <line
              key={`ef-${t}`}
              x1={290 + 860 * t}
              y1={635}
              x2={1440 * t}
              y2={900}
              stroke="#C5A46D"
              strokeOpacity="0.09"
              strokeWidth="1"
            />
          ))}
          {[680, 745, 825].map((y) => (
            <line
              key={`ehy-${y}`}
              x1="0"
              y1={y}
              x2="1440"
              y2={y}
              stroke="#C5A46D"
              strokeOpacity="0.08"
              strokeWidth="1"
            />
          ))}

          {/* Arched Vault Rib Crown */}
          <path
            d="M150 0C360 150 1080 150 1290 0"
            stroke="#365178"
            strokeOpacity="0.38"
            strokeWidth="3.5"
          />
          <path
            d="M275 175C470 92 970 92 1165 175"
            stroke="#C5A46D"
            strokeOpacity="0.24"
            strokeWidth="1.8"
          />
        </svg>

        {/* Parallax Interior Columns & Sconces sweeping outward as camera approaches the board */}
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
            {/* Outer Foreground Pair of Fluted Classical Pilasters */}
            <path d="M58 0H142V895L58 900V0Z" fill="#091526" stroke="#C5A46D" strokeOpacity="0.24" strokeWidth="1.5" />
            <path d="M84 40V840M116 40V840" stroke="#7A9EC4" strokeOpacity="0.14" strokeWidth="1.2" />
            <circle cx="152" cy="300" r="7" fill="#F5D376" fillOpacity="0.88" />
            <circle cx="152" cy="300" r="56" fill="#F2CC65" fillOpacity="0.14" />

            <path d="M1298 0H1382V900L1298 895V0Z" fill="#091526" stroke="#C5A46D" strokeOpacity="0.24" strokeWidth="1.5" />
            <path d="M1324 40V840M1356 40V840" stroke="#7A9EC4" strokeOpacity="0.14" strokeWidth="1.2" />
            <circle cx="1288" cy="300" r="7" fill="#F5D376" fillOpacity="0.88" />
            <circle cx="1288" cy="300" r="56" fill="#F2CC65" fillOpacity="0.14" />

            {/* Mid-Hall Recessed Stone Columns Framing Focal Wall */}
            <path d="M245 110H295V675H245V110Z" fill="#0B192E" stroke="#C5A46D" strokeOpacity="0.28" strokeWidth="1.2" />
            <circle cx="298" cy="340" r="5.5" fill="#F5D376" fillOpacity="0.84" />
            <circle cx="298" cy="340" r="40" fill="#F2CC65" fillOpacity="0.13" />

            <path d="M1145 110H1195V675H1145V110Z" fill="#0B192E" stroke="#C5A46D" strokeOpacity="0.28" strokeWidth="1.2" />
            <circle cx="1142" cy="340" r="5.5" fill="#F5D376" fillOpacity="0.84" />
            <circle cx="1142" cy="340" r="40" fill="#F2CC65" fillOpacity="0.13" />
          </svg>
        </div>

        {/* MONUMENTAL "ABOUT US" ARCHITECTURAL STONE & ANTIQUE GOLD WALL SIGN (SCENE 5) */}
        <div
          ref={boardMountRef}
          className="pointer-events-none absolute left-1/2 top-[48%] z-10 w-[90vw] max-w-[760px] will-change-transform sm:w-[88vw]"
          style={{
            transformOrigin: "center center",
            transform: "translate3d(0, 0, 0) translate(-50%, -50%) scale(0.38)",
          }}
        >
          <div
            ref={boardPlaqueRef}
            data-testid="about-us-entrance-board"
            className="relative mx-auto w-full will-change-transform"
          >
            {/* Outer Deep Carved Stone Wall Niche & Pediment Frame */}
            <div className="relative rounded-[6px] border border-[#C5A46D]/35 bg-gradient-to-b from-[#132642] via-[#0B192E] to-[#060E1B] p-2 shadow-2xl sm:p-4">
              {/* Classical Cornice Top Molding overhanging stone niche */}
              <div
                aria-hidden="true"
                className="mx-auto -mt-3.5 mb-1.5 h-2 w-[96%] rounded-t-sm border-x border-t border-[#D6AD60]/45 bg-gradient-to-b from-[#1E375C] to-[#0D1B30] shadow-md sm:-mt-5 sm:mb-3 sm:h-3"
              />

              {/* Flanking Carved Vertical Pilaster Strips inside Monument Frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-3 left-2 w-1.5 border-r border-[#D6AD60]/25 bg-gradient-to-b from-[#1A3152]/70 via-[#0E1E36]/60 to-[#071120] sm:left-3 sm:w-2.5"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-3 right-2 w-1.5 border-l border-[#D6AD60]/25 bg-gradient-to-b from-[#1A3152]/70 via-[#0E1E36]/60 to-[#071120] sm:right-3 sm:w-2.5"
              />

              {/* Aged Bronze Perimeter Fillet & Honed Dark-Navy Architectural Slate Tablet */}
              <div className="relative overflow-hidden rounded-[3px] border-2 border-[#B38842]/75 bg-[linear-gradient(155deg,#0C1C32_0%,#081324_48%,#050C17_100%)] px-4 py-9 text-center shadow-[inset_0_4px_28px_rgba(0,0,0,0.88)] sm:px-14 sm:py-16">
                {/* Inner fine gilt brass inset border */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2 rounded-[2px] border border-[#F2CC65]/28 sm:inset-3.5"
                />

                {/* Warm Gallery Cove & Concealed Lettering Uplight Halo */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_48%,rgba(245,211,118,0.2)_0%,rgba(214,173,96,0.07)_44%,transparent_74%)]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#F5D376]/12 to-transparent"
                />

                {/* Official Shield Seal crowning the engraved plaque (strictly image alt, adds zero textContent) */}
                <div className="relative mb-3 flex justify-center sm:mb-4">
                  <TechWizardLogo size="sm" />
                </div>

                {/* Antique Brass Corner Anchor Rosettes */}
                <span aria-hidden="true" className="absolute left-3.5 top-3.5 h-2 w-2 rotate-45 border border-[#F5D376]/75 bg-[#8E682E] sm:left-5 sm:top-5 sm:h-2.5 sm:w-2.5" />
                <span aria-hidden="true" className="absolute right-3.5 top-3.5 h-2 w-2 rotate-45 border border-[#F5D376]/75 bg-[#8E682E] sm:right-5 sm:top-5 sm:h-2.5 sm:w-2.5" />
                <span aria-hidden="true" className="absolute bottom-3.5 left-3.5 h-2 w-2 rotate-45 border border-[#F5D376]/75 bg-[#8E682E] sm:bottom-5 sm:left-5 sm:h-2.5 sm:w-2.5" />
                <span aria-hidden="true" className="absolute bottom-3.5 right-3.5 h-2 w-2 rotate-45 border border-[#F5D376]/75 bg-[#8E682E] sm:bottom-5 sm:right-5 sm:h-2.5 sm:w-2.5" />

                {/* Symmetric Upper Architectural Ornament Rule */}
                <div
                  aria-hidden="true"
                  className="relative mx-auto mb-3.5 flex w-32 items-center justify-center gap-2.5 sm:mb-6 sm:w-56 sm:gap-3"
                >
                  <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#D6AD60]/65 to-[#F5D376]" />
                  <span className="h-2 w-2 rotate-45 border border-[#F5D376] bg-[#C5983F]/80 shadow-[0_0_10px_rgba(242,204,101,0.75)]" />
                  <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#D6AD60]/65 to-[#F5D376]" />
                </div>

                {/* Exact Engraved Antique-Gold Architectural Sign Lettering */}
                <div
                  role="text"
                  aria-label="ABOUT US"
                  className="font-wizarding relative select-none font-bold uppercase tracking-[0.16em] text-[#E9C56B] sm:tracking-[0.22em]"
                  style={{
                    fontSize: "clamp(1.75rem, 6.2vw, 4.35rem)",
                    lineHeight: 1.08,
                    textShadow:
                      "0 2px 3px rgba(0,0,0,0.9), 0 0 18px rgba(242,204,101,0.3)",
                  }}
                >
                  ABOUT US
                </div>

                {/* Symmetric Lower Engraved Rule */}
                <div
                  aria-hidden="true"
                  className="relative mx-auto mt-3.5 flex w-36 items-center justify-center gap-2 sm:mt-7 sm:w-64"
                >
                  <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#D6AD60]/55 to-[#E9C56B]/85" />
                  <span className="h-1 w-1 rounded-full bg-[#F5D376]/85" />
                  <span className="h-1.5 w-1.5 rotate-45 border border-[#F5D376]/85" />
                  <span className="h-1 w-1 rounded-full bg-[#F5D376]/85" />
                  <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#D6AD60]/55 to-[#E9C56B]/85" />
                </div>
              </div>

              {/* Stepped Stone Plinth Sill */}
              <div
                aria-hidden="true"
                className="mx-auto mt-1.5 h-2 w-[98%] rounded-b-sm border-x border-b border-[#D6AD60]/30 bg-gradient-to-b from-[#0A1628] to-[#050C17] sm:mt-3 sm:h-2.5"
              />
            </div>
          </div>
        </div>

        {/* Parting Foreground Architectural Entrance Doorway Leaf Silhouette Overlays (sweep off-screen on entry) */}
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
  boardNodes,
}: {
  heroNode: ReactNode;
  boardNodes: Record<Exclude<StationMeta["id"], "home">, ReactNode>;
}) {
  const [activeNavIdx, setActiveNavIdx] = useState(0);
  const [presentations, setPresentations] = useState<
    Array<"teaser" | "zooming" | "fullscreen">
  >(() => BOARD_STATIONS.map(() => "teaser"));
  const [glowingBoardIdx, setGlowingBoardIdx] = useState<number>(-1);
  const [reducedMotion, setReducedMotion] = useState(false);

  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const strideAccumRef = useRef(0);
  const lastInputTimeRef = useRef(0);
  const activeNavIdxRef = useRef(0);
  const touchLastYRef = useRef<number | null>(null);
  const prevPresRef = useRef<string>(BOARD_STATIONS.map(() => "teaser").join(","));
  const prevGlowRef = useRef(-1);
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
  const worldRef = useRef<HTMLDivElement | null>(null);
  const corridorStageRef = useRef<HTMLDivElement | null>(null);
  const cameraWorldRef = useRef<HTMLDivElement | null>(null);
  const harryRef = useRef<HTMLDivElement | null>(null);
  const bayRefs = useRef<Array<HTMLDivElement | null>>([]);
  const floorJointRefs = useRef<Array<SVGLineElement | null>>([]);
  const floorCarpetJointRefs = useRef<Array<SVGLineElement | null>>([]);
  const boardRefs = useRef<Array<HTMLElement | null>>([]);
  const spellMoteRefs = useRef<Array<SVGCircleElement | null>>([]);
  const dimBackdropRef = useRef<HTMLDivElement | null>(null);
  const chamberDoorStageRef = useRef<HTMLDivElement | null>(null);
  const chamberDoorFrameRef = useRef<HTMLDivElement | null>(null);
  const chamberDoorLRef = useRef<HTMLDivElement | null>(null);
  const chamberDoorRRef = useRef<HTMLDivElement | null>(null);
  const chamberDoorGlowRef = useRef<HTMLDivElement | null>(null);

  const stationIdxFromProgress = useCallback((u: number): number => {
    if (u < 0.45) return 0;
    if (u < 3.52) return 1;
    return clamp(Math.ceil((u - 1.5) / 2), 2, BOARD_STATIONS.length);
  }, []);

  const emitNavUpdate = useCallback((idx: number, u: number) => {
    const st = JOURNEY_STATIONS[idx] ?? JOURNEY_STATIONS[0];
    const isScrolled = u > 0.12;
    prevScrolledRef.current = isScrolled;
    window.dispatchEvent(
      new CustomEvent("tw:active-station", {
        detail: { id: st.id, index: idx, scrolled: isScrolled },
      })
    );
    window.dispatchEvent(
      new CustomEvent("tw:scroll-nav-tint", {
        detail: { scrolled: isScrolled },
      })
    );
  }, []);

  // Direct navbar/CTA station jump -> transitions cleanly without overlapping multi-boards or lag
  const jumpToStation = useCallback(
    (stationIdx: number) => {
      const clamped = clamp(stationIdx, 0, BOARD_STATIONS.length);
      const targetU = clamped === 0 ? 0 : clamped * 2 + 1;
      lastInputTimeRef.current = performance.now();

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        targetProgressRef.current = targetU;
        currentProgressRef.current = targetU;
        activeNavIdxRef.current = clamped;
        setActiveNavIdx(clamped);
        emitNavUpdate(clamped, targetU);
        scheduleRenderRef.current();
        return;
      }

      // When jumping cleanly to Home (0) or About (1), start past the heavy interior SVG zoom layer
      // so reverse/back navigation to About Us or Home renders smoothly with zero mobile lag
      const curU = currentProgressRef.current;
      if (Math.abs(targetU - curU) > 0.72) {
        currentProgressRef.current =
          clamped === 0 ? 0.52 : clamped === 1 ? 2.74 : targetU - 0.55;
      }
      targetProgressRef.current = targetU;
      scheduleRenderRef.current();
    },
    [emitNavUpdate]
  );

  // Continuous, non-blocking progress stepping for zero freeze during reverse/fast scroll
  const applyProgressStep = useCallback((rawDeltaProgress: number) => {
    const now = performance.now();
    lastInputTimeRef.current = now;
    targetProgressRef.current = clamp(
      targetProgressRef.current + rawDeltaProgress,
      0,
      MAX_PROGRESS
    );
    scheduleRenderRef.current();

    // Wake rAF once after 250ms idle to gently center nearby rest stop without locking active scroll
    if (snapTimerRef.current) window.clearTimeout(snapTimerRef.current);
    snapTimerRef.current = window.setTimeout(() => {
      scheduleRenderRef.current();
    }, 250);
  }, []);

  // Lock page vertical scroll strictly on `/`
  useEffect(() => {
    const htmlEl = document.documentElement;
    const bodyEl = document.body;
    const prevHtmlOverflow = htmlEl.style.overflow;
    const prevBodyOverflow = bodyEl.style.overflow;
    const prevHtmlHeight = htmlEl.style.height;
    const prevBodyHeight = bodyEl.style.height;

    htmlEl.style.overflow = "hidden";
    htmlEl.style.height = "100%";
    bodyEl.style.overflow = "hidden";
    bodyEl.style.height = "100%";
    window.scrollTo(0, 0);

    const resetContainerScroll = () => {
      if (window.scrollY !== 0 || window.scrollX !== 0) {
        window.scrollTo(0, 0);
      }
      for (const container of [
        stageRef.current,
        worldRef.current,
        corridorStageRef.current,
        stageRef.current?.parentElement,
      ]) {
        if (container) {
          if (container.scrollLeft !== 0) container.scrollLeft = 0;
          if (container.scrollTop !== 0) container.scrollTop = 0;
        }
      }
    };

    resetContainerScroll();
    window.addEventListener("scroll", resetContainerScroll, { capture: true, passive: true });

    return () => {
      window.removeEventListener("scroll", resetContainerScroll, { capture: true });
      htmlEl.style.overflow = prevHtmlOverflow;
      htmlEl.style.height = prevHtmlHeight;
      bodyEl.style.overflow = prevBodyOverflow;
      bodyEl.style.height = prevBodyHeight;
    };
  }, []);

  // Initial URL hash synchronization
  useEffect(() => {
    const hashId = window.location.hash.replace(/^#/, "");
    if (hashId) {
      const idx = JOURNEY_STATIONS.findIndex((s) => s.id === hashId);
      if (idx >= 0) {
        const u0 = idx === 0 ? 0 : idx * 2 + 1;
        targetProgressRef.current = u0;
        currentProgressRef.current = u0;
        activeNavIdxRef.current = idx;
        setActiveNavIdx(idx);
        emitNavUpdate(idx, u0);
        return;
      }
    }
    emitNavUpdate(0, 0);
  }, [emitNavUpdate]);

  // Navbar / CTA same-page hash link navigation interception
  useEffect(() => {
    const handleNavigate = (e: Event) => {
      const custom = e as CustomEvent<{ id?: string; index?: number }>;
      if (typeof custom.detail?.index === "number") {
        jumpToStation(custom.detail.index);
        return;
      }
      const targetId = custom.detail?.id?.replace(/^#/, "");
      if (targetId) {
        const idx = JOURNEY_STATIONS.findIndex((s) => s.id === targetId);
        if (idx >= 0) jumpToStation(idx);
      }
    };

    const handleHashChange = () => {
      const id = window.location.hash.replace(/^#/, "");
      if (!id || id === "home") {
        jumpToStation(0);
        return;
      }
      const idx = JOURNEY_STATIONS.findIndex((s) => s.id === id);
      if (idx >= 0) jumpToStation(idx);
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
        const idx = JOURNEY_STATIONS.findIndex((s) => s.id === hashId);
        if (idx >= 0) {
          e.preventDefault();
          const targetHash = `/#${hashId}`;
          if (window.location.pathname === "/" && window.location.hash !== `#${hashId}`) {
            window.history.pushState(null, "", targetHash);
          }
          jumpToStation(idx);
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
  }, [jumpToStation]);

  const shouldYieldToInnerBoard = useCallback(
    (target: EventTarget | null, deltaY: number): boolean => {
      if (Math.abs(currentProgressRef.current - targetProgressRef.current) > 0.08) {
        return false;
      }
      const el = target instanceof Element ? target : null;
      const scrollable = el?.closest('[data-board-scroll="true"]') as HTMLElement | null;
      if (!scrollable) return false;
      const maxTop = scrollable.scrollHeight - scrollable.clientHeight;
      if (maxTop <= 4) return false;
      if (deltaY > 0 && scrollable.scrollTop < maxTop - 2) return true;
      if (deltaY < 0 && scrollable.scrollTop > 2) return true;
      return false;
    },
    []
  );

  // Unified input handlers & single rAF camera loop
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onMqChange = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onMqChange);

    const isLoaderBlocking = () => {
      const loader = document.querySelector('[data-testid="cinematic-loader"]');
      return loader?.getAttribute("data-phase") === "playing";
    };

    const onMobileMenuToggle = (e: Event) => {
      const detail = (e as CustomEvent<{ open?: boolean }>).detail;
      mobileMenuOpenRef.current = Boolean(detail?.open);
      if (mobileMenuOpenRef.current) {
        touchLastYRef.current = null;
      }
    };
    window.addEventListener("tw:mobile-menu-toggle", onMobileMenuToggle);

    const onWheel = (e: WheelEvent) => {
      if (isLoaderBlocking() || mobileMenuOpenRef.current) return;
      const el = e.target instanceof Element ? e.target : null;
      if (el?.closest("[data-hat-dialog='true']") || el?.closest("#mobile-navigation-drawer")) return;
      if (shouldYieldToInnerBoard(e.target, e.deltaY)) return;

      e.preventDefault();
      if (mq.matches) {
        if (Math.abs(e.deltaY) > 12 && performance.now() - lastInputTimeRef.current > 260) {
          const curIdx = activeNavIdxRef.current;
          jumpToStation(curIdx + (e.deltaY > 0 ? 1 : -1));
        }
        return;
      }

      const clampedDelta = clamp(e.deltaY, -120, 120);
      applyProgressStep(clampedDelta * 0.0024);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (isLoaderBlocking() || mobileMenuOpenRef.current || e.touches.length === 0) return;
      touchLastYRef.current = e.touches[0].clientY;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (
        isLoaderBlocking() ||
        mobileMenuOpenRef.current ||
        touchLastYRef.current === null ||
        e.touches.length === 0
      ) {
        return;
      }
      const el = e.target instanceof Element ? e.target : null;
      if (el?.closest("[data-hat-dialog='true']") || el?.closest("#mobile-navigation-drawer")) return;

      const currentY = e.touches[0].clientY;
      const dy = touchLastYRef.current - currentY;
      touchLastYRef.current = currentY;

      if (shouldYieldToInnerBoard(e.target, dy)) return;
      if (Math.abs(dy) < 1) return;

      e.preventDefault();
      if (mq.matches) return;

      applyProgressStep(clamp(dy, -100, 100) * 0.0034);
    };

    const onTouchEnd = () => {
      touchLastYRef.current = null;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isLoaderBlocking() || mobileMenuOpenRef.current) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (["ArrowDown", "PageDown", "Space"].includes(e.code)) {
        e.preventDefault();
        if (mq.matches || e.code === "PageDown") {
          const nextStop = clamp(
            Math.floor(targetProgressRef.current + 0.15) + 1,
            0,
            MAX_PROGRESS
          );
          lastInputTimeRef.current = performance.now();
          targetProgressRef.current = nextStop;
          if (mq.matches) jumpToStation(stationIdxFromProgress(nextStop));
          else scheduleRenderRef.current();
        } else {
          applyProgressStep(0.38);
        }
      } else if (["ArrowUp", "PageUp"].includes(e.code)) {
        e.preventDefault();
        if (mq.matches || e.code === "PageUp") {
          const prevStop = clamp(
            Math.ceil(targetProgressRef.current - 0.15) - 1,
            0,
            MAX_PROGRESS
          );
          lastInputTimeRef.current = performance.now();
          targetProgressRef.current = prevStop;
          if (mq.matches) jumpToStation(stationIdxFromProgress(prevStop));
          else scheduleRenderRef.current();
        } else {
          applyProgressStep(-0.38);
        }
      } else if (e.code === "Home") {
        e.preventDefault();
        jumpToStation(0);
      } else if (e.code === "End") {
        e.preventDefault();
        jumpToStation(BOARD_STATIONS.length);
      }
    };

    // Cache responsive anchor & element handles once and update only on resize (never 60fps queries)
    let viewportMetrics = {
      vw: window.innerWidth || 1440,
      vh: window.innerHeight || 900,
      isMobile: (window.innerWidth || 1440) < 640,
      isTablet: (window.innerWidth || 1440) >= 640 && (window.innerWidth || 1440) < 1024,
      ...getLjccaPortalAnchor(window.innerWidth || 1440, window.innerHeight || 900),
    };
    let dirtyLayout = true;
    let lastRenderedU = -1;
    let heroSettledHidden = false;
    let entranceSettledHidden = false;
    let corridorSettledHidden = false;

    const refreshHeroCaches = () => {
      const hEl = heroRef.current;
      if (!hEl) return;
      if (!heroUiCacheRef.current || !heroUiCacheRef.current.isConnected) {
        heroUiCacheRef.current = hEl.querySelector('[data-hero-ui="true"]') as HTMLElement | null;
      }
      if (!heroSceneCacheRef.current || !heroSceneCacheRef.current.isConnected) {
        heroSceneCacheRef.current = hEl.querySelector('[data-hero-scene="true"]') as HTMLElement | null;
      }
    };

    const onResize = () => {
      const vw = window.innerWidth || 1440;
      const vh = window.innerHeight || 900;
      viewportMetrics = {
        vw,
        vh,
        isMobile: vw < 640,
        isTablet: vw >= 640 && vw < 1024,
        ...getLjccaPortalAnchor(vw, vh),
      };
      dirtyLayout = true;
      scheduleRenderRef.current();
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize, { passive: true });

    let rafId = 0;
    let lastFrame = performance.now();

    const applyVisualState = (u: number, deltaU: number) => {
      const { vw, vh, isMobile, isTablet, doorX, doorY } = viewportMetrics;
      refreshHeroCaches();

      // 1. SCENE 1–4: HOME HERO -> APPROACH LJCCA BUILDING -> GROUND FLOOR -> ENTER THE BUILDING
      const heroEl = heroRef.current;
      if (heroEl) {
        const heroIdle = u < 0.08;
        if (heroIdle !== prevHeroIdleRef.current) {
          prevHeroIdleRef.current = heroIdle;
          heroEl.dataset.heroIdle = heroIdle ? "true" : "false";
        }

        const heroOpacity = 1 - smoothstep(0.86, 1.26, u);
        if (heroOpacity <= 0.01) {
          if (!heroSettledHidden) {
            heroSettledHidden = true;
            heroEl.style.opacity = "0";
            heroEl.style.visibility = "hidden";
            heroEl.style.pointerEvents = "none";
          }
        } else {
          heroSettledHidden = false;
          const heroUiEl = heroUiCacheRef.current;
          const heroSceneEl = heroSceneCacheRef.current;

          const uiOut = smoothstep(0.02, 0.34, u);
          if (heroUiEl) {
            heroUiEl.style.opacity = (1 - uiOut).toFixed(4);
            heroUiEl.style.transform = `translate3d(0, ${(-uiOut * 24).toFixed(1)}px, 0)`;
            heroUiEl.style.pointerEvents = u < 0.08 && uiOut < 0.25 ? "auto" : "none";
          }

          if (heroSceneEl) {
            heroSceneEl.style.transformOrigin = `${doorX.toFixed(1)}px ${doorY.toFixed(1)}px`;

            const panX = smoothstep(0.02, 0.82, clamp(u, 0, 1.28));
            const panY = smoothstep(0.22, 0.98, clamp(u, 0, 1.28));
            const tx = (vw * 0.5 - doorX) * panX;
            const ty = ((isMobile ? vh * 0.55 : vh * 0.56) - doorY) * panY;
            const zoomU = clamp(u / 1.24, 0, 1);
            const camScale =
              1 + Math.pow(zoomU, 1.16) * (isMobile ? 1.38 : isTablet ? 1.85 : 2.45);

            heroSceneEl.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${camScale.toFixed(4)})`;
            heroSceneEl.style.setProperty(
              "--tw-door-glow",
              smoothstep(0.32, 0.88, u).toFixed(3)
            );
            heroSceneEl.style.setProperty(
              "--tw-door-open",
              smoothstep(0.45, 1.12, u).toFixed(3)
            );
          }

          heroEl.style.opacity = heroOpacity.toFixed(4);
          heroEl.style.visibility = "visible";
          heroEl.style.pointerEvents = u < 0.08 && uiOut < 0.25 ? "auto" : "none";
        }
      }

      // 2. SCENE 4–5: LJCCA GROUND-FLOOR GRAND ENTRANCE INTERIOR + MONUMENTAL "ABOUT US" BOARD
      // Cleanly hidden before u = 2.86 so settled About Us (u = 3.0) has ZERO background SVG overdraw
      const entranceStageEl = entranceStageRef.current;
      if (entranceStageEl) {
        const interiorActive = u >= 0.78 && u <= 2.86;
        const intIn = smoothstep(0.8, 1.2, u);
        const intOut = 1 - smoothstep(2.44, 2.84, u);
        const intAlpha = interiorActive ? intIn * intOut : 0;

        if (intAlpha <= 0.01) {
          if (!entranceSettledHidden) {
            entranceSettledHidden = true;
            entranceStageEl.style.opacity = "0";
            entranceStageEl.style.visibility = "hidden";
          }
        } else {
          entranceSettledHidden = false;
          entranceStageEl.style.opacity = intAlpha.toFixed(4);
          entranceStageEl.style.visibility = "visible";

          const apertureEl = entranceApertureRef.current;
          if (apertureEl) {
            const ap = smoothstep(0.8, 1.36, clamp(u, 0.78, 1.4));
            const apScale = 0.88 + ap * 0.12;
            apertureEl.style.transform = `translate3d(0, 0, 0) scale(${apScale.toFixed(4)})`;
          }

          const leafOpen = smoothstep(0.8, 1.4, u);
          const leafFade = 1 - smoothstep(1.14, 1.4, u);
          const leafShift = 10 + leafOpen * 46;
          if (entranceDoorLRef.current) {
            entranceDoorLRef.current.style.transform = `translate3d(${(-leafShift).toFixed(2)}vw, 0, 0)`;
            entranceDoorLRef.current.style.opacity = leafFade.toFixed(3);
          }
          if (entranceDoorRRef.current) {
            entranceDoorRRef.current.style.transform = `translate3d(${leafShift.toFixed(2)}vw, 0, 0)`;
            entranceDoorRRef.current.style.opacity = leafFade.toFixed(3);
          }

          if (entranceColumnsRef.current) {
            const colBoost = isMobile ? 0.28 : 0.56;
            const colScale = 1 + smoothstep(1.0, 2.54, clamp(u, 1.0, 2.6)) * colBoost;
            entranceColumnsRef.current.style.transform = `translate3d(0, 0, 0) scale(${colScale.toFixed(4)})`;
          }

          if (entranceBoardMountRef.current) {
            const approachT = smoothstep(0.82, 2.0, clamp(u, 0, 2.05));
            const pushT = smoothstep(2.0, 2.52, clamp(u, 2.0, 2.56));
            const boardScale =
              u <= 2.0 ? 0.36 + approachT * 0.64 : 1.0 + pushT * (isMobile ? 0.12 : 0.22);
            const boardTy = u <= 2.0 ? (1 - approachT) * 18 : 0;
            entranceBoardMountRef.current.style.transform = `translate3d(0, ${boardTy.toFixed(1)}px, 0) translate(-50%, -50%) scale(${boardScale.toFixed(4)})`;
          }

          if (entranceBoardPlaqueRef.current) {
            const plaqueIn = smoothstep(0.82, 1.24, u);
            const plaqueOut = 1 - smoothstep(2.06, 2.42, u);
            entranceBoardPlaqueRef.current.style.opacity = (plaqueIn * plaqueOut).toFixed(4);
          }
        }
      }

      // 3. PERSISTENT HALLWAY STAGE WRAPPER & CORRIDOR LAYER (Skipped completely during u < 3.0!)
      const worldEl = worldRef.current;
      if (worldEl) {
        const showWorld = u >= 2.42;
        worldEl.style.opacity = showWorld ? "1" : "0";
        worldEl.style.visibility = showWorld ? "visible" : "hidden";
      }

      const corridorEl = corridorStageRef.current;
      const corridorAlpha = smoothstep(3.04, 3.44, u);

      // Compute magic-cast (Schedule..Contact in hallway) & fullscreen zoom weights across ALL boards
      let wandCastAmt = 0;
      let maxFullscreenZoom = 0;
      let activeSpellTravel = 0;
      let boardReactIdx = -1;

      for (let b = 0; b < BOARD_STATIONS.length; b++) {
        if (b === 0) {
          if (u >= 2.46 && u <= 3.5) {
            const z =
              u <= 3.0
                ? smoothstep(2.48, 2.96, u)
                : 1 - smoothstep(3.04, 3.44, u);
            if (z > maxFullscreenZoom) maxFullscreenZoom = z;
          }
          continue;
        }

        const teaserStop = 2 * b + 2; // 4, 6, 8, 10, 12
        const fullStop = 2 * b + 3; // 5, 7, 9, 11, 13
        const local = u - teaserStop;

        if (local >= 0.02 && local <= 0.62) {
          const raise = smoothstep(0.03, 0.22, local);
          const lower = 1 - smoothstep(0.42, 0.62, local);
          const w = raise * lower;
          if (w > wandCastAmt) wandCastAmt = w;

          if (local >= 0.12 && local <= 0.56) {
            activeSpellTravel = clamp((local - 0.12) / 0.3, 0, 1);
            if (local >= 0.28) boardReactIdx = b;
          }
        }

        const dFull = Math.abs(u - fullStop);
        if (dFull < 0.62) {
          const z =
            u <= fullStop
              ? smoothstep(teaserStop + 0.4, fullStop - 0.04, u)
              : 1 - smoothstep(fullStop + 0.04, fullStop + 0.5, u);
          if (z > maxFullscreenZoom) maxFullscreenZoom = z;
        }
      }

      if (boardReactIdx !== prevGlowRef.current) {
        prevGlowRef.current = boardReactIdx;
        setGlowingBoardIdx(boardReactIdx);
      }

      if (dimBackdropRef.current) {
        const dimAlpha = smoothstep(0.35, 0.92, maxFullscreenZoom) * 0.72;
        dimBackdropRef.current.style.opacity = dimAlpha.toFixed(4);
      }

      if (corridorAlpha <= 0.01) {
        if (corridorEl && !corridorSettledHidden) {
          corridorSettledHidden = true;
          corridorEl.style.opacity = "0";
          corridorEl.style.visibility = "hidden";
          if (harryRef.current) harryRef.current.style.opacity = "0";
        }
      } else if (corridorEl) {
        corridorSettledHidden = false;
        corridorEl.style.opacity = corridorAlpha.toFixed(4);
        corridorEl.style.visibility = "visible";

        // Harry walking & wand animation in hallway (u >= 3.04)
        const isStationaryForCast = wandCastAmt > 0.08 || maxFullscreenZoom > 0.15;
        const walkDelta = isStationaryForCast ? 0 : deltaU;
        strideAccumRef.current += walkDelta * Math.PI * 10;
        const sinVal = isStationaryForCast ? 0 : Math.sin(strideAccumRef.current);
        const absSin = Math.abs(sinVal);

        const harryEl = harryRef.current;
        if (harryEl) {
          const harryVis = corridorAlpha * (1 - smoothstep(0.32, 0.76, maxFullscreenZoom));
          const harryZoomShift = -maxFullscreenZoom * 10;
          harryEl.style.opacity = harryVis.toFixed(4);
          harryEl.style.transform = `translate3d(${harryZoomShift.toFixed(1)}vw, ${(maxFullscreenZoom * 22).toFixed(1)}px, 0) scale(${(1 + maxFullscreenZoom * 0.12).toFixed(3)})`;
          harryEl.style.setProperty("--hw-leg-l", Math.max(0, sinVal).toFixed(4));
          harryEl.style.setProperty("--hw-leg-r", Math.max(0, -sinVal).toFixed(4));
          harryEl.style.setProperty("--hw-stride-sin", sinVal.toFixed(4));
          harryEl.style.setProperty("--hw-stride-abs", absSin.toFixed(4));
          harryEl.style.setProperty("--hw-cast", wandCastAmt.toFixed(4));
          harryEl.style.setProperty(
            "--hw-wand-glow",
            smoothstep(0.1, 0.42, wandCastAmt).toFixed(4)
          );
        }

        if (cameraWorldRef.current && !mq.matches) {
          const camBobY = isStationaryForCast ? 0 : -absSin * 4.2;
          const camPushScale = 1 + maxFullscreenZoom * 0.14;
          cameraWorldRef.current.style.transform = `translate3d(0, ${camBobY.toFixed(2)}px, 0) scale(${camPushScale.toFixed(4)})`;
        }

        for (let m = 0; m < spellMoteRefs.current.length; m++) {
          const mote = spellMoteRefs.current[m];
          if (!mote) continue;
          if (wandCastAmt > 0.12 && activeSpellTravel > 0.02 && maxFullscreenZoom < 0.3) {
            const offset = m * 0.11;
            const tMote = clamp((activeSpellTravel - offset) / 0.56, 0, 1);
            const alpha =
              tMote > 0 && tMote < 1
                ? Math.sin(tMote * Math.PI) * wandCastAmt * (1 - smoothstep(0.08, 0.28, maxFullscreenZoom)) * 0.85
                : 0;
            const arcYSpread = (m - 2) * 8;
            const mt = 1 - tMote;
            const mx = mt * mt * 575 + 2 * mt * tMote * 845 + tMote * tMote * 1085;
            const my =
              mt * mt * 635 + 2 * mt * tMote * (465 + arcYSpread) + tMote * tMote * 455;
            mote.setAttribute("cx", mx.toFixed(1));
            mote.setAttribute("cy", my.toFixed(1));
            mote.style.opacity = alpha.toFixed(3);
          } else {
            mote.style.opacity = "0";
          }
        }

        let walkDist = clamp((u - 3.4) / 0.6, 0, 1);
        for (let b = 1; b < BOARD_STATIONS.length; b++) {
          const fullStop = 2 * b + 3;
          if (u > fullStop + 0.5) {
            walkDist += clamp((u - (fullStop + 0.5)) / 0.5, 0, 1);
          }
        }

        const cycle = ((walkDist * 1.15) % 1 + 1) % 1;
        const activeBayCount = isMobile ? 4 : NUM_DEPTH_BAYS;
        for (let i = 0; i < NUM_DEPTH_BAYS; i++) {
          const depth = (i / activeBayCount + cycle) % 1;

          const bayEl = bayRefs.current[i];
          if (bayEl) {
            if (isMobile && i >= 4) {
              bayEl.style.opacity = "0";
            } else {
              const bayScale = 0.22 * Math.exp(depth * 2.18);
              const bayOpacity =
                Math.min(smoothstep(0.01, 0.18, depth), 1 - smoothstep(0.82, 1.0, depth)) *
                (1 - maxFullscreenZoom * 0.72) *
                0.98;
              bayEl.style.transform = `translate3d(0, 0, 0) scale(${bayScale.toFixed(3)})`;
              bayEl.style.opacity = bayOpacity.toFixed(3);
            }
          }

          const pY = Math.pow(depth, 2.25);
          const yFloor = 570 + pY * 335;
          const t = clamp((yFloor - 570) / 330, 0, 1);
          const leftX = 410 * (1 - t);
          const rightX = 570 + (1440 - 570) * t;
          const carpetLeft = 446 - (446 - 210) * t;
          const carpetRight = 534 + (590 - 534) * t;
          const lineOp =
            Math.min(smoothstep(0.04, 0.2, depth), 1 - smoothstep(0.88, 1.0, depth)) *
            (1 - maxFullscreenZoom * 0.72);

          const floorLine = floorJointRefs.current[i];
          if (floorLine) {
            floorLine.setAttribute("x1", leftX.toFixed(1));
            floorLine.setAttribute("x2", rightX.toFixed(1));
            floorLine.setAttribute("y1", yFloor.toFixed(1));
            floorLine.setAttribute("y2", yFloor.toFixed(1));
            floorLine.style.opacity = (lineOp * 0.22).toFixed(3);
          }

          const carpetLine = floorCarpetJointRefs.current[i];
          if (carpetLine) {
            carpetLine.setAttribute("x1", carpetLeft.toFixed(1));
            carpetLine.setAttribute("x2", carpetRight.toFixed(1));
            carpetLine.setAttribute("y1", yFloor.toFixed(1));
            carpetLine.setAttribute("y2", yFloor.toFixed(1));
            carpetLine.style.opacity = (lineOp * 0.34).toFixed(3);
          }
        }
      }

      // STRICT SINGLE ACTIVE NOTICE BOARD LIFECYCLE (ZERO OVERLAP GUARANTEED):
      // Board 0 (#about): [2.46, 3.50] | Boards 1..5: [2*b + 1.54, 2*b + 3.50]
      const nextPres: Array<"teaser" | "zooming" | "fullscreen"> = [];
      const wallScale = isMobile ? 0.68 : isTablet ? 0.44 : 0.31;
      const wallShiftX = isMobile ? 11 : isTablet ? 24 : 29;
      const wallShiftY = isMobile ? -76 : isTablet ? -18 : -16;
      const wallRotY = isMobile ? -4 : isTablet ? -12 : -17;

      let winningBoardIdx = -1;
      for (let b = 0; b < BOARD_STATIONS.length; b++) {
        const minU = b === 0 ? 2.46 : 2 * b + 1.54;
        const maxU = b === 0 ? 3.5 : 2 * b + 3.5;
        if (u >= minU && u <= maxU) {
          winningBoardIdx = b;
          break;
        }
      }

      let activeChamberZoom = 0;

      for (let b = 0; b < BOARD_STATIONS.length; b++) {
        const boardEl = boardRefs.current[b];

        if (b !== winningBoardIdx) {
          nextPres.push("teaser");
          if (boardEl) {
            boardEl.style.opacity = "0";
            boardEl.style.visibility = "hidden";
            boardEl.style.pointerEvents = "none";
          }
          continue;
        }

        // Special centered cinematic entrance-bridge morph for Board 0 (#about)
        if (b === 0) {
          let zoomAbout = 0;
          let opacity = 0;
          let txVw = 0;
          let tyPx = 0;
          let scale = 1;
          let rotateY = 0;

          if (u <= 3.0) {
            zoomAbout = smoothstep(2.48, 2.96, u);
            opacity = smoothstep(2.46, 2.94, u);
            scale = 0.88 + zoomAbout * 0.12;
            tyPx = (1 - zoomAbout) * 14;
          } else {
            zoomAbout = 1 - smoothstep(3.04, 3.4, u);
            txVw = wallShiftX * (1 - zoomAbout);
            tyPx = wallShiftY * (1 - zoomAbout);
            scale = wallScale + (1 - wallScale) * zoomAbout;
            rotateY = wallRotY * (1 - zoomAbout);
            opacity = u <= 3.36 ? 1 : 1 - smoothstep(3.36, 3.5, u);
          }

          const pres: "teaser" | "zooming" | "fullscreen" =
            zoomAbout >= 0.85 ? "fullscreen" : u > 3.35 ? "teaser" : "zooming";
          nextPres.push(pres);

          if (boardEl) {
            const isVisible = opacity > 0.015;
            const isInteractive = zoomAbout > 0.9 && opacity > 0.9;
            boardEl.style.opacity = opacity.toFixed(4);
            boardEl.style.visibility = isVisible ? "visible" : "hidden";
            boardEl.style.pointerEvents = isInteractive ? "auto" : "none";
            boardEl.style.zIndex = zoomAbout > 0.1 ? "45" : "35";
            boardEl.style.transform = `translate3d(${txVw.toFixed(2)}vw, ${tyPx.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(4)}) rotateY(${rotateY.toFixed(2)}deg)`;
          }
          continue;
        }

        // Boards 1..5 (`Schedule` -> `Contact`): Hallway side-wall teaser -> Harry spell -> Fullscreen
        const minU = 2 * b + 1.54;
        const teaserStop = 2 * b + 2; // 4, 6, 8, 10, 12
        const fullStop = 2 * b + 3; // 5, 7, 9, 11, 13
        const maxU = 2 * b + 3.5;

        let zoomB = 0;
        if (u >= teaserStop + 0.4 && u <= fullStop) {
          zoomB = smoothstep(teaserStop + 0.4, fullStop - 0.04, u);
        } else if (u > fullStop && u <= fullStop + 0.5) {
          zoomB = 1 - smoothstep(fullStop + 0.02, fullStop + 0.46, u);
        }

        let opacity = 0;
        let txVw = wallShiftX;
        let tyPx = wallShiftY;
        let scale = wallScale;
        let rotateY = wallRotY;

        if (zoomB > 0.005) {
          activeChamberZoom = zoomB;
          txVw = wallShiftX * (1 - zoomB);
          tyPx = wallShiftY * (1 - zoomB);
          scale = wallScale + (1 - wallScale) * zoomB;
          rotateY = wallRotY * (1 - zoomB);
          opacity = 1;
        } else if (u < teaserStop) {
          const span = Math.max(0.01, teaserStop - minU);
          const pAhead = clamp((teaserStop - u) / span, 0, 1);
          txVw = wallShiftX - pAhead * (isMobile ? 14 : 30);
          tyPx = wallShiftY - pAhead * 54;
          scale = Math.max(0.14, wallScale * (1 - pAhead * 0.56));
          rotateY = wallRotY - pAhead * 12;
          opacity = smoothstep(0, 0.28, 1 - pAhead);
        } else {
          const exitStart = fullStop + 0.46;
          const pPast = clamp((u - exitStart) / Math.max(0.01, maxU - exitStart), 0, 1);
          txVw = wallShiftX + pPast * 28;
          tyPx = wallShiftY + pPast * 18;
          scale = wallScale * (1 + pPast * 0.38);
          rotateY = wallRotY + pPast * 4;
          opacity = pPast > 0.01 ? 1 - smoothstep(0.08, 0.92, pPast) : 1;
        }

        const pres: "teaser" | "zooming" | "fullscreen" =
          zoomB >= 0.85 ? "fullscreen" : zoomB > 0.15 ? "zooming" : "teaser";
        nextPres.push(pres);

        if (boardEl) {
          const isVisible = opacity > 0.015;
          const isInteractive = zoomB > 0.9 && opacity > 0.9;
          boardEl.style.opacity = opacity.toFixed(4);
          boardEl.style.visibility = isVisible ? "visible" : "hidden";
          boardEl.style.pointerEvents = isInteractive ? "auto" : "none";
          boardEl.style.zIndex = zoomB > 0.1 ? "45" : "35";
          boardEl.style.transform = `translate3d(${txVw.toFixed(2)}vw, ${tyPx.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(4)}) rotateY(${rotateY.toFixed(2)}deg)`;
        }
      }

      const presKey = nextPres.join(",");
      if (presKey !== prevPresRef.current) {
        prevPresRef.current = presKey;
        setPresentations(nextPres);
      }

      // 4. SCROLL-DRIVEN CHAMBER DOORWAY APPROACH & PASS-THROUGH TRANSITION (Boards 1..5)
      const doorStageEl = chamberDoorStageRef.current;
      if (doorStageEl) {
        if (activeChamberZoom <= 0.01 || activeChamberZoom >= 0.96) {
          doorStageEl.style.opacity = "0";
          doorStageEl.style.visibility = "hidden";
        } else {
          const doorStageIn = smoothstep(0.01, 0.16, activeChamberZoom);
          const doorStageOut = 1 - smoothstep(0.76, 0.95, activeChamberZoom);
          doorStageEl.style.opacity = (doorStageIn * doorStageOut).toFixed(4);
          doorStageEl.style.visibility = "visible";

          const frameEl = chamberDoorFrameRef.current;
          if (frameEl) {
            const approachScale = smoothstep(0.02, 0.45, activeChamberZoom) * 0.62;
            const passThroughScale =
              smoothstep(0.45, 0.94, activeChamberZoom) * (isMobile ? 1.35 : 1.75);
            const frameScale = 0.42 + approachScale + passThroughScale;
            frameEl.style.transform = `translate3d(0, 0, 0) scale(${frameScale.toFixed(4)})`;
          }

          const openAmt = smoothstep(0.22, 0.72, activeChamberZoom);
          if (chamberDoorLRef.current) {
            chamberDoorLRef.current.style.transform = `translate3d(${(-openAmt * 54).toFixed(2)}%, 0, 0)`;
          }
          if (chamberDoorRRef.current) {
            chamberDoorRRef.current.style.transform = `translate3d(${(openAmt * 54).toFixed(2)}%, 0, 0)`;
          }

          if (chamberDoorGlowRef.current) {
            const glowAmt =
              smoothstep(0.18, 0.55, activeChamberZoom) *
              (1 - smoothstep(0.75, 0.94, activeChamberZoom));
            chamberDoorGlowRef.current.style.opacity = glowAmt.toFixed(4);
          }
        }
      }

      // Sync NavBar highlight & tint ONLY on change (never dispatch events 60x/sec!)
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
        stageRef.current.dataset.presentationMode =
          maxFullscreenZoom > 0.82
            ? "fullscreen"
            : wandCastAmt > 0.12
              ? "casting-magic"
              : u >= 1.45 && u < 2.48
                ? "about-us-board"
                : u >= 0.45 && u < 1.45
                  ? "entering-ljcca"
                  : u > 0.05 && u < 0.45
                    ? "approaching-ljcca"
                    : u >= 3.04
                      ? "hallway"
                      : "entrance";
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      const dt = Math.min(0.08, Math.max(0.001, (now - lastFrame) / 1000));
      lastFrame = now;

      let magnetActive = false;
      if (!mq.matches) {
        const idleMs = now - lastInputTimeRef.current;
        if (idleMs > 240 && Math.abs(targetProgressRef.current - currentProgressRef.current) < 0.04) {
          const nearest = Math.round(targetProgressRef.current);
          const diff = nearest - targetProgressRef.current;
          if (Math.abs(diff) > 0.0005 && Math.abs(diff) < 0.14) {
            targetProgressRef.current += diff * Math.min(1, dt * 6.5);
            magnetActive = true;
          }
        }
      }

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
        applyVisualState(next, next - prev);
      }

      // Only continue requesting frames while actively animating (0% idle CPU when settled!)
      if (Math.abs(targetProgressRef.current - next) > 0.00025 || magnetActive) {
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
      mq.removeEventListener("change", onMqChange);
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
  }, [applyProgressStep, emitNavUpdate, jumpToStation, shouldYieldToInnerBoard, stationIdxFromProgress]);

  const activeMeta = useMemo(
    () => JOURNEY_STATIONS[activeNavIdx] ?? JOURNEY_STATIONS[0],
    [activeNavIdx]
  );

  const showMobileDock =
    activeNavIdx > 0 && presentations[activeNavIdx - 1] !== "fullscreen";

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("tw:mobile-dock-toggle", { detail: { active: showMobileDock } })
    );
    return () => {
      window.dispatchEvent(
        new CustomEvent("tw:mobile-dock-toggle", { detail: { active: false } })
      );
    };
  }, [showMobileDock]);

  return (
    <div
      ref={stageRef}
      data-testid="virtual-journey-viewport"
      data-active-station={activeMeta.id}
      data-journey-progress="0.000"
      data-presentation-mode="entrance"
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

      {/* LJCCA GROUND-FLOOR GRAND ENTRANCE INTERIOR + MONUMENTAL "ABOUT US" ARCHITECTURAL SIGN */}
      <LjccaEntranceInteriorStage
        stageRef={entranceStageRef}
        apertureRef={entranceApertureRef}
        hallColumnsRef={entranceColumnsRef}
        doorOverlayLeftRef={entranceDoorLRef}
        doorOverlayRightRef={entranceDoorRRef}
        boardMountRef={entranceBoardMountRef}
        boardPlaqueRef={entranceBoardPlaqueRef}
      />

      {/* PERSISTENT THIRD-PERSON WIZARDING COLLEGE HALLWAY & CHAMBERS WORLD */}
      <div
        ref={worldRef}
        data-testid="hallway-corridor-stage"
        className="tw-svh-screen pointer-events-none fixed inset-0 z-30 w-screen overflow-hidden [perspective:1400px]"
        style={{ opacity: 0, visibility: "hidden" }}
      >
        {/* Dynamic moving camera-coupled corridor architecture + Harry (enters after #about) */}
        <div
          ref={corridorStageRef}
          className="pointer-events-none absolute inset-0"
          style={{ opacity: 0, visibility: "hidden" }}
        >
        <div
          ref={cameraWorldRef}
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#070E1A] via-[#0F192B] to-[#060B14] will-change-transform"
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
              <linearGradient id="tw-h3-wall-l" x1="0" y1="450" x2="420" y2="450" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#0A101B" />
                <stop offset="72%" stopColor="#131E30" />
                <stop offset="100%" stopColor="#080D17" />
              </linearGradient>
              <linearGradient id="tw-h3-wall-r" x1="1440" y1="450" x2="580" y2="450" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#162032" />
                <stop offset="55%" stopColor="#121B2B" />
                <stop offset="100%" stopColor="#080D16" />
              </linearGradient>
              <linearGradient id="tw-h3-floor" x1="490" y1="530" x2="490" y2="900" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#090D16" />
                <stop offset="40%" stopColor="#131C2D" />
                <stop offset="100%" stopColor="#05080F" />
              </linearGradient>
              <linearGradient id="tw-h3-carpet" x1="490" y1="530" x2="440" y2="900" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#3B0B14" stopOpacity="0.48" />
                <stop offset="50%" stopColor="#52101D" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#26050B" stopOpacity="0.96" />
              </linearGradient>
              <linearGradient id="tw-h3-ray" x1="210" y1="90" x2="860" y2="820" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#F5DBA0" stopOpacity="0.16" />
                <stop offset="55%" stopColor="#DFBE82" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#DFBE82" stopOpacity="0" />
              </linearGradient>
              <radialGradient id="tw-h3-mote-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFDF4" stopOpacity="1" />
                <stop offset="45%" stopColor="#F5D376" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#D6AD60" stopOpacity="0" />
              </radialGradient>
            </defs>

            <path d="M0 0L410 250V570L0 900V0Z" fill="url(#tw-h3-wall-l)" />
            <path d="M1440 0L570 250V570L1440 900V0Z" fill="url(#tw-h3-wall-r)" />
            <path d="M0 0H1440L570 250H410L0 0Z" fill="#060A11" />
            <path d="M0 900L410 570H570L1440 900H0Z" fill="url(#tw-h3-floor)" />

            {/* Dark Antique Oak Wainscot Paneling on Right Wall */}
            <path d="M570 475L1440 625V900L570 570Z" fill="#170E0A" fillOpacity="0.85" />
            <path d="M570 475L1440 625" stroke="#C5A46D" strokeOpacity="0.34" strokeWidth="1.8" />

            {/* Distant Arched Passageway */}
            <path
              d="M410 570V310C410 255 570 255 570 310V570H410Z"
              fill="#0A1322"
              stroke="#C5A46D"
              strokeOpacity="0.22"
              strokeWidth="1.4"
            />

            {/* Converging Perspective Stone Floor Seams */}
            {[0.25, 0.5, 0.75].map((t) => (
              <line
                key={`f3-${t}`}
                x1={410 + 160 * t}
                y1={570}
                x2={1440 * t}
                y2={900}
                stroke="#C5A46D"
                strokeOpacity="0.1"
                strokeWidth="1"
              />
            ))}

            {/* Left-of-center Crimson Hallway Runner Carpet */}
            <path
              d="M446 570H534L590 900H210L446 570Z"
              fill="url(#tw-h3-carpet)"
              stroke="#C5A46D"
              strokeOpacity="0.38"
              strokeWidth="1.6"
            />

            {/* Cyclical Animated Perspective Floor Stone Joints & Carpet Stitch Bands */}
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <g key={`floor-seam-${idx}`}>
                <line
                  ref={(el) => {
                    floorJointRefs.current[idx] = el;
                  }}
                  x1="0"
                  x2="1440"
                  y1="700"
                  y2="700"
                  stroke="#C5A46D"
                  strokeWidth="1.15"
                />
                <line
                  ref={(el) => {
                    floorCarpetJointRefs.current[idx] = el;
                  }}
                  x1="340"
                  x2="560"
                  y1="700"
                  y2="700"
                  stroke="#F2CC65"
                  strokeDasharray="4 6"
                  strokeWidth="1.2"
                />
              </g>
            ))}

            <path d="M180 75L890 830H540L180 260V75Z" fill="url(#tw-h3-ray)" />

            {/* Discrete Short-Lived Golden Spell Dust Motes (NO solid laser or web line) */}
            {[0, 1, 2, 3, 4].map((idx) => (
              <circle
                key={`spell-mote-${idx}`}
                ref={(el) => {
                  spellMoteRefs.current[idx] = el;
                }}
                data-testid="wand-spell-mote"
                cx="575"
                cy="635"
                r={5.5 - idx * 0.55}
                fill="url(#tw-h3-mote-glow)"
                style={{ opacity: 0 }}
              />
            ))}
          </svg>

          {/* 6 Cyclical Exponential-Depth 3D Hallway Bay Rings (Doors, Pillars, Windows, Lanterns) */}
          {!reducedMotion &&
            Array.from({ length: NUM_DEPTH_BAYS }).map((_, bayIdx) => (
              <div
                key={bayIdx}
                ref={(el) => {
                  bayRefs.current[bayIdx] = el;
                }}
                data-hallway-bay={bayIdx}
                style={{ transformOrigin: "34% 46%" }}
                className="pointer-events-none absolute inset-0 will-change-transform"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 1440 900"
                  preserveAspectRatio="xMidYMid slice"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-full w-full"
                >
                  {/* Overhead Stone Vault Rib */}
                  <path
                    d="M120 0C225 148 360 242 490 242C665 242 980 148 1280 0"
                    stroke="#2E4264"
                    strokeWidth="4.5"
                    strokeOpacity="0.58"
                  />
                  {/* Left Wall Tall Arched Mahogany Door + Stone Frame + Warm Transom + Brass Knob */}
                  <path
                    d="M142 178C142 130 212 116 248 148V730L142 794V178Z"
                    fill="#141C2B"
                    stroke="#C5A46D"
                    strokeOpacity="0.48"
                    strokeWidth="2"
                  />
                  <path
                    d="M154 190C154 148 206 136 238 160V718L154 776V190Z"
                    fill="#26150E"
                    stroke="#D6AD60"
                    strokeOpacity="0.42"
                    strokeWidth="1.4"
                  />
                  <path
                    d="M164 210L226 190V682L164 724V210Z"
                    fill="#190D08"
                    stroke="#C5A46D"
                    strokeOpacity="0.22"
                    strokeWidth="1"
                  />
                  {/* Warm golden light slit under & above left door */}
                  <path d="M164 188L226 170V180L164 198Z" fill="#FFE6A3" fillOpacity="0.34" />
                  <circle cx="226" cy="462" r="5" fill="#F2CC65" fillOpacity="0.92" />
                  {/* High Leaded Clerestory Window on Left Wall */}
                  <path
                    d="M272 95C272 68 308 62 330 78V218L272 238V95Z"
                    fill="#243C60"
                    fillOpacity="0.54"
                    stroke="#416292"
                    strokeOpacity="0.55"
                    strokeWidth="1.4"
                  />
                  <circle cx="285" cy="284" r="6.5" fill="#F5D376" fillOpacity="0.88" />
                  <circle cx="285" cy="284" r="34" fill="#F2CC65" fillOpacity="0.18" />

                  {/* Right Wall Stone Pilaster Column & Arched Chamber Door + Lantern */}
                  <path
                    d="M842 135L870 128V760L842 746V135Z"
                    fill="#0D1524"
                    fillOpacity="0.78"
                    stroke="#C5A46D"
                    strokeOpacity="0.26"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M936 168C936 126 1044 108 1106 142V804L936 732V168Z"
                    fill="#111A2A"
                    stroke="#C5A46D"
                    strokeOpacity="0.38"
                    strokeWidth="1.8"
                  />
                  <path
                    d="M952 184C952 146 1036 130 1090 158V782L952 718V184Z"
                    fill="#24130C"
                    stroke="#D6AD60"
                    strokeOpacity="0.34"
                    strokeWidth="1.2"
                  />
                  <circle cx="968" cy="462" r="4.8" fill="#F2CC65" fillOpacity="0.88" />
                  <circle cx="845" cy="195" r="7" fill="#F5D376" fillOpacity="0.9" />
                  <circle cx="845" cy="195" r="44" fill="#F2CC65" fillOpacity="0.18" />
                </svg>
              </div>
            ))}
        </div>

        {/* Ambient Golden Corridor Dust Motes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {[
            { left: "24%", top: "30%", delay: "0s" },
            { left: "44%", top: "48%", delay: "-1.9s" },
            { left: "62%", top: "24%", delay: "-2.7s" },
            { left: "34%", top: "62%", delay: "-1.1s" },
          ].map((mote, i) => (
            <span
              key={i}
              className="animate-candle-float absolute h-1 w-1 rounded-full bg-[#F5D376]/55"
              style={{ left: mote.left, top: mote.top, animationDelay: mote.delay }}
            />
          ))}
        </div>

        {/* HARRY POTTER WALKING & CASTING MAGIC IN FOREGROUND HALLWAY */}
        <div
          ref={harryRef}
          data-testid="walking-wizard-character"
          className="pointer-events-none absolute bottom-[calc(5.75rem+env(safe-area-inset-bottom))] left-[4%] z-40 h-[180px] w-[132px] min-[400px]:h-[192px] min-[400px]:w-[140px] sm:bottom-[5%] sm:left-[18%] sm:h-[240px] sm:w-[175px] lg:left-[26%] lg:h-[285px] lg:w-[208px] will-change-transform"
          style={
            {
              "--hw-leg-l": "0",
              "--hw-leg-r": "0",
              "--hw-stride-sin": "0",
              "--hw-stride-abs": "0",
              "--hw-cast": "0",
              "--hw-wand-glow": "0",
            } as React.CSSProperties
          }
        >
          <HarryHallwayRig />
        </div>
        </div>

        {/* Backdrop Vignette ONLY fading in behind zoomed fullscreen Notice Board (no CSS transition-opacity fighting rAF!) */}
        <div
          ref={dimBackdropRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-30 bg-[#040914] opacity-0"
        />

        {/* CHAMBER DOORWAY APPROACH & PASS-THROUGH PORTAL (Scroll-scrubbed & reversible) */}
        <div
          ref={chamberDoorStageRef}
          data-testid="chamber-door-portal"
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center overflow-hidden"
          style={{ opacity: 0, visibility: "hidden" }}
        >
          <div
            ref={chamberDoorFrameRef}
            className="relative flex h-[78vh] w-[86vw] max-w-[540px] items-center justify-center will-change-transform"
            style={{ transformOrigin: "50% 50%", transform: "translate3d(0, 0, 0) scale(0.42)" }}
          >
            {/* Warm golden interior room glow revealed as double doors part */}
            <div
              ref={chamberDoorGlowRef}
              className="pointer-events-none absolute inset-4 rounded-t-[160px] bg-[radial-gradient(ellipse_at_50%_46%,rgba(255,231,166,0.45)_0%,rgba(214,173,96,0.18)_48%,transparent_78%)] opacity-0"
            />

            {/* Carved Stone Archway Frame */}
            <div className="relative h-full w-full overflow-hidden rounded-t-[170px] border-[6px] border-[#C5A46D]/60 bg-transparent shadow-[0_0_80px_rgba(4,9,20,0.9),inset_0_0_32px_rgba(214,173,96,0.22)]">
              <div className="pointer-events-none absolute inset-0 rounded-t-[164px] border-2 border-[#1A2B45]/90" />

              {/* Left Oak & Antique Gold Chamber Door Leaf */}
              <div
                ref={chamberDoorLRef}
                className="absolute inset-y-0 left-0 w-1/2 border-r border-[#D6AD60]/55 bg-gradient-to-r from-[#1A0E0A] via-[#2B1710] to-[#1D100B] will-change-transform"
              >
                <div className="absolute inset-4 rounded-tl-[130px] border border-[#D6AD60]/30" />
                <div className="absolute right-3 top-1/2 h-6 w-2 -translate-y-1/2 rounded-full bg-[#D6AD60] shadow-[0_0_10px_rgba(242,204,101,0.7)]" />
              </div>

              {/* Right Oak & Antique Gold Chamber Door Leaf */}
              <div
                ref={chamberDoorRRef}
                className="absolute inset-y-0 right-0 w-1/2 border-l border-[#D6AD60]/55 bg-gradient-to-l from-[#1A0E0A] via-[#2B1710] to-[#1D100B] will-change-transform"
              >
                <div className="absolute inset-4 rounded-tr-[130px] border border-[#D6AD60]/30" />
                <div className="absolute left-3 top-1/2 h-6 w-2 -translate-y-1/2 rounded-full bg-[#D6AD60] shadow-[0_0_10px_rgba(242,204,101,0.7)]" />
              </div>
            </div>
          </div>
        </div>

        {/* SINGLE ACTIVE PHYSICAL SIDE-WALL NOTICE BOARD THAT ZOOMS CLEANLY TO FULL SCREEN */}
        {BOARD_STATIONS.map((station, bIdx) => (
          <section
            key={station.id}
            id={station.id}
            ref={(el) => {
              boardRefs.current[bIdx] = el;
            }}
            aria-hidden={presentations[bIdx] !== "fullscreen"}
            className="tw-board-section fixed left-1/2 max-w-[1140px] [contain:layout_style_paint] will-change-transform"
            style={{
              opacity: 0,
              visibility: "hidden",
              pointerEvents: "none",
              transformOrigin: "center center",
              transform: "translate3d(29vw, -16px, 0) translate(-50%, -50%) scale(0.31)",
            }}
          >
            <MorphingNoticeBoardShell
              station={station}
              presentation={presentations[bIdx] ?? "teaser"}
              spellGlow={glowingBoardIdx === bIdx}
              onPrevStation={() => jumpToStation(bIdx)}
              onNextStation={() => jumpToStation(bIdx + 2)}
              onHomeStation={() => jumpToStation(0)}
              hasNext={bIdx + 1 < BOARD_STATIONS.length}
              fullContent={
                boardNodes[station.id as Exclude<StationMeta["id"], "home">]
              }
            />
          </section>
        ))}
      </div>

      {/* Coordinated Full-Width Mobile Hallway / Schedule Navigation Dock (respects safe areas & clears Floating Hat) */}
      {showMobileDock && (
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
            className="font-wizarding inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1 rounded-xl border border-white/15 bg-[#102B4C]/85 px-3 text-xs font-semibold uppercase tracking-wider text-[#F4EBD5] transition-colors hover:border-[#D6AD60]/60 sm:px-4"
          >
            <ChevronLeft className="h-4 w-4 shrink-0" />
            <span className="hidden min-[360px]:inline">Prev</span>
          </button>

          <button
            type="button"
            onClick={() => jumpToStation(0)}
            aria-label={`Jump back to Home from ${activeMeta.boardTitle}`}
            className="flex min-h-[44px] min-w-0 flex-1 flex-col items-center justify-center rounded-xl px-2 py-1 text-center hover:bg-white/5"
          >
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D6AD60]">
              {activeMeta.chamberLabel} • {activeNavIdx}/{BOARD_STATIONS.length}
            </span>
            <span className="font-wizarding w-full truncate text-sm font-bold uppercase tracking-wider text-[#F2CC65]">
              {activeMeta.shortLabel}
            </span>
          </button>

          {activeNavIdx < BOARD_STATIONS.length ? (
            <button
              type="button"
              onClick={() => jumpToStation(activeNavIdx + 1)}
              aria-label="Next section"
              className="font-wizarding inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1 rounded-xl border border-[#D6AD60]/55 bg-[#740F20]/90 px-3 text-xs font-semibold uppercase tracking-wider text-[#F4EBD5] transition-colors hover:bg-[#9E1B32] sm:px-4"
            >
              <span className="hidden min-[360px]:inline">Next</span>
              <ChevronRight className="h-4 w-4 shrink-0" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => jumpToStation(0)}
              aria-label="Return to Home"
              className="font-wizarding inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1 rounded-xl border border-[#D6AD60]/55 bg-[#740F20]/90 px-3 text-xs font-semibold uppercase tracking-wider text-[#F4EBD5] transition-colors hover:bg-[#9E1B32] sm:px-4"
            >
              <Home className="h-4 w-4 shrink-0" />
              <span className="hidden min-[360px]:inline">Home</span>
            </button>
          )}
        </nav>
      )}

      {/* Discreet Station Compass Diamonds */}
      <nav
        aria-label="Campus Hallway Chapters"
        className="no-print fixed right-3 top-1/2 z-50 hidden -translate-y-1/2 flex-col items-end gap-2 lg:flex"
      >
        {JOURNEY_STATIONS.map((station, idx) => {
          const isCurrent = activeNavIdx === idx;
          return (
            <button
              key={station.id}
              type="button"
              onClick={() => jumpToStation(idx)}
              title={`${station.chamberLabel}: ${station.boardTitle}`}
              aria-label={`Jump to ${station.chamberLabel} — ${station.boardTitle}`}
              aria-current={isCurrent ? "step" : undefined}
              className="group flex items-center gap-2 focus:outline-none"
            >
              <span
                className={`font-wizarding rounded border px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider transition-all ${
                  isCurrent
                    ? "border-[#D6AD60]/60 bg-[#091526]/90 text-[#F2CC65] opacity-100"
                    : "border-white/15 bg-[#091526]/75 text-[#E8EDF4]/75 opacity-0 group-hover:opacity-100"
                }`}
              >
                {station.shortLabel}
              </span>
              <span
                className={`block h-2 w-2 rotate-45 border transition-all duration-300 ${
                  isCurrent
                    ? "scale-125 border-[#F2CC65] bg-[#D6AD60] shadow-[0_0_8px_rgba(242,204,101,0.7)]"
                    : "border-[#D6AD60]/45 bg-[#091526]/65 group-hover:border-[#F2CC65]"
                }`}
              />
            </button>
          );
        })}
      </nav>
    </div>
  );
}
