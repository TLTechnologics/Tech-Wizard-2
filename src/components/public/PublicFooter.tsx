import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import type { PublicSiteSettings } from "@/lib/settings";
import { TechWizardLogo } from "@/components/public/TechWizardLogo";

export function PublicFooter({
  settings,
  sectionId = "contact",
  compactBoard = false,
}: {
  settings: PublicSiteSettings;
  sectionId?: string;
  compactBoard?: boolean;
}) {
  return (
    <footer
      id={sectionId}
      className={
        compactBoard
          ? "text-[#E8EDF4]"
          : "border-t border-[#D6AD60]/25 bg-[#121417] text-[#E8EDF4]"
      }
    >
      <div
        className={
          compactBoard
            ? "mx-auto px-1 py-1"
            : sectionId === undefined
              ? "mx-auto px-0 py-1 sm:px-2 sm:py-3"
              : "mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8"
        }
      >
        <div
          className={
            compactBoard
              ? "grid gap-5 sm:grid-cols-2"
              : "grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-8 lg:grid-cols-4 lg:gap-10"
          }
        >
          {/* Section 1: TECH WIZARD 2027 */}
          <div className="min-w-0 rounded-xl border border-[#D6AD60]/25 bg-[#161920]/85 p-4 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 lg:col-span-1">
            <div className="flex items-center gap-3">
              <TechWizardLogo size={compactBoard ? "md" : "lg"} />
              <div className="min-w-0">
                <h3 className="font-display text-base font-bold tracking-[0.04em] text-[#F4EBD5] sm:text-lg">
                  TECH WIZARD 2027
                </h3>
                <p className="font-serif-accent text-sm italic text-[#D6AD60]">
                  Where Imagination Meets Innovation
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#E8EDF4]/75">
              <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#D6AD60]">
                Hosted &amp; Organized by:
              </span>
              <strong className="mt-1 block text-base text-[#F4EBD5]">
                LJCCA | AiRA Lab
              </strong>
              <span className="mt-1 block text-xs leading-relaxed text-[#E8EDF4]/70 sm:text-[13px]">
                LJ College of Computer Application (LJCCA) and AiRA Lab. Seven
                days of workshops, hackathons, and student innovation.
              </span>
            </p>
          </div>

          {/* Section 2: Quick Links */}
          <div className="min-w-0 rounded-xl border border-[#D6AD60]/25 bg-[#161920]/85 p-4 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0">
            <h4 className="font-display text-sm font-semibold uppercase tracking-[0.08em] text-[#D6AD60]">
              Quick Links
            </h4>
            <ul className="mt-3 space-y-1.5 text-sm text-[#E8EDF4]/85 sm:mt-4 sm:space-y-2">
              <li>
                <Link
                  href="/#about"
                  className="inline-flex min-h-[36px] items-center hover:text-[#F2CC65]"
                >
                  About Tech Wizard
                </Link>
              </li>
              <li>
                <Link
                  href="/#schedule"
                  className="inline-flex min-h-[36px] items-center hover:text-[#F2CC65]"
                >
                  7-Day Official Schedule
                </Link>
              </li>
              <li>
                <Link
                  href="/#workshops"
                  className="inline-flex min-h-[36px] items-center hover:text-[#F2CC65]"
                >
                  Workshops &amp; Hackathons
                </Link>
              </li>
              <li>
                <Link
                  href="/register-project"
                  className="inline-flex min-h-[36px] items-center hover:text-[#F2CC65]"
                >
                  Register Your Project
                </Link>
              </li>
              <li>
                <Link
                  href="/track"
                  className="inline-flex min-h-[36px] items-center hover:text-[#F2CC65]"
                >
                  Track Project Submission
                </Link>
              </li>
              <li>
                <Link
                  href="/tickets"
                  className="inline-flex min-h-[36px] items-center hover:text-[#F2CC65]"
                >
                  Get Visitor Tickets (21 &amp; 22 Jan)
                </Link>
              </li>
            </ul>
          </div>

          {/* Section 3: Contact & Venue */}
          <div className="min-w-0 rounded-xl border border-[#D6AD60]/25 bg-[#161920]/85 p-4 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0">
            <h4 className="font-display text-sm font-semibold uppercase tracking-[0.08em] text-[#D6AD60]">
              Contact &amp; Venue
            </h4>
            <ul className="mt-3.5 space-y-3 text-sm text-[#E8EDF4]/85 sm:mt-4">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D6AD60]" />
                <span className="min-w-0 break-words leading-snug">
                  {settings.eventLocation}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#D6AD60]" />
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="min-w-0 break-all py-1 hover:text-[#F2CC65]"
                >
                  {settings.contactEmail}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#D6AD60]" />
                <a
                  href={`tel:${settings.contactPhone.replace(/\s+/g, "")}`}
                  className="py-1 hover:text-[#F2CC65]"
                >
                  {settings.contactPhone}
                </a>
              </li>
            </ul>
          </div>

          {/* Section 4: Connect & Portals */}
          <div className="min-w-0 rounded-xl border border-[#D6AD60]/25 bg-[#161920]/85 p-4 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0">
            <h4 className="font-display text-sm font-semibold uppercase tracking-[0.08em] text-[#D6AD60]">
              Connect &amp; Portals
            </h4>
            <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:mt-4 sm:flex sm:flex-wrap">
              {settings.instagramUrl && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#D6AD60]/30 bg-[#191919] px-3.5 py-2 text-xs font-medium text-[#E8EDF4]/90 transition-colors hover:border-[#D6AD60] hover:text-[#F2CC65] sm:min-h-[40px] sm:py-1.5"
                >
                  Instagram
                </a>
              )}
              {settings.linkedinUrl && (
                <a
                  href={settings.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#D6AD60]/30 bg-[#191919] px-3.5 py-2 text-xs font-medium text-[#E8EDF4]/90 transition-colors hover:border-[#D6AD60] hover:text-[#F2CC65] sm:min-h-[40px] sm:py-1.5"
                >
                  LinkedIn
                </a>
              )}
              {settings.githubUrl && (
                <a
                  href={settings.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#D6AD60]/30 bg-[#191919] px-3.5 py-2 text-xs font-medium text-[#E8EDF4]/90 transition-colors hover:border-[#D6AD60] hover:text-[#F2CC65] sm:min-h-[40px] sm:py-1.5"
                >
                  GitHub
                </a>
              )}
              {settings.websiteUrl && (
                <a
                  href={settings.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#D6AD60]/30 bg-[#191919] px-3.5 py-2 text-xs font-medium text-[#E8EDF4]/90 transition-colors hover:border-[#D6AD60] hover:text-[#F2CC65] sm:min-h-[40px] sm:py-1.5"
                >
                  LJCCA
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-5 text-center text-xs text-[#E8EDF4]/60 sm:mt-12 sm:flex-row sm:pt-6 sm:text-left">
          <p>
            © 2027 TECH WIZARD • Hosted &amp; Organized by LJCCA and AiRA Lab.
          </p>
          <p className="text-[11px] text-[#E8EDF4]/50">
            Website Designed &amp; Developed by{" "}
            <span className="font-medium text-[#E8EDF4]/65">
              TL TECHNOLOGICS
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
