import { prisma } from "@/lib/prisma";
import { OFFICIAL_SCHEDULE_SEED } from "@/lib/constants";
import { getPublicSiteSettings } from "@/lib/settings";
import { CinematicLoader } from "@/components/public/CinematicLoader";
import { PublicNavbar } from "@/components/public/PublicNavbar";
import { PublicFooter } from "@/components/public/PublicFooter";
import {
  HomeSections,
  type PublicScheduleItem,
} from "@/components/public/HomeSections";
import { TalkingSortingHat } from "@/components/public/TalkingSortingHat";

export const dynamic = "force-dynamic";

async function loadHomepageData(): Promise<{
  schedule: PublicScheduleItem[];
  settings: Awaited<ReturnType<typeof getPublicSiteSettings>>;
}> {
  try {
    const [settings, events, ticketCounts] = await Promise.all([
      getPublicSiteSettings(),
      prisma.eventSchedule.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.ticket.groupBy({
        by: ["visitDate"],
        where: { status: { not: "CANCELLED" } },
        _count: { id: true },
      }),
    ]);

    const countMap = new Map<string, number>();
    for (const row of ticketCounts) {
      countMap.set(row.visitDate, row._count.id);
    }

    const schedule: PublicScheduleItem[] =
      events.length > 0
        ? events.map((e) => ({
            id: e.id,
            dayNumber: e.dayNumber,
            eventDate: e.eventDate,
            displayDate: e.displayDate,
            title: e.title,
            slug: e.slug,
            category: e.category,
            description: e.description,
            accessCategory: e.accessCategory,
            accessLabel: e.accessLabel,
            isExternalAllowed: e.isExternalAllowed,
            registrationOpen: e.registrationOpen,
            capacity: e.capacity,
            registeredCount: countMap.get(e.eventDate) ?? 0,
            houseTheme: e.houseTheme,
            iconName: e.iconName,
          }))
        : OFFICIAL_SCHEDULE_SEED.map((s) => ({
            id: s.slug,
            ...s,
            registeredCount: 0,
          }));

    return { schedule, settings };
  } catch {
    const settings = await getPublicSiteSettings();
    return {
      schedule: OFFICIAL_SCHEDULE_SEED.map((s) => ({
        id: s.slug,
        ...s,
        registeredCount: 0,
      })),
      settings,
    };
  }
}

export default async function HomePage() {
  const { schedule, settings } = await loadHomepageData();

  const eventJsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: "TECH WIZARD 2027",
    description:
      "Seven days of innovation, creativity, technology, and extraordinary ideas — workshops, hackathons, and Tech Gallery.",
    startDate: "2027-01-18T00:00:00+05:30",
    endDate: "2027-01-24T23:59:59+05:30",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: "LJ College of Computer Application (LJCCA)",
      address: settings.eventLocation,
    },
    organizer: [
      {
        "@type": "Organization",
        name: "LJ College of Computer Application (LJCCA)",
      },
      {
        "@type": "Organization",
        name: "AiRA Lab",
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#0B192C]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(eventJsonLd) }}
      />
      <CinematicLoader />
      <PublicNavbar />
      <HomeSections
        schedule={schedule}
        settings={settings}
        footerNode={<PublicFooter settings={settings} sectionId={undefined} />}
      />
      <TalkingSortingHat />
    </div>
  );
}
