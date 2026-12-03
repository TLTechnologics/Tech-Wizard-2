import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { EVENT_INFO } from "@/lib/constants";
import type { PublicSiteSettings } from "@/lib/settings";
import { CountdownTimer } from "@/components/public/CountdownTimer";
import { GoldenParticlesCanvas } from "@/components/public/MagicalAtmosphere";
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

export function HomeSections({
  schedule,
  settings,
  footerNode,
}: {
  schedule: PublicScheduleItem[];
  settings: PublicSiteSettings;
  footerNode?: ReactNode;
}) {
  return (
    <main className="tw-svh-screen w-screen overflow-hidden">
      <VirtualWizardingViewport
        schedule={schedule}
        settings={settings}
        footerNode={footerNode}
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
              <div className="tw-hero-reveal mb-2.5 flex justify-center sm:mb-3.5">
                <TechWizardLogo size="hero" eager />
              </div>

              <div className="tw-hero-reveal inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-[#D6AD60]/55 bg-[#061121]/82 px-3.5 py-1.5 text-[11px] font-medium tracking-[0.14em] text-[#D6AD60] uppercase shadow-[0_6px_20px_rgba(3,8,18,0.55)] sm:gap-2 sm:px-4.5 sm:text-xs sm:tracking-[0.18em]">
                <span>Hosted &amp; Organized by</span>
                <span className="font-semibold text-[#F4EBD5]">LJCCA</span>
                <span className="text-[#D6AD60]/70">&amp;</span>
                <span className="font-semibold text-[#F4EBD5]">AiRA Lab</span>
              </div>

              <h1
                className="font-harry-hero tw-hero-reveal tw-hero-badge-spacer mt-3 bg-gradient-to-b from-[#FFF7DF] via-[#F2CC65] to-[#C8963E] bg-clip-text font-bold text-transparent sm:mt-4"
                style={{ fontSize: "clamp(2.3rem, 10vw, 5.1rem)", lineHeight: 1.05 }}
              >
                TECH WIZARD<span className="md:hidden"> 2027</span>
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
      />
    </main>
  );
}
