"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Code2,
  Compass,
  Cpu,
  Flame,
  QrCode,
  Search,
  ShieldCheck,
  Sparkles,
  Ticket,
  Trophy,
} from "lucide-react";
import { EVENT_INFO } from "@/lib/constants";
import type { PublicSiteSettings } from "@/lib/settings";
import type { PublicScheduleItem } from "@/components/public/HomeSections";
import {
  buildScheduleDossier,
  buildShowcasePathwayDossier,
  buildVisitorPathwayDossier,
  type EventDossierData,
} from "@/lib/event-dossier";
import { EventDetailsModal } from "@/components/public/EventDetailsModal";

interface DossierState {
  items: EventDossierData[];
  index: number;
}

interface DossierContextValue {
  openDossier: (items: EventDossierData[], index: number) => void;
}

const DossierModalContext = createContext<DossierContextValue | null>(null);

export function DossierModalProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DossierState | null>(null);

  const openDossier = useCallback((items: EventDossierData[], index: number) => {
    if (items.length === 0) return;
    setState({
      items,
      index: Math.max(0, Math.min(index, items.length - 1)),
    });
  }, []);

  const closeDossier = useCallback(() => {
    setState(null);
  }, []);

  const handlePrev = useCallback(() => {
    setState((prev) =>
      prev && prev.items.length > 1
        ? {
            items: prev.items,
            index: (prev.index - 1 + prev.items.length) % prev.items.length,
          }
        : prev
    );
  }, []);

  const handleNext = useCallback(() => {
    setState((prev) =>
      prev && prev.items.length > 1
        ? {
            items: prev.items,
            index: (prev.index + 1) % prev.items.length,
          }
        : prev
    );
  }, []);

  const handleViewAll = useCallback(() => {
    setState(null);
    window.dispatchEvent(
      new CustomEvent("tw:navigate-station", { detail: { id: "schedule" } })
    );
  }, []);

  const activeDossier = state ? (state.items[state.index] ?? null) : null;
  const hasSiblings = Boolean(state && state.items.length > 1);

  return (
    <DossierModalContext.Provider value={{ openDossier }}>
      {children}
      <EventDetailsModal
        dossier={activeDossier}
        hasSiblings={hasSiblings}
        onPrev={handlePrev}
        onNext={handleNext}
        onViewAll={handleViewAll}
        onClose={closeDossier}
      />
    </DossierModalContext.Provider>
  );
}

function useDossierModal() {
  const ctx = useContext(DossierModalContext);
  if (!ctx) {
    throw new Error("useDossierModal must be used inside DossierModalProvider");
  }
  return ctx;
}

function ScheduleIcon({ name }: { name: string }) {
  switch (name) {
    case "BookOpen":
      return <BookOpen className="h-5 w-5" />;
    case "Code2":
      return <Code2 className="h-5 w-5" />;
    case "Compass":
      return <Compass className="h-5 w-5" />;
    case "Trophy":
      return <Trophy className="h-5 w-5" />;
    case "Cpu":
      return <Cpu className="h-5 w-5" />;
    case "Award":
      return <Award className="h-5 w-5" />;
    default:
      return <Sparkles className="h-5 w-5" />;
  }
}

