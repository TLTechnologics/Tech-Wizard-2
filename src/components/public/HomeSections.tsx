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
  CastleHorizonBackdrop,
  FloatingCandles,
  FlyingBroomsticks,
  GoldenParticlesCanvas,
} from "@/components/public/MagicalAtmosphere";
import { RevealBlock } from "@/components/public/RevealBlock";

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
}: {
  schedule: PublicScheduleItem[];
  settings: PublicSiteSettings;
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
    <main>
      {/* ================================================================
          SECTION 1: HERO — Midnight Blue & Bronze (#102B4C)
         ================================================================ */}
      <section
        id="home"
        className="relative flex min-h-[92vh] items-center overflow-hidden bg-gradient-to-b from-[#0A192F] via-[#102B4C] to-[#0D223D] pt-20 pb-24 text-[#E8EDF4]"
      >
        {/* 1px IntersectionObserver sentinel for transparent->solid navbar */}
        <div
          id="hero-nav-sentinel"
          className="pointer-events-none absolute top-0 left-0 h-20 w-full"
        />

        <CastleHorizonBackdrop />
        <GoldenParticlesCanvas />
        <FlyingBroomsticks />
        <FloatingCandles variant="hero" />

        <div className="relative z-10 mx-auto max-w-6xl px-4 text-center sm:px-6 lg:px-8">
          <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-[#D6AD60]/40 bg-[#09182C]/75 px-4 py-1.5 text-xs font-medium tracking-[0.16em] text-[#F2CC65] uppercase">
            <span>Hosted &amp; Organized by</span>
            <span className="font-semibold text-[#F4EBD5]">LJCCA</span>
            <span className="text-[#D6AD60]/60">&amp;</span>
            <span className="font-semibold text-[#F4EBD5]">AiRA Lab</span>
          </div>

          <h1
            className="font-display mt-6 font-bold tracking-[0.08em] text-[#F4EBD5]"
            style={{ fontSize: "clamp(2.4rem, 5.6vw, 4.75rem)", lineHeight: 1.08 }}
          >
            TECH WIZARD
          </h1>

          <p className="font-serif-accent mt-3 text-xl italic text-[#F2CC65] sm:text-2xl md:text-3xl">
            &ldquo;{EVENT_INFO.tagline}&rdquo;
          </p>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#E8EDF4]/85 sm:text-lg">
            {EVENT_INFO.description}
          </p>

          <p className="mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#D6AD60]">
            18 January 2027 – 24 January 2027 • 7 Days of Innovation (IST)
          </p>

          <div className="mt-8 flex justify-center">
            <CountdownTimer />
          </div>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/#about"
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#D6AD60] to-[#E4B83F] px-6 py-3 text-sm font-semibold text-[#191919] shadow-lg transition-transform hover:scale-[1.02]"
            >
              Explore the Event
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/#tech-gallery"
              className="inline-flex items-center gap-2 rounded-lg border border-[#D6AD60]/60 bg-[#0A1A30]/75 px-6 py-3 text-sm font-semibold text-[#F4EBD5] transition-colors hover:border-[#F2CC65] hover:bg-[#244E78]/60"
            >
              <Sparkles className="h-4 w-4 text-[#F2CC65]" />
              Enter the Tech Gallery
            </Link>
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION 2: ABOUT TECH WIZARD — Burgundy & Gold (#740F20)
         ================================================================ */}
      <section
        id="about"
        className="relative overflow-hidden border-t border-[#D6AD60]/30 bg-gradient-to-b from-[#5E0C1A] via-[#740F20] to-[#630D1B] py-20 text-[#F4EBD5]"
      >
        <FloatingCandles variant="about" />
        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <RevealBlock>
            <div className="mx-auto max-w-3xl text-center">
              <span className="font-serif-accent text-sm font-semibold uppercase tracking-[0.24em] text-[#D6AD60]">
                The Enchanted Academy of Engineering
              </span>
              <h2
                className="font-display mt-2 font-bold text-[#F4EBD5]"
                style={{ fontSize: "clamp(1.75rem, 3vw, 2.65rem)" }}
              >
                About TECH WIZARD 2027
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#F4EBD5]/88">
                Hosted and organized by{" "}
                <strong>LJ College of Computer Application (LJCCA)</strong> and{" "}
                <strong>AiRA Lab</strong>, TECH WIZARD 2027 brings together
                curious builders, creative problem-solvers, and technology
                mentors across seven carefully structured days in Ahmedabad.
              </p>
              <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-3">
                <span className="rounded-lg border border-[#D6AD60]/45 bg-[#4D0915]/70 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-[#F4EBD5]">
                  LJ College of Computer Application (LJCCA)
                </span>
                <span className="rounded-lg border border-[#D6AD60]/45 bg-[#4D0915]/70 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-[#F4EBD5]">
                  AiRA Lab
                </span>
              </div>
            </div>
          </RevealBlock>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: <Lightbulb className="h-6 w-6 text-[#740F20]" />,
                title: "Innovation & Creativity",
                body: "Turning classroom concepts into practical software, hardware, and interactive prototypes built with craft and discipline.",
              },
              {
                icon: <BookOpen className="h-6 w-6 text-[#740F20]" />,
                title: "Guided Workshops",
                body: "Dedicated LJCCA workshop days led by Bhavesh and Thakkar streams to sharpen real-world engineering skills.",
              },
              {
                icon: <Code2 className="h-6 w-6 text-[#740F20]" />,
                title: "Intensive Hackathons",
                body: "Collaborative build sprints challenging LJCCA teams to architect, code, and pitch working technology.",
              },
              {
                icon: <Users className="h-6 w-6 text-[#740F20]" />,
                title: "Tech Gallery Exhibition",
                body: "Two flagship exhibition days welcoming visiting students from external colleges to experience student creations.",
              },
            ].map((card, i) => (
              <RevealBlock key={card.title} delay={i * 0.05}>
                <div className="h-full rounded-xl border border-[#D6AD60]/45 bg-[#F4EBD5] p-6 text-[#191919] shadow-lg">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#740F20]/20 bg-[#D6AD60]/35">
                    {card.icon}
                  </div>
                  <h3 className="font-display mt-4 text-lg font-bold text-[#740F20]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#2C2420]/85">
                    {card.body}
                  </p>
                </div>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION 3: OFFICIAL 7-DAY SCHEDULE — Emerald & Silver (#123B30)
         ================================================================ */}
      <section
        id="schedule"
        className="border-t border-[#BFC8C4]/25 bg-gradient-to-b from-[#0E2F26] via-[#123B30] to-[#102E26] py-20 text-[#E8EDF4]"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <RevealBlock>
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
              <div>
                <span className="font-serif-accent text-sm font-semibold uppercase tracking-[0.24em] text-[#BFC8C4]">
                  Seven Days • 18–24 January 2027
                </span>
                <h2
                  className="font-display mt-2 font-bold text-[#F4EBD5]"
                  style={{ fontSize: "clamp(1.75rem, 3vw, 2.65rem)" }}
                >
                  Official Event Schedule
                </h2>
              </div>

              <div className="rounded-xl border border-[#E4B83F]/60 bg-[#101817]/90 px-4 py-3 text-sm text-[#F8F0D9] shadow-md">
                <span className="font-semibold text-[#F2CC65]">
                  External Visitor Policy:{" "}
                </span>
                {EVENT_INFO.externalVisitorNotice}
              </div>
            </div>
          </RevealBlock>

          <div className="mt-10 space-y-4">
            {schedule.map((item, idx) => {
              const isGallery = item.isExternalAllowed;
              return (
                <RevealBlock key={item.id} delay={idx * 0.04}>
                  <div
                    className={`relative flex flex-col justify-between gap-4 rounded-xl border p-5 transition-colors sm:flex-row sm:items-center sm:p-6 ${
                      isGallery
                        ? "border-[#E4B83F]/75 bg-gradient-to-r from-[#191919]/95 via-[#1C2A24] to-[#191919]/95 shadow-lg"
                        : "border-[#BFC8C4]/25 bg-[#101817]/70 hover:border-[#BFC8C4]/45"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${
                          isGallery
                            ? "border-[#E4B83F]/70 bg-[#E4B83F]/15 text-[#F2CC65]"
                            : "border-[#BFC8C4]/30 bg-[#1B5E46]/50 text-[#BFC8C4]"
                        }`}
                      >
                        <ScheduleIcon name={item.iconName} />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span
                            className={`text-xs font-bold uppercase tracking-wider ${
                              isGallery ? "text-[#F2CC65]" : "text-[#BFC8C4]"
                            }`}
                          >
                            Day {item.dayNumber} • {item.displayDate}
                          </span>
                          {isGallery && (
                            <span className="rounded-full bg-[#E4B83F] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-[#191919]">
                              Open to External Visitors
                            </span>
                          )}
                        </div>
                        <h3 className="font-display mt-1 text-lg font-bold text-[#F4EBD5] sm:text-xl">
                          {item.title}
                        </h3>
                        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#E8EDF4]/80">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-semibold ${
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
                </RevealBlock>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION 4: WORKSHOPS & HACKATHONS — Midnight Blue & Bronze
         ================================================================ */}
      <section
        id="workshops"
        className="border-t border-[#A87545]/35 bg-gradient-to-b from-[#0D233E] via-[#102B4C] to-[#16365E] py-20 text-[#E8EDF4]"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <RevealBlock>
            <div className="mx-auto max-w-3xl text-center">
              <span className="font-serif-accent text-sm font-semibold uppercase tracking-[0.24em] text-[#D6AD60]">
                Skill Mastery & Competitive Sprints
              </span>
              <h2
                className="font-display mt-2 font-bold text-[#E8EDF4]"
                style={{ fontSize: "clamp(1.75rem, 3vw, 2.65rem)" }}
              >
                Workshops & Hackathons
              </h2>
              <p className="mt-3 text-base text-[#E8EDF4]/80">
                Dedicated technical tracks crafted for LJCCA learners, culminating
                in the Parents Workshop and official Winner Announcements.
              </p>
            </div>
          </RevealBlock>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {workshopAndHackathonItems.map((card, i) => {
              const isHackathon = card.category === "HACKATHON";
              const isCeremony = card.category === "CEREMONY";
              return (
                <RevealBlock key={card.id} delay={i * 0.05}>
                  <div className="flex h-full flex-col justify-between rounded-xl border border-[#A87545]/50 bg-[#0B1D34]/90 p-6 shadow-lg transition-transform hover:-translate-y-0.5">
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

                      <div className="mt-5 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#D6AD60]/40 bg-[#102B4C] text-[#D6AD60]">
                          <ScheduleIcon name={card.iconName} />
                        </div>
                        <h3 className="font-display text-lg font-bold text-[#F4EBD5]">
                          {card.title}
                        </h3>
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-[#E8EDF4]/80">
                        {card.description}
                      </p>
                    </div>

                    <div className="mt-6 border-t border-white/10 pt-4">
                      <span className="text-xs font-medium text-[#D6AD60]">
                        Access: {card.accessLabel}
                      </span>
                    </div>
                  </div>
                </RevealBlock>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION 5: TECH GALLERY — Golden Yellow & Charcoal (#F8F0D9 / #191919)
         ================================================================ */}
      <section
        id="tech-gallery"
        className="border-t border-[#E4B83F] bg-[#F8F0D9] py-20 text-[#191919]"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <RevealBlock>
            <div className="mx-auto max-w-3xl text-center">
              <span className="font-serif-accent text-sm font-bold uppercase tracking-[0.24em] text-[#740F20]">
                21 & 22 January 2027 • Flagship Exhibition
              </span>
              <h2
                className="font-display mt-2 font-bold text-[#191919]"
                style={{ fontSize: "clamp(1.85rem, 3.2vw, 2.85rem)" }}
              >
                The Tech Gallery
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#191919]/80">
                {settings.techGallerySubtitle} Choose your pathway below based on
                whether you are exhibiting a student project or visiting from an
                external college.
              </p>
            </div>
          </RevealBlock>

          <div className="mt-12 grid gap-8 lg:grid-cols-2">
            {/* Pathway 1: Showcase Your Project */}
            <RevealBlock>
              <div className="flex h-full flex-col justify-between rounded-2xl border-2 border-[#123B30] bg-[#123B30] p-8 text-[#F4EBD5] shadow-xl">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#BFC8C4]/40 bg-[#1B5E46] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#F4EBD5]">
                    <Flame className="h-3.5 w-3.5 text-[#F2CC65]" />
                    Pathway 1 • Project Exhibitors
                  </div>
                  <h3 className="font-display mt-4 text-2xl font-bold text-[#F4EBD5]">
                    Showcase Your Project
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#E8EDF4]/85">
                    Built an inspiring software, AI, IoT, or creative technology
                    solution? Register as a participant, submit your project and
                    team details, and earn approval to exhibit live at Tech Gallery.
                  </p>
                  <ul className="mt-5 space-y-2.5 text-sm text-[#BFC8C4]">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#F2CC65]" />
                      Individual & team participation supported
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#F2CC65]" />
                      Unique submission reference ID & status tracking
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#F2CC65]" />
                      Official WhatsApp confirmation upon organizer approval
                    </li>
                  </ul>
                </div>

                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    href="/register-project"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#E4B83F] px-5 py-3 text-sm font-bold text-[#191919] transition-colors hover:bg-[#F2CC65]"
                  >
                    Register Your Project
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/track"
                    className="inline-flex items-center gap-2 rounded-lg border border-[#BFC8C4]/40 px-4 py-3 text-sm font-medium text-[#F4EBD5] hover:bg-white/10"
                  >
                    <Search className="h-4 w-4" />
                    Track Submission
                  </Link>
                </div>
              </div>
            </RevealBlock>

            {/* Pathway 2: Visit Tech Gallery */}
            <RevealBlock delay={0.08}>
              <div className="flex h-full flex-col justify-between rounded-2xl border-2 border-[#740F20] bg-[#191919] p-8 text-[#F4EBD5] shadow-xl">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#E4B83F]/50 bg-[#740F20] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#F4EBD5]">
                    <Ticket className="h-3.5 w-3.5 text-[#F2CC65]" />
                    Pathway 2 • External College Visitors
                  </div>
                  <h3 className="font-display mt-4 text-2xl font-bold text-[#F2CC65]">
                    Visit Tech Gallery
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#E8EDF4]/85">
                    Students from other colleges are welcome exclusively on{" "}
                    <strong className="text-[#F2CC65]">
                      21 & 22 January 2027
                    </strong>{" "}
                    to explore student projects, attend live tech demos, and
                    connect with creators at LJCCA.
                  </p>
                  <ul className="mt-5 space-y-2.5 text-sm text-[#E8EDF4]/85">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#E4B83F]" />
                      Authorized visit dates: 21 Jan & 22 Jan 2027 only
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

                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    href="/tickets"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#740F20] px-5 py-3 text-sm font-bold text-[#F4EBD5] ring-1 ring-[#E4B83F]/60 transition-colors hover:bg-[#9E1B32]"
                  >
                    Get Visitor Tickets
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/tickets#lookup"
                    className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-4 py-3 text-sm font-medium text-[#F4EBD5] hover:bg-white/10"
                  >
                    <QrCode className="h-4 w-4 text-[#E4B83F]" />
                    Find Existing Pass
                  </Link>
                </div>
              </div>
            </RevealBlock>
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION 6: PROJECT REGISTRATION JOURNEY — Emerald & Silver (#123B30)
         ================================================================ */}
      <section className="border-t border-[#BFC8C4]/25 bg-gradient-to-r from-[#101817] via-[#123B30] to-[#101817] py-16 text-[#E8EDF4]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <span className="font-serif-accent text-xs font-semibold uppercase tracking-[0.22em] text-[#BFC8C4]">
                Three-Step Exhibitor Workflow
              </span>
              <h2 className="font-display mt-2 text-2xl font-bold text-[#F4EBD5] sm:text-3xl">
                Project Participation Portal
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#E8EDF4]/80">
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
              className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#BFC8C4] px-5 py-3 text-sm font-bold text-[#101817] transition-colors hover:bg-[#F4EBD5]"
            >
              Start Project Registration
              <ExternalLink className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION 7: VISITOR TICKETS PREVIEW — Burgundy & Gold (#740F20)
         ================================================================ */}
      <section className="border-t border-[#D6AD60]/35 bg-gradient-to-b from-[#740F20] to-[#560B17] py-16 text-[#F4EBD5]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="font-serif-accent text-xs font-semibold uppercase tracking-[0.24em] text-[#D6AD60]">
                Digital Invitation & QR Pass
              </span>
              <h2 className="font-display mt-2 text-2xl font-bold text-[#F4EBD5] sm:text-3xl">
                Claim Your Tech Gallery Visitor Ticket
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#F4EBD5]/88 sm:text-base">
                Visiting from another college? Generate your personalized
                antique-parchment digital pass valid strictly for{" "}
                <strong>21 January 2027</strong> or{" "}
                <strong>22 January 2027</strong>. Every pass includes an
                unpredictable server-verified QR code and instant PDF download.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/tickets"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#D6AD60] px-5 py-3 text-sm font-bold text-[#191919] transition-colors hover:bg-[#F2CC65]"
                >
                  Register for Visitor Pass
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/tickets#lookup"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#D6AD60]/60 px-5 py-3 text-sm font-medium text-[#F4EBD5] hover:bg-black/20"
                >
                  Retrieve Existing Ticket
                </Link>
              </div>
            </div>

            {/* Miniature Ticket Invitation Preview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-xl border-2 border-[#D6AD60] bg-[#F4EBD5] p-6 text-[#191919] shadow-2xl">
                <div className="flex items-center justify-between border-b border-[#740F20]/25 pb-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#740F20]">
                      Hosted &amp; Organized by LJCCA &amp; AiRA Lab
                    </p>
                    <p className="font-display text-lg font-bold text-[#102B4C]">
                      TECH WIZARD 2027
                    </p>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#102B4C]/30 bg-[#102B4C] text-[#D6AD60]">
                    <QrCode className="h-6 w-6" />
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="block font-semibold uppercase text-[#740F20]">
                      Pass Type
                    </span>
                    <span className="mt-0.5 block font-medium">
                      External Visitor Pass
                    </span>
                  </div>
                  <div>
                    <span className="block font-semibold uppercase text-[#740F20]">
                      Authorized Dates
                    </span>
                    <span className="mt-0.5 block font-medium">
                      21 or 22 Jan 2027
                    </span>
                  </div>
                </div>
                <p className="mt-4 rounded-md bg-[#102B4C]/8 px-3 py-2 text-[11px] font-medium text-[#102B4C]">
                  Encrypted QR verified at entry gate • Instant PDF invitation
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
