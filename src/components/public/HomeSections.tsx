import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Code2,
  Compass,
  Cpu,
  ExternalLink,
  Flame,
  Lightbulb,
  QrCode,
  Search,
  ShieldCheck,
  Sparkles,
  Ticket,
  Trophy,
  Users,
} from "lucide-react";
import { EVENT_INFO } from "@/lib/constants";
import type { PublicSiteSettings } from "@/lib/settings";
import { CountdownTimer } from "@/components/public/CountdownTimer";
import {
  FloatingCandles,
  GoldenParticlesCanvas,
} from "@/components/public/MagicalAtmosphere";
import { HeroWizardingCampusScene } from "@/components/public/HeroWizardingCampusScene";
import { TechWizardLogo } from "@/components/public/TechWizardLogo";
import { VirtualWizardingViewport } from "@/components/public/WizardingHallway";

export interface PublicScheduleItem {
  id: string;
  dayNumber: number;
  eventDate: string;
  displayDate: string;
  title: string;
  slug: string;
  category: string;
  description: string;
  accessCategory: string;
  accessLabel: string;
  isExternalAllowed: boolean;
  registrationOpen: boolean;
  capacity: number;
  registeredCount: number;
  houseTheme: string;
  iconName: string;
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

export function HomeSections({
  schedule,
  settings,
  footerNode,
}: {
  schedule: PublicScheduleItem[];
  settings: PublicSiteSettings;
  footerNode?: ReactNode;
}) {
  const workshopAndHackathonItems = schedule.filter((item) =>
    [
      "bhavesh-workshop",
      "thakkar-workshop",
      "bhavesh-hackathon",
      "thakkar-hackathon",
      "parents-workshop-and-winners",
    ].includes(item.slug)
  );

  return (
    <main className="tw-svh-screen w-screen overflow-hidden">
      <VirtualWizardingViewport
        heroNode={
          <div className="tw-hero-stage relative flex h-full w-full items-center overflow-hidden bg-gradient-to-b from-[#071222] via-[#0F2747] to-[#0B1D36] pt-[max(4.25rem,calc(4rem+env(safe-area-inset-top)))] pb-[max(4.5rem,calc(4rem+env(safe-area-inset-bottom)))] text-[#E8EDF4] sm:pt-20 sm:pb-36 lg:py-16">
            <div
              id="hero-nav-sentinel"
              className="pointer-events-none absolute top-0 left-0 h-20 w-full"
            />

            <HeroWizardingCampusScene />
            <GoldenParticlesCanvas />

            <div
              data-hero-ui="true"
              className="tw-hero-ui thin-scrollbar relative z-10 mx-auto max-h-full w-full max-w-5xl overflow-y-auto px-4 py-2 text-center sm:px-6 lg:overflow-visible lg:px-8 will-change-transform"
            >
              <div className="mb-2.5 flex justify-center sm:mb-3.5">
                <TechWizardLogo size="hero" eager />
              </div>

              <div className="inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-[#D6AD60]/55 bg-[#061121]/82 px-3.5 py-1.5 text-[11px] font-medium tracking-[0.14em] text-[#D6AD60] uppercase shadow-[0_6px_20px_rgba(3,8,18,0.55)] sm:gap-2 sm:px-4.5 sm:text-xs sm:tracking-[0.18em]">
                <span>Hosted &amp; Organized by</span>
                <span className="font-semibold text-[#F4EBD5]">LJCCA</span>
                <span className="text-[#D6AD60]/70">&amp;</span>
                <span className="font-semibold text-[#F4EBD5]">AiRA Lab</span>
              </div>

              <h1
                className="font-harry-hero tw-hero-badge-spacer mt-3 bg-gradient-to-b from-[#FFF7DF] via-[#F2CC65] to-[#C8963E] bg-clip-text font-bold text-transparent sm:mt-4"
                style={{ fontSize: "clamp(2.65rem, 11vw, 5.1rem)", lineHeight: 1.04 }}
              >
                TECH WIZARD
              </h1>

              <p
                className="font-serif-accent mt-2 italic text-[#F4EBD5]/95 drop-shadow-[0_2px_10px_rgba(3,8,18,0.8)] sm:mt-2.5"
                style={{ fontSize: "clamp(1.15rem, 4.8vw, 1.85rem)", lineHeight: 1.25 }}
              >
                &ldquo;{EVENT_INFO.tagline}&rdquo;
              </p>

              <p className="mx-auto mt-2.5 max-w-2xl text-sm leading-relaxed text-[#E8EDF4]/92 drop-shadow-[0_2px_8px_rgba(3,8,18,0.85)] sm:mt-3 sm:text-base md:text-[1.0625rem]">
                {EVENT_INFO.description}
              </p>

              <p className="mt-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D6AD60] sm:mt-3 sm:text-xs sm:tracking-[0.22em]">
                18 January 2027 – 24 January 2027 • 7 Days of Innovation (IST)
              </p>

              {/* Delicate ornamental antique-gold divider */}
              <div
                aria-hidden="true"
                className="mx-auto mt-3 flex w-44 items-center justify-center gap-2.5 sm:mt-3.5 sm:w-64"
              >
                <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#D6AD60]/65" />
                <span className="h-2 w-2 rotate-45 border border-[#F2CC65] bg-[#3B7CA8]/50" />
                <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#D6AD60]/65" />
              </div>

              <div className="mt-4 flex justify-center sm:mt-5">
                <CountdownTimer />
              </div>

              <div className="mx-auto mt-5 flex w-full max-w-[340px] flex-col items-stretch justify-center gap-2.5 sm:mt-6 sm:max-w-none sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                <Link
                  href="/#about"
                  scroll={false}
                  className="font-wizarding inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-[#F2CC65]/80 bg-gradient-to-b from-[#EED286] via-[#D6AD60] to-[#B78836] px-6 py-3 text-sm font-bold tracking-wide text-[#1A1308] shadow-[0_8px_24px_rgba(3,8,18,0.6),inset_0_1px_0_rgba(255,248,225,0.65)] transition-transform hover:scale-[1.02] sm:min-h-[48px]"
                >
                  Explore the Event
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/#tech-gallery"
                  scroll={false}
                  className="font-wizarding inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-[#D6AD60]/65 bg-[#071324]/88 px-6 py-3 text-sm font-semibold tracking-wide text-[#F4EBD5] shadow-[0_8px_24px_rgba(3,8,18,0.6)] transition-colors hover:border-[#F2CC65] hover:bg-[#102744]/90 sm:min-h-[48px]"
                >
                  <Sparkles className="h-4 w-4 text-[#F2CC65]" />
                  Enter the Tech Gallery
                </Link>
              </div>
            </div>
          </div>
        }
        boardNodes={{
          /* ================================================================
             NOTICE BOARD 1 FULL PRESENTATION: ABOUT TECH WIZARD 2027
             ================================================================ */
          about: (
            <div className="relative">
              <FloatingCandles variant="about" />
              <div className="relative z-10">
                <div className="tw-reveal-head mx-auto max-w-3xl text-center">
                  <div className="mb-2.5 flex justify-center">
                    <TechWizardLogo size="md" />
                  </div>
                  <span className="font-serif-accent text-xs font-semibold uppercase tracking-[0.2em] text-[#D6AD60] sm:text-sm sm:tracking-[0.24em]">
                    The Enchanted Academy of Engineering
                  </span>
                  <h2
                    className="font-display mt-1.5 font-bold text-[#F4EBD5] sm:mt-2"
                    style={{ fontSize: "clamp(1.65rem, 6vw, 2.65rem)" }}
                  >
                    About TECH WIZARD 2027
                  </h2>
                </div>

                <div className="tw-reveal-desc mx-auto max-w-3xl text-center">
                  <p className="mt-2.5 text-sm leading-relaxed text-[#F4EBD5]/90 sm:mt-3 sm:text-base">
                    Hosted and organized by{" "}
                    <strong>LJ College of Computer Application (LJCCA)</strong> and{" "}
                    <strong>AiRA Lab</strong>, TECH WIZARD 2027 brings together
                    curious builders, creative problem-solvers, and technology
                    mentors across seven carefully structured days in Ahmedabad.
                  </p>
                  <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2 sm:mt-4 sm:gap-3">
                    <span className="rounded-lg border border-[#D6AD60]/45 bg-[#4D0915]/75 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-[#F4EBD5] sm:px-3.5 sm:text-xs sm:tracking-wider">
                      LJ College of Computer Application (LJCCA)
                    </span>
                    <span className="rounded-lg border border-[#D6AD60]/45 bg-[#4D0915]/75 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-[#F4EBD5] sm:px-3.5 sm:text-xs sm:tracking-wider">
                      AiRA Lab
                    </span>
                  </div>
                </div>

                <div className="mt-6 grid gap-3.5 sm:mt-8 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
                  {[
                    {
                      icon: <Lightbulb className="h-5 w-5 text-[#DFBE82] sm:h-6 sm:w-6" />,
                      title: "Innovation & Creativity",
                      body: "Turning classroom concepts into practical software, hardware, and interactive prototypes built with craft and discipline.",
                    },
                    {
                      icon: <BookOpen className="h-5 w-5 text-[#DFBE82] sm:h-6 sm:w-6" />,
                      title: "Guided Workshops",
                      body: "Dedicated LJCCA workshop days led by Bhavesh and Thakkar streams to sharpen real-world engineering skills.",
                    },
                    {
                      icon: <Code2 className="h-5 w-5 text-[#DFBE82] sm:h-6 sm:w-6" />,
                      title: "Intensive Hackathons",
                      body: "Collaborative build sprints challenging LJCCA teams to architect, code, and pitch working technology.",
                    },
                    {
                      icon: <Users className="h-5 w-5 text-[#DFBE82] sm:h-6 sm:w-6" />,
                      title: "Tech Gallery Exhibition",
                      body: "Two flagship exhibition days welcoming visiting students from external colleges to experience student creations.",
                    },
                  ].map((card) => (
                    <div
                      key={card.title}
                      className="tw-reveal-card h-full rounded-xl border border-[#C5A46D]/35 bg-[#4A101C]/95 p-4 text-[#F3EBDD] shadow-md transition-colors duration-200 hover:border-[#C5A46D]/70 hover:bg-[#571422] sm:p-5 sm:shadow-lg"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#C5A46D]/35 bg-[#380B14]/90 sm:h-11 sm:w-11">
                        {card.icon}
                      </div>
                      <h3 className="font-display mt-3 text-lg font-bold text-[#F3EBDD] sm:mt-4">
                        {card.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#F3EBDD]/85 sm:mt-2">
                        {card.body}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ),

          /* ================================================================
             NOTICE BOARD 2 FULL PRESENTATION: OFFICIAL 7-DAY SCHEDULE
             ================================================================ */
          schedule: (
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
                    <div
                      key={item.id}
                      className={`tw-reveal-card relative flex min-w-0 flex-col justify-between gap-3 rounded-xl border p-3.5 transition-colors sm:p-4 ${
                        isLastOdd ? "lg:col-span-2 lg:flex-row lg:items-center" : ""
                      } ${
                        isGallery
                          ? "border-[#E4B83F]/75 bg-gradient-to-r from-[#191919]/95 via-[#1C2A24] to-[#191919]/95 shadow-lg"
                          : "border-[#BFC8C4]/25 bg-[#101817]/70 hover:border-[#BFC8C4]/45"
                      }`}
                    >
                      <div className="flex min-w-0 items-start gap-3 sm:gap-3.5">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border sm:h-11 sm:w-11 ${
                            isGallery
                              ? "border-[#E4B83F]/70 bg-[#E4B83F]/15 text-[#F2CC65]"
                              : "border-[#BFC8C4]/30 bg-[#1B5E46]/50 text-[#BFC8C4]"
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
                          <h3 className="font-display mt-0.5 break-words text-lg font-bold text-[#F4EBD5]">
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
                        <span className="text-xs text-[#E8EDF4]/70">
                          {item.registrationOpen
                            ? isGallery
                              ? `Visitor Passes Open (${Math.max(0, item.capacity - item.registeredCount)} seats left)`
                              : "Active Academic Schedule"
                            : "Registration Closed"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ),

          /* ================================================================
             NOTICE BOARD 3 FULL PRESENTATION: WORKSHOPS & HACKATHONS
             ================================================================ */
          workshops: (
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
                {workshopAndHackathonItems.map((card) => {
                  const isHackathon = card.category === "HACKATHON";
                  const isCeremony = card.category === "CEREMONY";
                  return (
                    <div
                      key={card.id}
                      className="tw-reveal-card flex h-full min-w-0 flex-col justify-between rounded-xl border border-[#A87545]/50 bg-[#0B1D34]/90 p-4 shadow-md sm:p-5 sm:shadow-lg lg:transition-transform lg:hover:-translate-y-0.5"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-md border border-[#A87545]/45 bg-[#244E78]/45 px-2.5 py-1 text-xs font-semibold text-[#F2CC65]">
                            <CalendarDays className="h-3.5 w-3.5 shrink-0" />
                            {card.displayDate}
                          </span>
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A87545]">
                            {isHackathon
                              ? "Hackathon"
                              : isCeremony
                                ? "Closing Day"
                                : "Workshop"}
                          </span>
                        </div>

                        <div className="mt-3.5 flex items-center gap-3 sm:mt-4">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#D6AD60]/40 bg-[#102B4C] text-[#D6AD60]">
                            <ScheduleIcon name={card.iconName} />
                          </div>
                          <h3 className="font-display min-w-0 break-words text-lg font-bold text-[#F4EBD5]">
                            {card.title}
                          </h3>
                        </div>

                        <p className="mt-2.5 text-sm leading-relaxed text-[#E8EDF4]/85">
                          {card.description}
                        </p>
                      </div>

                      <div className="mt-4 border-t border-white/10 pt-3 sm:mt-5">
                        <span className="text-xs font-medium text-[#D6AD60]">
                          Access: {card.accessLabel}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ),

          /* ================================================================
             NOTICE BOARD 4 FULL PRESENTATION: THE TECH GALLERY
             ================================================================ */
          "tech-gallery": (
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
                <div className="tw-reveal-card flex h-full min-w-0 flex-col justify-between rounded-2xl border-2 border-[#123B30] bg-[#123B30] p-4 text-[#F4EBD5] shadow-lg sm:p-6 lg:p-7 lg:shadow-xl">
                  <div>
                    <div className="inline-flex items-center gap-2 rounded-full border border-[#BFC8C4]/40 bg-[#1B5E46] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#F4EBD5] sm:px-3.5 sm:text-xs">
                      <Flame className="h-3.5 w-3.5 shrink-0 text-[#F2CC65]" />
                      <span>Pathway 1 • Project Exhibitors</span>
                    </div>
                    <h3 className="font-display mt-3.5 text-xl font-bold text-[#F4EBD5] sm:mt-4 sm:text-2xl">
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
                      className="font-wizarding inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#E4B83F] px-5 py-3 text-sm font-bold text-[#191919] transition-colors hover:bg-[#F2CC65] sm:w-auto"
                    >
                      Register Your Project
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/track"
                      className="font-wizarding inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#BFC8C4]/40 px-4 py-3 text-sm font-medium text-[#F4EBD5] hover:bg-white/10 sm:w-auto"
                    >
                      <Search className="h-4 w-4" />
                      Track Submission
                    </Link>
                  </div>
                </div>

                {/* Pathway 2: Visit Tech Gallery */}
                <div className="tw-reveal-card flex h-full min-w-0 flex-col justify-between rounded-2xl border-2 border-[#740F20] bg-[#191919] p-4 text-[#F4EBD5] shadow-lg sm:p-6 lg:p-7 lg:shadow-xl">
                  <div>
                    <div className="inline-flex items-center gap-2 rounded-full border border-[#E4B83F]/50 bg-[#740F20] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#F4EBD5] sm:px-3.5 sm:text-xs">
                      <Ticket className="h-3.5 w-3.5 shrink-0 text-[#F2CC65]" />
                      <span>Pathway 2 • External College Visitors</span>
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
                      className="font-wizarding inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#740F20] px-5 py-3 text-sm font-bold text-[#F4EBD5] ring-1 ring-[#E4B83F]/60 transition-colors hover:bg-[#9E1B32] sm:w-auto"
                    >
                      Get Visitor Tickets
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/tickets#lookup"
                      className="font-wizarding inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-white/20 px-4 py-3 text-sm font-medium text-[#F4EBD5] hover:bg-white/10 sm:w-auto"
                    >
                      <QrCode className="h-4 w-4 text-[#E4B83F]" />
                      Find Existing Pass
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ),

          /* ================================================================
             NOTICE BOARD 5 FULL PRESENTATION: PORTALS & VISITOR PASSES
             ================================================================ */
          portals: (
            <div>
              <div className="tw-reveal-card flex flex-col items-start justify-between gap-4 rounded-xl border border-[#BFC8C4]/25 bg-[#101817]/70 p-4 sm:gap-6 sm:p-6 lg:flex-row lg:items-center">
                <div className="min-w-0 max-w-xl">
                  <span className="font-serif-accent text-xs font-semibold uppercase tracking-[0.2em] text-[#BFC8C4] sm:tracking-[0.22em]">
                    Three-Step Exhibitor Workflow
                  </span>
                  <h2 className="font-display mt-1.5 text-xl font-bold text-[#F4EBD5] sm:text-2xl">
                    Project Participation Portal
                  </h2>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#E8EDF4]/82 sm:text-sm">
                    Complete your participant registration, submit your project
                    abstract and team roster, and track organizer approval status in
                    real time.
                  </p>
                </div>

                <div className="grid w-full gap-2.5 sm:grid-cols-3 lg:w-auto lg:gap-3">
                  {[
                    { step: "Step 1", label: "Participant Profile" },
                    { step: "Step 2", label: "Project & Team Details" },
                    { step: "Step 3", label: "Approval & WhatsApp" },
                  ].map((s) => (
                    <div
                      key={s.step}
                      className="rounded-xl border border-[#BFC8C4]/25 bg-[#101817]/75 px-3.5 py-2.5 sm:px-4 sm:py-3"
                    >
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-[#F2CC65]">
                        {s.step}
                      </span>
                      <span className="mt-0.5 block text-sm font-medium text-[#F4EBD5]">
                        {s.label}
                      </span>
                    </div>
                  ))}
                </div>

                <Link
                  href="/register-project"
                  className="font-wizarding tw-reveal-cta inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-[#BFC8C4] px-5 py-3 text-sm font-bold text-[#101817] transition-colors hover:bg-[#F4EBD5] lg:w-auto"
                >
                  Start Project Registration
                  <ExternalLink className="h-4 w-4" />
                </Link>
              </div>

              <div className="tw-reveal-card mt-6 grid items-center gap-6 border-t border-[#D6AD60]/25 pt-6 sm:mt-8 sm:gap-8 sm:pt-8 lg:grid-cols-12">
                <div className="min-w-0 lg:col-span-7">
                  <span className="font-serif-accent text-xs font-semibold uppercase tracking-[0.2em] text-[#D6AD60] sm:tracking-[0.24em]">
                    Digital Invitation &amp; QR Pass
                  </span>
                  <h2 className="font-display mt-1.5 text-xl font-bold text-[#F4EBD5] sm:text-2xl">
                    Claim Your Tech Gallery Visitor Ticket
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#F4EBD5]/88 sm:mt-2.5 sm:text-base">
                    Visiting from another college? Generate your personalized
                    antique-parchment digital pass valid strictly for{" "}
                    <strong>21 January 2027</strong> or{" "}
                    <strong>22 January 2027</strong>. Every pass includes an
                    unpredictable server-verified QR code and instant PDF download.
                  </p>
                  <div className="tw-reveal-cta mt-4 flex flex-col gap-2.5 sm:mt-5 sm:flex-row sm:flex-wrap sm:gap-3">
                    <Link
                      href="/tickets"
                      className="font-wizarding inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#D6AD60] px-5 py-3 text-sm font-bold text-[#191919] transition-colors hover:bg-[#F2CC65] sm:w-auto"
                    >
                      Register for Visitor Pass
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/tickets#lookup"
                      className="font-wizarding inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#D6AD60]/60 px-5 py-3 text-sm font-medium text-[#F4EBD5] hover:bg-black/20 sm:w-auto"
                    >
                      Retrieve Existing Ticket
                    </Link>
                  </div>
                </div>

                <div className="min-w-0 lg:col-span-5">
                  <div className="rounded-xl border border-[#C5A46D]/55 bg-[#4A101C]/95 p-4 text-[#F3EBDD] shadow-[0_12px_32px_rgba(20,3,8,0.42)] sm:p-5">
                    <div className="flex items-center justify-between gap-2 border-b border-[#C5A46D]/25 pb-3">
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#C5A46D] sm:tracking-[0.18em]">
                          Hosted &amp; Organized by LJCCA &amp; AiRA Lab
                        </p>
                        <p className="font-display text-base font-bold text-[#F3EBDD] sm:text-lg">
                          TECH WIZARD 2027
                        </p>
                      </div>
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#C5A46D]/45 bg-[#380B14] text-[#DFBE82]">
                        <QrCode className="h-5 w-5" />
                      </div>
                    </div>
                    <div className="mt-3.5 grid grid-cols-1 gap-2.5 text-xs min-[360px]:grid-cols-2">
                      <div>
                        <span className="block font-semibold uppercase text-[#C5A46D]">
                          Pass Type
                        </span>
                        <span className="mt-0.5 block font-medium text-[#F3EBDD]">
                          External Visitor Pass
                        </span>
                      </div>
                      <div>
                        <span className="block font-semibold uppercase text-[#C5A46D]">
                          Authorized Dates
                        </span>
                        <span className="mt-0.5 block font-medium text-[#F3EBDD]">
                          21 or 22 Jan 2027
                        </span>
                      </div>
                    </div>
                    <p className="mt-3.5 rounded-md border border-[#C5A46D]/20 bg-[#380B14]/85 px-3 py-2 text-[11px] font-medium text-[#F3EBDD]/88">
                      Encrypted QR verified at entry gate • Instant PDF invitation
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ),

          /* ================================================================
             NOTICE BOARD 6 FULL PRESENTATION: VENUE & DIRECTORY (FOOTER)
             ================================================================ */
          contact: <div>{footerNode}</div>,
        }}
      />
    </main>
  );
}
