import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { OFFICIAL_SCHEDULE_SEED, EVENT_INFO } from "@/lib/constants";
import { DEFAULT_SETTINGS, getPublicSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [events, settings, ticketCounts] = await Promise.all([
      prisma.eventSchedule.findMany({
        orderBy: { sortOrder: "asc" },
      }),
      getPublicSiteSettings(),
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

    const schedule =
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
            remainingCapacity: Math.max(
              0,
              e.capacity - (countMap.get(e.eventDate) ?? 0)
            ),
            houseTheme: e.houseTheme,
            iconName: e.iconName,
          }))
        : OFFICIAL_SCHEDULE_SEED.map((s) => ({
            id: s.slug,
            ...s,
            registeredCount: 0,
            remainingCapacity: s.capacity,
          }));

    return NextResponse.json({
      eventInfo: EVENT_INFO,
      settings,
      schedule,
      allowedExternalVisitorDates: schedule.filter(
        (d) => d.isExternalAllowed && d.accessCategory === "LJCCA_AND_EXTERNAL"
      ),
    });
  } catch {
    return NextResponse.json({
      eventInfo: EVENT_INFO,
      settings: DEFAULT_SETTINGS,
      schedule: OFFICIAL_SCHEDULE_SEED.map((s) => ({
        id: s.slug,
        ...s,
        registeredCount: 0,
        remainingCapacity: s.capacity,
      })),
      allowedExternalVisitorDates: OFFICIAL_SCHEDULE_SEED.filter(
        (s) => s.isExternalAllowed
      ),
      degraded: true,
    });
  }
}
