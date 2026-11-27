import Link from "next/link";
import { Mail, MapPin, Phone, Sparkles } from "lucide-react";
import type { PublicSiteSettings } from "@/lib/settings";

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
            : "mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
        }
      >
        <div
          className={
            compactBoard
              ? "grid gap-5 sm:grid-cols-2"
              : "grid gap-10 md:grid-cols-2 lg:grid-cols-4"
          }
        >
          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D6AD60]/50 bg-[#191919] text-[#D6AD60]">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-display text-base font-bold tracking-[0.04em] text-[#F4EBD5]">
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
              <span className="mt-1 block text-xs text-[#E8EDF4]/70">
                LJ College of Computer Application (LJCCA) and AiRA Lab. Seven
                days of workshops, hackathons, and student innovation.
              </span>
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display text-sm font-semibold uppercase tracking-[0.08em] text-[#D6AD60]">
              Quick Links
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#E8EDF4]/80">
              <li>
                <Link href="/#about" className="hover:text-[#F2CC65]">
                  About Tech Wizard
                </Link>
              </li>
              <li>
                <Link href="/#schedule" className="hover:text-[#F2CC65]">
                  7-Day Official Schedule
                </Link>
              </li>
              <li>
                <Link href="/#workshops" className="hover:text-[#F2CC65]">
                  Workshops & Hackathons
                </Link>
              </li>
              <li>
                <Link href="/register-project" className="hover:text-[#F2CC65]">
                  Register Your Project
                </Link>
              </li>
              <li>
                <Link href="/track" className="hover:text-[#F2CC65]">
                  Track Project Submission
                </Link>
              </li>
              <li>
                <Link href="/tickets" className="hover:text-[#F2CC65]">
                  Get Visitor Tickets (21 & 22 Jan)
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details (Admin Configurable) */}
          <div>
            <h4 className="font-display text-sm font-semibold uppercase tracking-[0.08em] text-[#D6AD60]">
              Contact & Venue
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-[#E8EDF4]/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D6AD60]" />
                <span>{settings.eventLocation}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#D6AD60]" />
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="hover:text-[#F2CC65]"
                >
                  {settings.contactEmail}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#D6AD60]" />
                <a
                  href={`tel:${settings.contactPhone.replace(/\s+/g, "")}`}
                  className="hover:text-[#F2CC65]"
                >
                  {settings.contactPhone}
                </a>
              </li>
            </ul>
          </div>

          {/* Social & Portals */}
          <div>
            <h4 className="font-display text-sm font-semibold uppercase tracking-[0.08em] text-[#D6AD60]">
              Connect & Portals
            </h4>
            <div className="mt-4 flex flex-wrap gap-2">
              {settings.instagramUrl && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-white/15 bg-[#191919] px-3 py-1.5 text-xs text-[#E8EDF4]/85 transition-colors hover:border-[#D6AD60] hover:text-[#F2CC65]"
                >
                  Instagram
                </a>
              )}
              {settings.linkedinUrl && (
                <a
                  href={settings.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-white/15 bg-[#191919] px-3 py-1.5 text-xs text-[#E8EDF4]/85 transition-colors hover:border-[#D6AD60] hover:text-[#F2CC65]"
                >
                  LinkedIn
                </a>
              )}
              {settings.githubUrl && (
                <a
                  href={settings.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-white/15 bg-[#191919] px-3 py-1.5 text-xs text-[#E8EDF4]/85 transition-colors hover:border-[#D6AD60] hover:text-[#F2CC65]"
                >
                  GitHub
                </a>
              )}
              {settings.websiteUrl && (
                <a
                  href={settings.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-white/15 bg-[#191919] px-3 py-1.5 text-xs text-[#E8EDF4]/85 transition-colors hover:border-[#D6AD60] hover:text-[#F2CC65]"
                >
                  LJCCA
                </a>
              )}
            </div>
            <div className="mt-6 border-t border-white/10 pt-4">
              <Link
                href="/admin/login"
                className="text-xs text-[#E8EDF4]/50 transition-colors hover:text-[#D6AD60]"
              >
                Organizer & Staff Dashboard →
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-6 text-xs text-[#E8EDF4]/60 sm:flex-row">
          <p>
            © 2027 TECH WIZARD • Hosted &amp; Organized by LJCCA and AiRA Lab.
          </p>
          <p className="text-[11px] text-[#E8EDF4]/45">
            Website Designed &amp; Developed by{" "}
            <span className="font-medium text-[#E8EDF4]/60">
              TL TECHNOLOGICS
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
