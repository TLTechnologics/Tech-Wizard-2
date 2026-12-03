"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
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
  getPortalConfig,
  getPortalThemeVars,
  type PortalId,
} from "@/lib/portals";

function PortalBadgeIcon({ id }: { id: PortalId }) {
  switch (id) {
    case "schedule":
      return <CalendarDays className="h-4 w-4" />;
    case "workshops":
      return <BookOpen className="h-4 w-4" />;
    case "hackathons":
      return <Code2 className="h-4 w-4" />;
    case "tech-gallery":
      return <Compass className="h-4 w-4" />;
    case "tickets":
      return <Ticket className="h-4 w-4" />;
  }
}

function ItemIcon({ name }: { name: string }) {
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

export function PortalExperienceView({
  portalId,
  schedule,
  settings,
  onBack,
}: {
  portalId: PortalId;
  schedule: PublicScheduleItem[];
  settings: PublicSiteSettings;
  onBack: () => void;
}) {
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const cfg = getPortalConfig(portalId);
  const themeVars = getPortalThemeVars(portalId);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.dataset.twModalOpen = "true";
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onBack();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      delete document.body.dataset.twModalOpen;
      document.body.style.overflow = prevOverflow;
    };
  }, [onBack]);

  const workshops = schedule.filter((item) =>
    ["bhavesh-workshop", "thakkar-workshop"].includes(item.slug)
  );
  const hackathons = schedule.filter((item) =>
    [
      "bhavesh-hackathon",
      "thakkar-hackathon",
      "parents-workshop-and-winners",
    ].includes(item.slug)
  );

  return (
    <div
      role="region"
      aria-label={`${cfg.title} Portal Experience`}
      data-testid={`portal-experience-${portalId}`}
      data-portal-theme={portalId}
      style={themeVars}
      className="fixed inset-0 z-[75] flex flex-col overflow-hidden bg-[var(--theme-background)] text-[var(--theme-text)] transition-colors duration-300"
    >
      {/* Ambient Theme Top Glow */}
      <div
        aria-hidden="true"
        style={{
          background: `radial-gradient(ellipse at 50% 0%, ${cfg.theme.primary}29 0%, transparent 65%)`,
        }}
        className="pointer-events-none absolute inset-x-0 top-0 h-72"
      />

      {/* Top Bar with BACK TO PORTAL HALL (clears fixed PublicNavbar) */}
      <header className="relative flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[var(--theme-primary)]/35 bg-[var(--theme-background)]/92 px-4 pb-3 pt-[4.5rem] backdrop-blur-md sm:px-8 sm:pb-4 sm:pt-20">
        <button
          type="button"
          onClick={onBack}
          data-testid="back-to-portal-hall"
          className="font-wizarding inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border border-[var(--theme-primary)]/75 bg-[var(--theme-surface)] px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--theme-text)] shadow-md transition-colors hover:border-[var(--theme-glow)] hover:bg-[var(--theme-secondary)]/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-glow)] sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4 shrink-0 text-[var(--theme-glow)]" />
          <span className="md:hidden">Back to Compass</span>
          <span className="hidden md:inline">Back to Portal Hall</span>
        </button>

        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--theme-primary)]/55 bg-[var(--theme-surface)] px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[var(--theme-glow)]">
          <PortalBadgeIcon id={portalId} />
          <span>
            {cfg.numberLabel} • {cfg.title}
          </span>
        </div>
      </header>

      {/* Scrollable Full-Screen Portal Content */}
      <div className="thin-scrollbar relative flex-1 overflow-y-auto px-4 py-7 sm:px-8 sm:py-10">
        <div className="mx-auto w-full max-w-6xl">
          {/* ==============================================================
              PORTAL 01 — THE OFFICIAL SCHEDULE (Antique Gold / Amber)
              ============================================================== */}
          {portalId === "schedule" && (
            <div>
              <div className="flex flex-col justify-between gap-4 border-b border-[var(--theme-primary)]/30 pb-6 md:flex-row md:items-end">
                <div>
                  <span className="font-serif-accent text-xs font-semibold uppercase tracking-[0.22em] text-[var(--theme-glow)] sm:text-sm">
                    Portal I • 18–24 January 2027
                  </span>
                  <h1 className="font-display mt-1.5 text-3xl font-bold text-[var(--theme-text)] sm:text-4xl lg:text-5xl">
                    THE OFFICIAL SCHEDULE
                  </h1>
                </div>
                <div className="rounded-xl border border-[var(--theme-primary)]/55 bg-[var(--theme-surface)] px-4 py-3 text-sm text-[var(--theme-text)]">
                  <span className="font-semibold text-[var(--theme-glow)]">
                    External Visitor Policy:{" "}
                  </span>
                  {EVENT_INFO.externalVisitorNotice}
                </div>
              </div>

              {/* Seven-Day Interactive Timeline */}
              <div className="mt-7 space-y-3.5">
                {schedule.map((item) => {
                  const isSelected = selectedDay === item.dayNumber;
                  const isGallery = item.isExternalAllowed;
                  const seatsLeft = Math.max(
                    0,
                    item.capacity - item.registeredCount
                  );

                  return (
                    <div
                      key={item.id}
                      data-testid={`schedule-day-${item.dayNumber}`}
                      style={{
                        boxShadow: isSelected
                          ? `0 12px 32px ${cfg.theme.primary}28`
                          : undefined,
                      }}
                      className={`overflow-hidden rounded-2xl border bg-[var(--theme-surface)] transition-all duration-200 ${
                        isSelected
                          ? "border-[var(--theme-glow)]"
                          : "border-[var(--theme-primary)]/35 hover:border-[var(--theme-primary)]/75"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedDay(isSelected ? -1 : item.dayNumber)
                        }
                        aria-expanded={isSelected}
                        className="flex w-full cursor-pointer items-center justify-between gap-4 p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-glow)] sm:p-5"
                      >
                        <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--theme-primary)]/55 bg-[var(--theme-background)] text-[var(--theme-glow)]">
                            <ItemIcon name={item.iconName} />
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-bold uppercase tracking-wider text-[var(--theme-glow)]">
                                Day {item.dayNumber} • {item.displayDate}
                              </span>
                              {isGallery && (
                                <span className="rounded-full bg-[var(--theme-primary)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--theme-background)]">
                                  Open to External Visitors
                                </span>
                              )}
                            </div>
                            <h2 className="font-display mt-0.5 break-words text-lg font-bold text-[var(--theme-text)] sm:text-xl">
                              {item.title}
                            </h2>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-3">
                          <span className="hidden rounded-lg border border-[var(--theme-primary)]/35 bg-[var(--theme-background)]/65 px-3 py-1 text-xs font-semibold text-[var(--theme-text)]/90 sm:inline-block">
                            {item.accessLabel}
                          </span>
                          <ChevronDown
                            className={`h-5 w-5 text-[var(--theme-glow)] transition-transform duration-200 ${
                              isSelected ? "rotate-180" : ""
                            }`}
                          />
                        </div>
                      </button>

                      {isSelected && (
                        <div className="border-t border-[var(--theme-primary)]/25 bg-[var(--theme-background)]/55 px-4 py-4 sm:px-6 sm:py-5">
                          <p className="text-sm leading-relaxed text-[var(--theme-text)]/92 sm:text-base">
                            {item.description}
                          </p>
                          <div className="mt-4 grid gap-3 sm:grid-cols-3">
                            <div className="rounded-xl border border-[var(--theme-primary)]/30 bg-[var(--theme-surface)] p-3">
                              <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--theme-glow)]">
                                Category
                              </span>
                              <span className="mt-1 block text-sm font-semibold text-[var(--theme-text)]">
                                {item.category.replace("_", " ")}
                              </span>
                            </div>
                            <div className="rounded-xl border border-[var(--theme-primary)]/30 bg-[var(--theme-surface)] p-3">
                              <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--theme-glow)]">
                                Participation Eligibility
                              </span>
                              <span className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--theme-text)]">
                                <ShieldCheck className="h-4 w-4 text-[var(--theme-glow)]" />
                                {item.accessLabel}
                              </span>
                            </div>
                            <div className="rounded-xl border border-[var(--theme-primary)]/30 bg-[var(--theme-surface)] p-3">
                              <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--theme-glow)]">
                                Status
                              </span>
                              <span className="mt-1 block text-sm font-semibold text-[var(--theme-text)]">
                                {item.registrationOpen
                                  ? isGallery
                                    ? `Visitor Passes Open (${seatsLeft} seats left)`
                                    : "Active Academic Schedule"
                                  : "Registration Closed"}
                              </span>
                            </div>
                          </div>

                          {isGallery && (
                            <div className="mt-4 flex flex-wrap gap-3">
                              <Link
                                href="/tickets"
                                className="font-wizarding inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[var(--theme-primary)] px-5 py-2.5 text-sm font-bold text-[var(--theme-background)] transition-colors hover:bg-[var(--theme-glow)]"
                              >
                                <Ticket className="h-4 w-4" />
                                Get Visitor Tickets
                              </Link>
                              <Link
                                href="/tickets#lookup"
                                className="font-wizarding inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[var(--theme-primary)]/60 bg-[var(--theme-surface)] px-4 py-2.5 text-sm font-medium text-[var(--theme-text)] transition-colors hover:border-[var(--theme-glow)] hover:bg-[var(--theme-secondary)]/35"
                              >
                                <QrCode className="h-4 w-4 text-[var(--theme-glow)]" />
                                Find Existing Pass
                              </Link>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ==============================================================
              PORTAL 02 — WORKSHOPS (Sapphire Blue)
              ============================================================== */}
          {portalId === "workshops" && (
            <div>
              <div className="border-b border-[var(--theme-primary)]/30 pb-6 text-center">
                <span className="font-serif-accent text-xs font-semibold uppercase tracking-[0.24em] text-[var(--theme-glow)] sm:text-sm">
                  Portal II • Technical Mastery
                </span>
                <h1 className="font-display mt-2 text-3xl font-bold text-[var(--theme-text)] sm:text-4xl lg:text-5xl">
                  Workshops
                </h1>
                <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[var(--theme-text)]/88 sm:text-base">
                  Hands-on technical workshop streams crafted for LJCCA students
                  to build practical engineering foundations and modern software
                  craftsmanship.
                </p>
              </div>

              <div className="mt-8 grid gap-6 lg:grid-cols-2">
                {workshops.map((w) => (
                  <article
                    key={w.id}
                    data-testid={`workshop-panel-${w.slug}`}
                    className="flex flex-col justify-between rounded-2xl border border-[var(--theme-primary)]/45 bg-[var(--theme-surface)] p-6 shadow-2xl transition-colors hover:border-[var(--theme-glow)] sm:p-8"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--theme-primary)]/55 bg-[var(--theme-background)] px-3 py-1 text-xs font-bold text-[var(--theme-glow)]">
                          <CalendarDays className="h-3.5 w-3.5" />
                          Day {w.dayNumber} • {w.displayDate}
                        </span>
                        <span className="text-xs font-bold uppercase tracking-widest text-[var(--theme-glow)]">
                          Workshop Stream
                        </span>
                      </div>

                      <div className="mt-5 flex items-center gap-3.5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--theme-primary)]/55 bg-[var(--theme-background)] text-[var(--theme-glow)]">
                          <ItemIcon name={w.iconName} />
                        </div>
                        <h2 className="font-display text-2xl font-bold text-[var(--theme-text)]">
                          {w.title}
                        </h2>
                      </div>

                      <p className="mt-4 text-sm leading-relaxed text-[var(--theme-text)]/90 sm:text-base">
                        {w.description}
                      </p>
                    </div>

                    <div className="mt-6 grid gap-3 border-t border-[var(--theme-primary)]/25 pt-5 sm:grid-cols-2">
                      <div className="rounded-xl border border-[var(--theme-primary)]/30 bg-[var(--theme-background)]/65 p-3.5">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--theme-glow)]">
                          Eligibility
                        </span>
                        <span className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--theme-text)]">
                          <ShieldCheck className="h-4 w-4 text-[var(--theme-glow)]" />
                          {w.accessLabel}
                        </span>
                      </div>
                      <div className="rounded-xl border border-[var(--theme-primary)]/30 bg-[var(--theme-background)]/65 p-3.5">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--theme-glow)]">
                          Participation
                        </span>
                        <span className="mt-1 block text-sm font-semibold text-[var(--theme-text)]">
                          {w.registrationOpen
                            ? "Active Academic Schedule"
                            : "Registration Closed"}
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* ==============================================================
              PORTAL 03 — HACKATHONS (Royal Purple)
              ============================================================== */}
          {portalId === "hackathons" && (
            <div>
              <div className="border-b border-[var(--theme-primary)]/30 pb-6 text-center">
                <span className="font-serif-accent text-xs font-semibold uppercase tracking-[0.24em] text-[var(--theme-glow)] sm:text-sm">
                  Portal III • Competitive Build Sprints &amp; Closing
                </span>
                <h1 className="font-display mt-2 text-3xl font-bold text-[var(--theme-text)] sm:text-4xl lg:text-5xl">
                  Hackathons
                </h1>
                <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[var(--theme-text)]/88 sm:text-base">
                  Intensive collaborative build sprints challenging LJCCA
                  students to architect, prototype, and present working
                  technology under mentorship.
                </p>
              </div>

              <div className="mt-8 grid gap-6 lg:grid-cols-3">
                {hackathons.map((h) => (
                  <article
                    key={h.id}
                    data-testid={`hackathon-panel-${h.slug}`}
                    className="flex flex-col justify-between rounded-2xl border border-[var(--theme-primary)]/45 bg-[var(--theme-surface)] p-6 shadow-2xl transition-colors hover:border-[var(--theme-glow)]"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--theme-primary)]/55 bg-[var(--theme-background)] px-3 py-1 text-xs font-bold text-[var(--theme-glow)]">
                          <CalendarDays className="h-3.5 w-3.5" />
                          Day {h.dayNumber} • {h.displayDate}
                        </span>
                        <span className="text-[11px] font-bold uppercase tracking-widest text-[var(--theme-glow)]">
                          {h.category === "CEREMONY"
                            ? "Closing Day"
                            : "Hackathon"}
                        </span>
                      </div>

                      <div className="mt-5 flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--theme-primary)]/55 bg-[var(--theme-background)] text-[var(--theme-glow)]">
                          <ItemIcon name={h.iconName} />
                        </div>
                        <h2 className="font-display text-xl font-bold text-[var(--theme-text)]">
                          {h.title}
                        </h2>
                      </div>

                      <p className="mt-4 text-sm leading-relaxed text-[var(--theme-text)]/90">
                        {h.description}
                      </p>
                    </div>

                    <div className="mt-6 space-y-2.5 border-t border-[var(--theme-primary)]/25 pt-4">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[var(--theme-glow)]">
                        <ShieldCheck className="h-4 w-4 shrink-0" />
                        <span>Eligibility: {h.accessLabel}</span>
                      </div>
                      <p className="text-xs text-[var(--theme-text)]/78">
                        {h.registrationOpen
                          ? "Active Academic Schedule"
                          : "Registration Closed"}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* ==============================================================
              PORTAL 04 — TECH GALLERY (Emerald Green)
              ============================================================== */}
          {portalId === "tech-gallery" && (
            <div>
              <div className="border-b border-[var(--theme-primary)]/30 pb-6 text-center">
                <span className="font-serif-accent text-xs font-bold uppercase tracking-[0.22em] text-[var(--theme-glow)] sm:text-sm">
                  Portal IV • 21 &amp; 22 January 2027 • Flagship Exhibition
                </span>
                <h1 className="font-display mt-2 text-3xl font-bold text-[var(--theme-text)] sm:text-4xl lg:text-5xl">
                  The Tech Gallery
                </h1>
                <p className="mx-auto mt-3 max-w-3xl text-sm leading-relaxed text-[var(--theme-text)]/88 sm:text-base">
                  {settings.techGallerySubtitle} Choose your pathway below based
                  on whether you are exhibiting a student project or visiting
                  from an external college.
                </p>
              </div>

              <div className="mt-8 grid gap-6 lg:grid-cols-2">
                {/* Pathway A: Showcase Your Project */}
                <div
                  data-testid="portal-pathway-showcase"
                  className="flex flex-col justify-between rounded-2xl border border-[var(--theme-primary)]/50 bg-[var(--theme-surface)] p-6 shadow-2xl transition-colors hover:border-[var(--theme-glow)] sm:p-8"
                >
                  <div>
                    <div className="inline-flex items-center gap-2 rounded-full border border-[var(--theme-primary)]/55 bg-[var(--theme-background)] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--theme-glow)]">
                      <Flame className="h-3.5 w-3.5" />
                      <span>Pathway A • Showcase Your Project</span>
                    </div>
                    <h2 className="font-display mt-4 text-2xl font-bold text-[var(--theme-text)] sm:text-3xl">
                      Showcase Your Project
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--theme-text)]/90 sm:text-base">
                      Built an inspiring software, AI, IoT, or creative
                      technology solution? Register as a participant, submit
                      your project and team details, and earn organizer approval
                      to exhibit live at Tech Gallery.
                    </p>
                    <ul className="mt-5 space-y-2.5 text-sm text-[var(--theme-text)]/88">
                      <li className="flex items-start gap-2.5">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--theme-glow)]" />
                        <span>Individual &amp; team participation supported</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--theme-glow)]" />
                        <span>Unique submission reference ID &amp; status tracking</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--theme-glow)]" />
                        <span>Official WhatsApp confirmation upon organizer approval</span>
                      </li>
                    </ul>
                  </div>

                  <div className="mt-7 flex flex-wrap gap-3">
                    <Link
                      href="/register-project"
                      className="font-wizarding inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[var(--theme-primary)] px-5 py-3 text-sm font-bold text-[var(--theme-background)] transition-colors hover:bg-[var(--theme-glow)]"
                    >
                      Register Your Project
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/track"
                      className="font-wizarding inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[var(--theme-primary)]/60 bg-[var(--theme-background)]/50 px-4 py-3 text-sm font-medium text-[var(--theme-text)] transition-colors hover:border-[var(--theme-glow)] hover:bg-[var(--theme-secondary)]/35"
                    >
                      <Search className="h-4 w-4 text-[var(--theme-glow)]" />
                      Track Submission
                    </Link>
                  </div>
                </div>

                {/* Pathway B: Visit Tech Gallery */}
                <div
                  data-testid="portal-pathway-visit"
                  className="flex flex-col justify-between rounded-2xl border border-[var(--theme-primary)]/50 bg-[var(--theme-surface)] p-6 shadow-2xl transition-colors hover:border-[var(--theme-glow)] sm:p-8"
                >
                  <div>
                    <div className="inline-flex items-center gap-2 rounded-full border border-[var(--theme-primary)]/55 bg-[var(--theme-background)] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--theme-glow)]">
                      <Ticket className="h-3.5 w-3.5" />
                      <span>Pathway B • Visit Tech Gallery</span>
                    </div>
                    <h2 className="font-display mt-4 text-2xl font-bold text-[var(--theme-text)] sm:text-3xl">
                      Visit Tech Gallery
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--theme-text)]/90 sm:text-base">
                      Students from other colleges are welcome exclusively on{" "}
                      <strong className="text-[var(--theme-glow)]">
                        21 &amp; 22 January 2027
                      </strong>{" "}
                      to explore student projects, attend live tech demos, and
                      connect with creators at LJCCA.
                    </p>
                    <ul className="mt-5 space-y-2.5 text-sm text-[var(--theme-text)]/88">
                      <li className="flex items-start gap-2.5">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--theme-glow)]" />
                        <span>Authorized visit dates: 21 Jan &amp; 22 Jan 2027 only</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--theme-glow)]" />
                        <span>Instant digital invitation pass with encrypted QR code</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--theme-glow)]" />
                        <span>Downloadable PDF invitation for campus entry check-in</span>
                      </li>
                    </ul>
                  </div>

                  <div className="mt-7 flex flex-wrap gap-3">
                    <Link
                      href="/tickets"
                      className="font-wizarding inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[var(--theme-primary)] px-5 py-3 text-sm font-bold text-[var(--theme-background)] transition-colors hover:bg-[var(--theme-glow)]"
                    >
                      Get Visitor Tickets
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/tickets#lookup"
                      className="font-wizarding inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[var(--theme-primary)]/60 bg-[var(--theme-background)]/50 px-4 py-3 text-sm font-medium text-[var(--theme-text)] transition-colors hover:border-[var(--theme-glow)] hover:bg-[var(--theme-secondary)]/35"
                    >
                      <QrCode className="h-4 w-4 text-[var(--theme-glow)]" />
                      Find Existing Pass
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==============================================================
              PORTAL 05 — GET TICKETS (Ruby Red)
              ============================================================== */}
          {portalId === "tickets" && (
            <div className="mx-auto max-w-4xl">
              <div className="rounded-2xl border border-[var(--theme-primary)]/60 bg-[var(--theme-surface)] p-6 shadow-2xl sm:p-10">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--theme-primary)]/30 pb-6">
                  <div>
                    <span className="font-serif-accent text-xs font-semibold uppercase tracking-[0.22em] text-[var(--theme-glow)] sm:text-sm">
                      Portal V • Digital Invitation &amp; QR Pass
                    </span>
                    <h1 className="font-display mt-1.5 text-3xl font-bold text-[var(--theme-text)] sm:text-4xl">
                      Claim Your Visitor Pass
                    </h1>
                  </div>
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--theme-primary)]/60 bg-[var(--theme-background)] text-[var(--theme-glow)]">
                    <QrCode className="h-7 w-7" />
                  </div>
                </div>

                <p className="mt-6 text-sm leading-relaxed text-[var(--theme-text)]/92 sm:text-base">
                  Visiting from another college? Generate your personalized
                  digital invitation pass valid strictly for{" "}
                  <strong className="text-[var(--theme-glow)]">
                    21 January 2027
                  </strong>{" "}
                  or{" "}
                  <strong className="text-[var(--theme-glow)]">
                    22 January 2027
                  </strong>
                  . Every pass includes a server-verified QR code for campus
                  check-in and an instant downloadable PDF invitation.
                </p>

                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl border border-[var(--theme-primary)]/35 bg-[var(--theme-background)]/65 p-4">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--theme-glow)]">
                      Pass Type
                    </span>
                    <span className="mt-1 block text-sm font-semibold text-[var(--theme-text)]">
                      External Visitor Pass
                    </span>
                  </div>
                  <div className="rounded-xl border border-[var(--theme-primary)]/35 bg-[var(--theme-background)]/65 p-4">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--theme-glow)]">
                      Authorized Dates
                    </span>
                    <span className="mt-1 block text-sm font-semibold text-[var(--theme-text)]">
                      21 or 22 Jan 2027
                    </span>
                  </div>
                  <div className="rounded-xl border border-[var(--theme-primary)]/35 bg-[var(--theme-background)]/65 p-4">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--theme-glow)]">
                      Verification
                    </span>
                    <span className="mt-1 block text-sm font-semibold text-[var(--theme-text)]">
                      Encrypted QR &amp; PDF
                    </span>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    href="/tickets"
                    className="font-wizarding inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[var(--theme-primary)] px-6 py-3 text-sm font-bold text-[var(--theme-background)] transition-colors hover:bg-[var(--theme-glow)]"
                  >
                    Register for Visitor Pass
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/tickets#lookup"
                    className="font-wizarding inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-[var(--theme-primary)]/60 bg-[var(--theme-background)]/50 px-5 py-3 text-sm font-medium text-[var(--theme-text)] transition-colors hover:border-[var(--theme-glow)] hover:bg-[var(--theme-secondary)]/35"
                  >
                    <QrCode className="h-4 w-4 text-[var(--theme-glow)]" />
                    Retrieve Existing Ticket
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
