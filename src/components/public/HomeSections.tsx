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
    <main className="h-screen w-screen overflow-hidden">
      <VirtualWizardingViewport
        heroNode={
          <div className="relative flex h-full w-full items-center overflow-hidden bg-gradient-to-b from-[#071222] via-[#0F2747] to-[#0B1D36] pt-16 pb-48 text-[#E8EDF4] sm:pb-52 lg:pb-16">
            <div
              id="hero-nav-sentinel"
              className="pointer-events-none absolute top-0 left-0 h-20 w-full"
            />

            <HeroWizardingCampusScene />
            <GoldenParticlesCanvas />

            <div
              data-hero-ui="true"
              className="relative z-10 mx-auto max-w-6xl px-4 text-center sm:px-6 lg:px-8 will-change-transform"
            >
              <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-[#D6AD60]/40 bg-[#09182C]/75 px-4 py-1.5 text-xs font-medium tracking-[0.16em] text-[#F2CC65] uppercase">
                <span>Hosted &amp; Organized by</span>
                <span className="font-semibold text-[#F4EBD5]">LJCCA</span>
                <span className="text-[#D6AD60]/60">&amp;</span>
                <span className="font-semibold text-[#F4EBD5]">AiRA Lab</span>
              </div>

              <h1
                className="font-harry-hero mt-5 font-bold text-[#F4EBD5]"
                style={{ fontSize: "clamp(2.4rem, 5.4vw, 4.75rem)", lineHeight: 1.08 }}
              >
                TECH WIZARD
              </h1>

              <p className="font-serif-accent mt-2.5 text-xl italic text-[#F2CC65] sm:text-2xl md:text-3xl">
                &ldquo;{EVENT_INFO.tagline}&rdquo;
              </p>

              <p className="mx-auto mt-3.5 max-w-2xl text-sm leading-relaxed text-[#E8EDF4]/85 sm:text-base md:text-lg">
                {EVENT_INFO.description}
              </p>

              <p className="mt-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#D6AD60]">
                18 January 2027 – 24 January 2027 • 7 Days of Innovation (IST)
              </p>

              <div className="mt-6 flex justify-center sm:mt-8">
                <CountdownTimer />
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-4 sm:mt-8">
                <Link
                  href="/#about"
                  className="font-wizarding inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#D6AD60] to-[#E4B83F] px-6 py-3 text-sm font-semibold text-[#191919] shadow-lg transition-transform hover:scale-[1.02]"
                >
                  Explore the Event
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/#tech-gallery"
                  className="font-wizarding inline-flex items-center gap-2 rounded-lg border border-[#D6AD60]/60 bg-[#0A1A30]/75 px-6 py-3 text-sm font-semibold text-[#F4EBD5] transition-colors hover:border-[#F2CC65] hover:bg-[#244E78]/60"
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
                  <span className="font-serif-accent text-sm font-semibold uppercase tracking-[0.24em] text-[#D6AD60]">
                    The Enchanted Academy of Engineering
                  </span>
                  <h2
                    className="font-display mt-2 font-bold text-[#F4EBD5]"
                    style={{ fontSize: "clamp(1.75rem, 3vw, 2.65rem)" }}
                  >
                    About TECH WIZARD 2027
                  </h2>
                </div>

                <div className="tw-reveal-desc mx-auto max-w-3xl text-center">
                  <p className="mt-3 text-base leading-relaxed text-[#F4EBD5]/88">
                    Hosted and organized by{" "}
                    <strong>LJ College of Computer Application (LJCCA)</strong> and{" "}
                    <strong>AiRA Lab</strong>, TECH WIZARD 2027 brings together
                    curious builders, creative problem-solvers, and technology
                    mentors across seven carefully structured days in Ahmedabad.
                  </p>
                  <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-3">
                    <span className="rounded-lg border border-[#D6AD60]/45 bg-[#4D0915]/70 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-[#F4EBD5]">
                      LJ College of Computer Application (LJCCA)
                    </span>
                    <span className="rounded-lg border border-[#D6AD60]/45 bg-[#4D0915]/70 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-[#F4EBD5]">
                      AiRA Lab
                    </span>
                  </div>
                </div>

                <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    {
                      icon: <Lightbulb className="h-6 w-6 text-[#DFBE82]" />,
                      title: "Innovation & Creativity",
                      body: "Turning classroom concepts into practical software, hardware, and interactive prototypes built with craft and discipline.",
                    },
                    {
                      icon: <BookOpen className="h-6 w-6 text-[#DFBE82]" />,
                      title: "Guided Workshops",
                      body: "Dedicated LJCCA workshop days led by Bhavesh and Thakkar streams to sharpen real-world engineering skills.",
                    },
                    {
                      icon: <Code2 className="h-6 w-6 text-[#DFBE82]" />,
                      title: "Intensive Hackathons",
                      body: "Collaborative build sprints challenging LJCCA teams to architect, code, and pitch working technology.",
                    },
                    {
                      icon: <Users className="h-6 w-6 text-[#DFBE82]" />,
                      title: "Tech Gallery Exhibition",
                      body: "Two flagship exhibition days welcoming visiting students from external colleges to experience student creations.",
                    },
                  ].map((card) => (
                    <div
                      key={card.title}
                      className="tw-reveal-card h-full rounded-xl border border-[#C5A46D]/35 bg-[#4A101C]/95 p-5 text-[#F3EBDD] shadow-lg transition-colors duration-200 hover:border-[#C5A46D]/70 hover:bg-[#571422]"
                    >
                      <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#C5A46D]/35 bg-[#380B14]/90">
                        {card.icon}
                      </div>
                      <h3 className="font-display mt-4 text-lg font-bold text-[#F3EBDD]">
                        {card.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#F3EBDD]/82">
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
              <div className="tw-reveal-head flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
                <div>
                  <span className="font-serif-accent text-sm font-semibold uppercase tracking-[0.24em] text-[#BFC8C4]">
                    Seven Days • 18–24 January 2027
                  </span>
                  <h2
                    className="font-display mt-1.5 font-bold text-[#F4EBD5]"
                    style={{ fontSize: "clamp(1.75rem, 3vw, 2.55rem)" }}
                  >
                    Official Event Schedule
                  </h2>
                </div>

                <div className="tw-reveal-desc rounded-xl border border-[#E4B83F]/60 bg-[#101817]/90 px-4 py-3 text-sm text-[#F8F0D9] shadow-md">
                  <span className="font-semibold text-[#F2CC65]">
                    External Visitor Policy:{" "}
                  </span>
                  {EVENT_INFO.externalVisitorNotice}
                </div>
              </div>

              <div className="mt-7 grid gap-3.5 lg:grid-cols-2">
                {schedule.map((item, idx) => {
                  const isGallery = item.isExternalAllowed;
                  const isLastOdd =
                    schedule.length % 2 === 1 && idx === schedule.length - 1;
                  return (
                    <div
                      key={item.id}
                      className={`tw-reveal-card relative flex flex-col justify-between gap-3 rounded-xl border p-4 transition-colors ${
                        isLastOdd ? "lg:col-span-2 lg:flex-row lg:items-center" : ""
                      } ${
                        isGallery
                          ? "border-[#E4B83F]/75 bg-gradient-to-r from-[#191919]/95 via-[#1C2A24] to-[#191919]/95 shadow-lg"
                          : "border-[#BFC8C4]/25 bg-[#101817]/70 hover:border-[#BFC8C4]/45"
                      }`}
                    >
                      <div className="flex items-start gap-3.5">
                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                            isGallery
                              ? "border-[#E4B83F]/70 bg-[#E4B83F]/15 text-[#F2CC65]"
                              : "border-[#BFC8C4]/30 bg-[#1B5E46]/50 text-[#BFC8C4]"
                          }`}
                        >
                          <ScheduleIcon name={item.iconName} />
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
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
                          <h3 className="font-display mt-0.5 text-lg font-bold text-[#F4EBD5]">
                            {item.title}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-[#E8EDF4]/80 sm:text-sm">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2 lg:border-t-0 lg:pt-0">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                            isGallery
                              ? "border-[#E4B83F]/50 bg-[#E4B83F]/10 text-[#F2CC65]"
                              : "border-[#BFC8C4]/25 bg-[#123B30]/70 text-[#BFC8C4]"
                          }`}
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          {item.accessLabel}
                        </span>
                        <span className="text-xs text-[#E8EDF4]/65">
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
                <span className="font-serif-accent text-sm font-semibold uppercase tracking-[0.24em] text-[#D6AD60]">
                  Skill Mastery &amp; Competitive Sprints
                </span>
                <h2
                  className="font-display mt-2 font-bold text-[#E8EDF4]"
                  style={{ fontSize: "clamp(1.75rem, 3vw, 2.55rem)" }}
                >
                  Workshops &amp; Hackathons
                </h2>
              </div>
              <p className="tw-reveal-desc mx-auto mt-2.5 max-w-3xl text-center text-base text-[#E8EDF4]/80">
                Dedicated technical tracks crafted for LJCCA learners, culminating
                in the Parents Workshop and official Winner Announcements.
              </p>

              <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {workshopAndHackathonItems.map((card) => {
                  const isHackathon = card.category === "HACKATHON";
                  const isCeremony = card.category === "CEREMONY";
                  return (
                    <div
                      key={card.id}
                      className="tw-reveal-card flex h-full flex-col justify-between rounded-xl border border-[#A87545]/50 bg-[#0B1D34]/90 p-5 shadow-lg transition-transform hover:-translate-y-0.5"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-md border border-[#A87545]/45 bg-[#244E78]/45 px-2.5 py-1 text-xs font-semibold text-[#F2CC65]">
                            <CalendarDays className="h-3.5 w-3.5" />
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

                        <div className="mt-4 flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#D6AD60]/40 bg-[#102B4C] text-[#D6AD60]">
                            <ScheduleIcon name={card.iconName} />
                          </div>
                          <h3 className="font-display text-lg font-bold text-[#F4EBD5]">
                            {card.title}
                          </h3>
                        </div>

                        <p className="mt-2.5 text-sm leading-relaxed text-[#E8EDF4]/80">
                          {card.description}
                        </p>
                      </div>

                      <div className="mt-5 border-t border-white/10 pt-3">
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
                <span className="font-serif-accent text-sm font-bold uppercase tracking-[0.24em] text-[#740F20]">
                  21 &amp; 22 January 2027 • Flagship Exhibition
                </span>
                <h2
                  className="font-display mt-2 font-bold text-[#191919]"
                  style={{ fontSize: "clamp(1.85rem, 3.2vw, 2.75rem)" }}
                >
                  The Tech Gallery
                </h2>
              </div>
              <p className="tw-reveal-desc mx-auto mt-2.5 max-w-3xl text-center text-base leading-relaxed text-[#191919]/80">
                {settings.techGallerySubtitle} Choose your pathway below based on
                whether you are exhibiting a student project or visiting from an
                external college.
              </p>

              <div className="mt-8 grid gap-6 lg:grid-cols-2">
                {/* Pathway 1: Showcase Your Project */}
                <div className="tw-reveal-card flex h-full flex-col justify-between rounded-2xl border-2 border-[#123B30] bg-[#123B30] p-7 text-[#F4EBD5] shadow-xl">
                  <div>
                    <div className="inline-flex items-center gap-2 rounded-full border border-[#BFC8C4]/40 bg-[#1B5E46] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#F4EBD5]">
                      <Flame className="h-3.5 w-3.5 text-[#F2CC65]" />
                      Pathway 1 • Project Exhibitors
                    </div>
                    <h3 className="font-display mt-4 text-2xl font-bold text-[#F4EBD5]">
                      Showcase Your Project
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#E8EDF4]/85">
                      Built an inspiring software, AI, IoT, or creative technology
                      solution? Register as a participant, submit your project and
                      team details, and earn approval to exhibit live at Tech Gallery.
                    </p>
                    <ul className="mt-4 space-y-2 text-sm text-[#BFC8C4]">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#F2CC65]" />
                        Individual &amp; team participation supported
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#F2CC65]" />
                        Unique submission reference ID &amp; status tracking
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#F2CC65]" />
                        Official WhatsApp confirmation upon organizer approval
                      </li>
                    </ul>
                  </div>

                  <div className="tw-reveal-cta mt-7 flex flex-wrap gap-3">
                    <Link
                      href="/register-project"
                      className="font-wizarding inline-flex items-center gap-2 rounded-lg bg-[#E4B83F] px-5 py-3 text-sm font-bold text-[#191919] transition-colors hover:bg-[#F2CC65]"
                    >
                      Register Your Project
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/track"
                      className="font-wizarding inline-flex items-center gap-2 rounded-lg border border-[#BFC8C4]/40 px-4 py-3 text-sm font-medium text-[#F4EBD5] hover:bg-white/10"
                    >
                      <Search className="h-4 w-4" />
                      Track Submission
                    </Link>
                  </div>
                </div>

                {/* Pathway 2: Visit Tech Gallery */}
                <div className="tw-reveal-card flex h-full flex-col justify-between rounded-2xl border-2 border-[#740F20] bg-[#191919] p-7 text-[#F4EBD5] shadow-xl">
                  <div>
                    <div className="inline-flex items-center gap-2 rounded-full border border-[#E4B83F]/50 bg-[#740F20] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#F4EBD5]">
                      <Ticket className="h-3.5 w-3.5 text-[#F2CC65]" />
                      Pathway 2 • External College Visitors
                    </div>
                    <h3 className="font-display mt-4 text-2xl font-bold text-[#F2CC65]">
                      Visit Tech Gallery
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#E8EDF4]/85">
                      Students from other colleges are welcome exclusively on{" "}
                      <strong className="text-[#F2CC65]">
                        21 &amp; 22 January 2027
                      </strong>{" "}
                      to explore student projects, attend live tech demos, and
                      connect with creators at LJCCA.
                    </p>
                    <ul className="mt-4 space-y-2 text-sm text-[#E8EDF4]/85">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#E4B83F]" />
                        Authorized visit dates: 21 Jan &amp; 22 Jan 2027 only
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#E4B83F]" />
                        Instant digital invitation pass with encrypted QR code
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#E4B83F]" />
                        Downloadable PDF invitation for campus entry check-in
                      </li>
                    </ul>
                  </div>

                  <div className="tw-reveal-cta mt-7 flex flex-wrap gap-3">
                    <Link
                      href="/tickets"
                      className="font-wizarding inline-flex items-center gap-2 rounded-lg bg-[#740F20] px-5 py-3 text-sm font-bold text-[#F4EBD5] ring-1 ring-[#E4B83F]/60 transition-colors hover:bg-[#9E1B32]"
                    >
                      Get Visitor Tickets
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/tickets#lookup"
                      className="font-wizarding inline-flex items-center gap-2 rounded-lg border border-white/20 px-4 py-3 text-sm font-medium text-[#F4EBD5] hover:bg-white/10"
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
              <div className="tw-reveal-card flex flex-col items-start justify-between gap-6 rounded-xl border border-[#BFC8C4]/25 bg-[#101817]/70 p-6 lg:flex-row lg:items-center">
                <div className="max-w-xl">
                  <span className="font-serif-accent text-xs font-semibold uppercase tracking-[0.22em] text-[#BFC8C4]">
                    Three-Step Exhibitor Workflow
                  </span>
                  <h2 className="font-display mt-1.5 text-2xl font-bold text-[#F4EBD5]">
                    Project Participation Portal
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#E8EDF4]/80">
                    Complete your participant registration, submit your project
                    abstract and team roster, and track organizer approval status in
                    real time.
                  </p>
                </div>

                <div className="grid w-full gap-3 sm:grid-cols-3 lg:w-auto">
                  {[
                    { step: "Step 1", label: "Participant Profile" },
                    { step: "Step 2", label: "Project & Team Details" },
                    { step: "Step 3", label: "Approval & WhatsApp" },
                  ].map((s) => (
                    <div
                      key={s.step}
                      className="rounded-xl border border-[#BFC8C4]/25 bg-[#101817]/75 px-4 py-3"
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
                  className="font-wizarding tw-reveal-cta inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#BFC8C4] px-5 py-3 text-sm font-bold text-[#101817] transition-colors hover:bg-[#F4EBD5]"
                >
                  Start Project Registration
                  <ExternalLink className="h-4 w-4" />
                </Link>
              </div>

              <div className="tw-reveal-card mt-8 grid items-center gap-8 border-t border-[#D6AD60]/25 pt-8 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <span className="font-serif-accent text-xs font-semibold uppercase tracking-[0.24em] text-[#D6AD60]">
                    Digital Invitation &amp; QR Pass
                  </span>
                  <h2 className="font-display mt-1.5 text-2xl font-bold text-[#F4EBD5]">
                    Claim Your Tech Gallery Visitor Ticket
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#F4EBD5]/88 sm:text-base">
                    Visiting from another college? Generate your personalized
                    antique-parchment digital pass valid strictly for{" "}
                    <strong>21 January 2027</strong> or{" "}
                    <strong>22 January 2027</strong>. Every pass includes an
                    unpredictable server-verified QR code and instant PDF download.
                  </p>
                  <div className="tw-reveal-cta mt-5 flex flex-wrap gap-3">
                    <Link
                      href="/tickets"
                      className="font-wizarding inline-flex items-center gap-2 rounded-lg bg-[#D6AD60] px-5 py-3 text-sm font-bold text-[#191919] transition-colors hover:bg-[#F2CC65]"
                    >
                      Register for Visitor Pass
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/tickets#lookup"
                      className="font-wizarding inline-flex items-center gap-2 rounded-lg border border-[#D6AD60]/60 px-5 py-3 text-sm font-medium text-[#F4EBD5] hover:bg-black/20"
                    >
                      Retrieve Existing Ticket
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div className="rounded-xl border border-[#C5A46D]/55 bg-[#4A101C]/95 p-5 text-[#F3EBDD] shadow-[0_12px_32px_rgba(20,3,8,0.42)]">
                    <div className="flex items-center justify-between border-b border-[#C5A46D]/25 pb-3">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#C5A46D]">
                          Hosted &amp; Organized by LJCCA &amp; AiRA Lab
                        </p>
                        <p className="font-display text-lg font-bold text-[#F3EBDD]">
                          TECH WIZARD 2027
                        </p>
                      </div>
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#C5A46D]/45 bg-[#380B14] text-[#DFBE82]">
                        <QrCode className="h-5 w-5" />
                      </div>
                    </div>
                    <div className="mt-3.5 grid grid-cols-2 gap-3 text-xs">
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