export function InteractiveScheduleBoard({
  schedule,
}: {
  schedule: PublicScheduleItem[];
}) {
  const { openDossier } = useDossierModal();
  const dossiers = useMemo(
    () => schedule.map((item) => buildScheduleDossier(item, "schedule")),
    [schedule]
  );

  return (
    <div className="text-[#E8EDF4]">
      <div className="tw-reveal-head flex flex-col items-start justify-between gap-3 md:flex-row md:items-end md:gap-4">
        <div>
          <span className="font-serif-accent text-xs font-semibold uppercase tracking-[0.2em] text-[#BFC8C4] sm:text-sm sm:tracking-[0.24em]">
            Seven Days • 18–24 January 2027
          </span>
          <h2
            className="font-display mt-1 font-bold text-[#F4EBD5] sm:mt-1.5"
            style={{ fontSize: "clamp(1.65rem, 6vw, 2.55rem)" }}
          >
            Official Event Schedule
          </h2>
        </div>

        <div className="tw-reveal-desc rounded-xl border border-[#E4B83F]/60 bg-[#101817]/90 px-3.5 py-2.5 text-sm text-[#F8F0D9] shadow-md sm:px-4 sm:py-3">
          <span className="font-semibold text-[#F2CC65]">
            External Visitor Policy:{" "}
          </span>
          {EVENT_INFO.externalVisitorNotice}
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:mt-7 sm:gap-3.5 lg:grid-cols-2">
        {schedule.map((item, idx) => {
          const isGallery = item.isExternalAllowed;
          const isLastOdd =
            schedule.length % 2 === 1 && idx === schedule.length - 1;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={`schedule-card-${item.slug}`}
              onClick={() => openDossier(dossiers, idx)}
              className={`tw-reveal-card group relative flex min-w-0 cursor-pointer flex-col justify-between gap-3 rounded-xl border p-3.5 text-left transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CC65] sm:p-4 ${
                isLastOdd ? "lg:col-span-2 lg:flex-row lg:items-center" : ""
              } ${
                isGallery
                  ? "border-[#E4B83F]/75 bg-gradient-to-r from-[#191919]/95 via-[#1C2A24] to-[#191919]/95 shadow-lg hover:border-[#F2CC65] hover:shadow-[0_14px_34px_rgba(228,184,63,0.22)]"
                  : "border-[#BFC8C4]/25 bg-[#101817]/70 hover:border-[#F2CC65]/80 hover:bg-[#13221D]/90 hover:shadow-[0_12px_28px_rgba(0,0,0,0.48)]"
              }`}
            >
              <div className="flex min-w-0 items-start gap-3 sm:gap-3.5">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors sm:h-11 sm:w-11 ${
                    isGallery
                      ? "border-[#E4B83F]/70 bg-[#E4B83F]/15 text-[#F2CC65]"
                      : "border-[#BFC8C4]/30 bg-[#1B5E46]/50 text-[#BFC8C4] group-hover:border-[#F2CC65]/70 group-hover:text-[#F2CC65]"
                  }`}
                >
                  <ScheduleIcon name={item.iconName} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <span
                      className={`text-xs font-bold uppercase tracking-wider ${
                        isGallery ? "text-[#F2CC65]" : "text-[#BFC8C4]"
                      }`}
                    >
                      Day {item.dayNumber} • {item.displayDate}
                    </span>
                    {isGallery && (
                      <span className="rounded-full bg-[#E4B83F] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#191919]">
                        Open to External Visitors
                      </span>
                    )}
                  </div>
                  <h3 className="font-display mt-0.5 break-words text-lg font-bold text-[#F4EBD5] transition-colors group-hover:text-[#F2CC65]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#E8EDF4]/85">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 lg:border-t-0 lg:pt-0">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                    isGallery
                      ? "border-[#E4B83F]/50 bg-[#E4B83F]/10 text-[#F2CC65]"
                      : "border-[#BFC8C4]/25 bg-[#123B30]/70 text-[#BFC8C4]"
                  }`}
                >
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                  <span>{item.accessLabel}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D6AD60] transition-colors group-hover:text-[#F2CC65]">
                  <span>
                    {item.registrationOpen
                      ? isGallery
                        ? `Visitor Passes Open (${Math.max(0, item.capacity - item.registeredCount)} seats left)`
                        : "View Details"
                      : "Registration Closed"}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function InteractiveWorkshopsBoard({
  items,
}: {
  items: PublicScheduleItem[];
}) {
  const { openDossier } = useDossierModal();
  const dossiers = useMemo(
    () => items.map((card) => buildScheduleDossier(card, "workshops")),
    [items]
  );

  return (
    <div className="text-[#E8EDF4]">
      <div className="tw-reveal-head mx-auto max-w-3xl text-center">
        <span className="font-serif-accent text-xs font-semibold uppercase tracking-[0.2em] text-[#D6AD60] sm:text-sm sm:tracking-[0.24em]">
          Skill Mastery &amp; Competitive Sprints
        </span>
        <h2
          className="font-display mt-1.5 font-bold text-[#E8EDF4] sm:mt-2"
          style={{ fontSize: "clamp(1.65rem, 6vw, 2.55rem)" }}
        >
          Workshops &amp; Hackathons
        </h2>
      </div>
      <p className="tw-reveal-desc mx-auto mt-2 max-w-3xl text-center text-sm text-[#E8EDF4]/82 sm:mt-2.5 sm:text-base">
        Dedicated technical tracks crafted for LJCCA learners, culminating
        in the Parents Workshop and official Winner Announcements.
      </p>

      <div className="mt-5 grid gap-4 sm:mt-8 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
        {items.map((card, idx) => {
          const isHackathon = card.category === "HACKATHON";
          const isCeremony = card.category === "CEREMONY";
          return (
            <button
              key={card.id}
              type="button"
              data-testid={`workshop-card-${card.slug}`}
              onClick={() => openDossier(dossiers, idx)}
              className={`tw-reveal-card group flex h-full min-w-0 cursor-pointer flex-col justify-between rounded-xl border p-4 text-left shadow-md transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CC65] sm:p-5 sm:shadow-lg ${
                isHackathon
                  ? "border-[#D6AD60]/45 bg-[#0C213D]/92 hover:border-[#F2CC65] hover:bg-[#102A4D]/95 hover:shadow-[0_14px_30px_rgba(242,204,101,0.16)]"
                  : isCeremony
                    ? "border-[#C5A46D]/50 bg-[#2C0B14]/88 hover:border-[#F2CC65] hover:bg-[#380E1A]/95 hover:shadow-[0_14px_30px_rgba(242,204,101,0.16)]"
                    : "border-[#A87545]/50 bg-[#0B1D34]/90 hover:border-[#F2CC65] hover:bg-[#0F2643]/95 hover:shadow-[0_14px_30px_rgba(242,204,101,0.16)]"
              }`}
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-[#A87545]/45 bg-[#244E78]/45 px-2.5 py-1 text-xs font-semibold text-[#F2CC65]">
                    <CalendarDays className="h-3.5 w-3.5 shrink-0" />
                    {card.displayDate}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      isHackathon
                        ? "border-[#F2CC65]/40 bg-[#F2CC65]/12 text-[#F2CC65]"
                        : isCeremony
                          ? "border-[#D6AD60]/45 bg-[#740F20]/70 text-[#F4EBD5]"
                          : "border-[#A87545]/45 bg-[#102B4C]/80 text-[#D6AD60]"
                    }`}
                  >
                    {isHackathon
                      ? "Hackathon"
                      : isCeremony
                        ? "Closing Day"
                        : "Workshop"}
                  </span>
                </div>

                <div className="mt-3.5 flex items-center gap-3 sm:mt-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#D6AD60]/40 bg-[#102B4C] text-[#D6AD60] transition-colors group-hover:border-[#F2CC65] group-hover:text-[#F2CC65]">
                    <ScheduleIcon name={card.iconName} />
                  </div>
                  <h3 className="font-display min-w-0 break-words text-lg font-bold text-[#F4EBD5] transition-colors group-hover:text-[#F2CC65]">
                    {card.title}
                  </h3>
                </div>

                <p className="mt-2.5 text-sm leading-relaxed text-[#E8EDF4]/85">
                  {card.description}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3 sm:mt-5">
                <span className="text-xs font-medium text-[#D6AD60]">
                  Access: {card.accessLabel}
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#F2CC65]">
                  <span>Details</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function InteractiveTechGalleryBoard({
  settings,
}: {
  settings: PublicSiteSettings;
}) {
  const { openDossier } = useDossierModal();
  const pathwayDossiers = useMemo(
    () => [buildShowcasePathwayDossier(settings), buildVisitorPathwayDossier()],
    [settings]
  );

  const onPathwayKeyDown = (
    e: KeyboardEvent<HTMLDivElement>,
    idx: number
  ) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openDossier(pathwayDossiers, idx);
    }
  };

  return (
    <div className="text-[#191919]">
      <div className="tw-reveal-head mx-auto max-w-3xl text-center">
        <span className="font-serif-accent text-xs font-bold uppercase tracking-[0.2em] text-[#740F20] sm:text-sm sm:tracking-[0.24em]">
          21 &amp; 22 January 2027 • Flagship Exhibition
        </span>
        <h2
          className="font-display mt-1.5 font-bold text-[#191919] sm:mt-2"
          style={{ fontSize: "clamp(1.75rem, 6.2vw, 2.75rem)" }}
        >
          The Tech Gallery
        </h2>
      </div>
      <p className="tw-reveal-desc mx-auto mt-2 max-w-3xl text-center text-sm leading-relaxed text-[#191919]/82 sm:mt-2.5 sm:text-base">
        {settings.techGallerySubtitle} Choose your pathway below based on
        whether you are exhibiting a student project or visiting from an
        external college.
      </p>

      <div className="mt-5 grid gap-4 sm:mt-8 sm:gap-6 lg:grid-cols-2">
        {/* Pathway 1: Showcase Your Project */}
        <div
          role="button"
          tabIndex={0}
          data-testid="tech-gallery-pathway-showcase"
          aria-label="Inspect Pathway 1: Showcase Your Project"
          onClick={() => openDossier(pathwayDossiers, 0)}
          onKeyDown={(e) => onPathwayKeyDown(e, 0)}
          className="tw-reveal-card group flex h-full min-w-0 cursor-pointer flex-col justify-between rounded-2xl border-2 border-[#123B30] bg-[#123B30] p-4 text-[#F4EBD5] shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E4B83F] hover:shadow-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E4B83F] sm:p-6 lg:p-7 lg:shadow-xl"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#BFC8C4]/40 bg-[#1B5E46] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#F4EBD5] sm:px-3.5 sm:text-xs">
                <Flame className="h-3.5 w-3.5 shrink-0 text-[#F2CC65]" />
                <span>Pathway 1 • Project Exhibitors</span>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#F2CC65] opacity-85 transition-opacity group-hover:opacity-100">
                <span>View Details</span>
                <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5" />
              </span>
            </div>
            <h3 className="font-display mt-3.5 text-xl font-bold text-[#F4EBD5] transition-colors group-hover:text-[#F2CC65] sm:mt-4 sm:text-2xl">
              Showcase Your Project
            </h3>
            <p className="mt-2 text-[13px] leading-relaxed text-[#E8EDF4]/85 sm:mt-2.5 sm:text-sm">
              Built an inspiring software, AI, IoT, or creative technology
              solution? Register as a participant, submit your project and
              team details, and earn approval to exhibit live at Tech Gallery.
            </p>
            <ul className="mt-3.5 space-y-2 text-[13px] text-[#BFC8C4] sm:mt-4 sm:text-sm">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F2CC65]" />
                <span>Individual &amp; team participation supported</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F2CC65]" />
                <span>Unique submission reference ID &amp; status tracking</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F2CC65]" />
                <span>Official WhatsApp confirmation upon organizer approval</span>
              </li>
            </ul>
          </div>

          <div className="tw-reveal-cta mt-5 flex flex-col gap-2.5 sm:mt-7 sm:flex-row sm:flex-wrap sm:gap-3">
            <Link
              href="/register-project"
              onClick={(e) => e.stopPropagation()}
              className="font-wizarding inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#E4B83F] px-5 py-3 text-sm font-bold text-[#191919] transition-colors hover:bg-[#F2CC65] sm:w-auto"
            >
              Register Your Project
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/track"
              onClick={(e) => e.stopPropagation()}
              className="font-wizarding inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#BFC8C4]/40 px-4 py-3 text-sm font-medium text-[#F4EBD5] hover:bg-white/10 sm:w-auto"
            >
              <Search className="h-4 w-4" />
              Track Submission
            </Link>
          </div>
        </div>

        {/* Pathway 2: Visit Tech Gallery */}
        <div
          role="button"
          tabIndex={0}
          data-testid="tech-gallery-pathway-visit"
          aria-label="Inspect Pathway 2: Visit Tech Gallery"
          onClick={() => openDossier(pathwayDossiers, 1)}
          onKeyDown={(e) => onPathwayKeyDown(e, 1)}
          className="tw-reveal-card group flex h-full min-w-0 cursor-pointer flex-col justify-between rounded-2xl border-2 border-[#740F20] bg-[#191919] p-4 text-[#F4EBD5] shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E4B83F] hover:shadow-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E4B83F] sm:p-6 lg:p-7 lg:shadow-xl"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E4B83F]/50 bg-[#740F20] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#F4EBD5] sm:px-3.5 sm:text-xs">
                <Ticket className="h-3.5 w-3.5 shrink-0 text-[#F2CC65]" />
                <span>Pathway 2 • External College Visitors</span>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#F2CC65] opacity-85 transition-opacity group-hover:opacity-100">
                <span>View Details</span>
                <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5" />
              </span>
            </div>
            <h3 className="font-display mt-3.5 text-xl font-bold text-[#F2CC65] sm:mt-4 sm:text-2xl">
              Visit Tech Gallery
            </h3>
            <p className="mt-2 text-[13px] leading-relaxed text-[#E8EDF4]/85 sm:mt-2.5 sm:text-sm">
              Students from other colleges are welcome exclusively on{" "}
              <strong className="text-[#F2CC65]">
                21 &amp; 22 January 2027
              </strong>{" "}
              to explore student projects, attend live tech demos, and
              connect with creators at LJCCA.
            </p>
            <ul className="mt-3.5 space-y-2 text-[13px] text-[#E8EDF4]/85 sm:mt-4 sm:text-sm">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E4B83F]" />
                <span>Authorized visit dates: 21 Jan &amp; 22 Jan 2027 only</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E4B83F]" />
                <span>Instant digital invitation pass with encrypted QR code</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E4B83F]" />
                <span>Downloadable PDF invitation for campus entry check-in</span>
              </li>
            </ul>
          </div>

          <div className="tw-reveal-cta mt-5 flex flex-col gap-2.5 sm:mt-7 sm:flex-row sm:flex-wrap sm:gap-3">
            <Link
              href="/tickets"
              onClick={(e) => e.stopPropagation()}
              className="font-wizarding inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#740F20] px-5 py-3 text-sm font-bold text-[#F4EBD5] ring-1 ring-[#E4B83F]/60 transition-colors hover:bg-[#9E1B32] sm:w-auto"
            >
              Get Visitor Tickets
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/tickets#lookup"
              onClick={(e) => e.stopPropagation()}
              className="font-wizarding inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-white/20 px-4 py-3 text-sm font-medium text-[#F4EBD5] hover:bg-white/10 sm:w-auto"
            >
              <QrCode className="h-4 w-4 text-[#E4B83F]" />
              Find Existing Pass
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
