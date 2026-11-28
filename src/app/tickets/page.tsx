import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { OFFICIAL_SCHEDULE_SEED } from "@/lib/constants";
import { getPublicSiteSettings } from "@/lib/settings";
import { PublicNavbar } from "@/components/public/PublicNavbar";
import { PublicFooter } from "@/components/public/PublicFooter";
import {
  VisitorTicketPortal,
  type AllowedVisitorDateOption,
} from "@/components/public/VisitorTicketPortal";
import { TalkingSortingHat } from "@/components/public/TalkingSortingHat";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Visitor Tickets (21 & 22 Jan 2027)",
  description:
    "Obtain your official Tech Gallery visitor pass for 21 or 22 January 2027 at TECH WIZARD 2027, hosted & organized by LJCCA and AiRA Lab.",
};

async function loadAllowedVisitorDates(): Promise<AllowedVisitorDateOption[]> {
  try {
    const [events, counts] = await Promise.all([
      prisma.eventSchedule.findMany({
        where: {
          isExternalAllowed: true,
          accessCategory: "LJCCA_AND_EXTERNAL",
        },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.ticket.groupBy({
        by: ["visitDate"],
        where: { status: { not: "CANCELLED" } },
        _count: { id: true },
      }),
    ]);

    const countMap = new Map<string, number>();
    for (const c of counts) {
      countMap.set(c.visitDate, c._count.id);
    }

    if (events.length > 0) {
      return events.map((e) => ({
        eventDate: e.eventDate,
        displayDate: e.displayDate,
        title: e.title,
        capacity: e.capacity,
        registeredCount: countMap.get(e.eventDate) ?? 0,
        registrationOpen: e.registrationOpen,
      }));
    }
  } catch {
    // Fallback below
  }

  return OFFICIAL_SCHEDULE_SEED.filter((s) => s.isExternalAllowed).map((s) => ({
    eventDate: s.eventDate,
    displayDate: s.displayDate,
    title: s.title,
    capacity: s.capacity,
    registeredCount: 0,
    registrationOpen: s.registrationOpen,
  }));
}

export default async function VisitorTicketsPage() {
  const [settings, allowedDates] = await Promise.all([
    getPublicSiteSettings(),
    loadAllowedVisitorDates(),
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#5E0C1A] via-[#740F20] to-[#102B4C] text-[#F4EBD5]">
      <PublicNavbar forceSolid />
      <main className="mx-auto max-w-4xl px-4 pt-24 pb-16 sm:px-6 sm:pt-28 sm:pb-20 lg:px-8">
        <div className="mb-7 text-center sm:mb-8">
          <span className="font-serif-accent text-xs font-semibold uppercase tracking-[0.2em] text-[#D6AD60] sm:tracking-[0.24em]">
            External College Visitor Passes
          </span>
          <h1
            className="font-display mt-2 font-bold text-[#F4EBD5]"
            style={{ fontSize: "clamp(1.7rem, 4.5vw, 2.5rem)" }}
          >
            Tech Gallery Visitor Tickets
          </h1>
          <p className="mx-auto mt-2.5 max-w-2xl text-sm leading-relaxed text-[#F4EBD5]/85 sm:mt-3">
            Obtain your official digital invitation with a secure QR code for
            Tech Gallery at LJ College of Computer Application (LJCCA).
          </p>
        </div>

        <VisitorTicketPortal
          allowedDates={allowedDates}
          visitorRegistrationOpen={settings.visitorRegistrationOpen}
        />
      </main>
      <PublicFooter settings={settings} />
      <TalkingSortingHat />
    </div>
  );
}
