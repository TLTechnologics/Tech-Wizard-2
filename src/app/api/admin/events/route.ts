import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { verifyPassword } from "@/lib/crypto";

export const dynamic = "force-dynamic";

export async function GET() {
  const { admin, errorResponse } = await requireAdminApi("dashboard.view");
  if (errorResponse) return errorResponse;

  const [events, settings, ticketCounts] = await Promise.all([
    prisma.eventSchedule.findMany({
      orderBy: { sortOrder: "asc" },
      include: { accessRules: true },
    }),
    prisma.systemSetting.findMany({ orderBy: { key: "asc" } }),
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

  return NextResponse.json({
    events: events.map((e) => ({
      ...e,
      issuedTickets: countMap.get(e.eventDate) ?? 0,
    })),
    settings,
    canEditEvents: admin.permissions.has("events.edit"),
    canOverrideAccessRules: admin.permissions.has("events.override_access_rules"),
  });
}

const updateEventSchema = z.object({
  eventId: z.string().min(4),
  title: z.string().trim().min(3).max(160).optional(),
  description: z.string().trim().min(10).max(2000).optional(),
  capacity: z.number().int().min(10).max(10000).optional(),
  registrationOpen: z.boolean().optional(),
  // Critical access override fields (SUPER_ADMIN only + explicit authorization)
  overrideAccessRule: z.boolean().optional(),
  isExternalAllowed: z.boolean().optional(),
  confirmationPhrase: z.string().optional(),
  currentPassword: z.string().optional(),
  reason: z.string().trim().min(10).max(500).optional(),
});

export async function PATCH(request: Request) {
  const { admin, errorResponse } = await requireAdminApi("events.edit");
  if (errorResponse) return errorResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = updateEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid event update fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const existing = await prisma.eventSchedule.findUnique({
    where: { id: data.eventId },
    include: { accessRules: true },
  });

  if (!existing) {
    return NextResponse.json({ error: "Event day not found." }, { status: 404 });
  }

  if (data.overrideAccessRule && data.isExternalAllowed !== undefined) {
    if (!admin.permissions.has("events.override_access_rules")) {
      return NextResponse.json(
        {
          error:
            "Only a Super Admin can modify protected external visitor access rules.",
        },
        { status: 403 }
      );
    }

    if (data.confirmationPhrase !== "AUTHORIZE ACCESS RULE OVERRIDE") {
      return NextResponse.json(
        {
          error:
            'Explicit authorization phrase "AUTHORIZE ACCESS RULE OVERRIDE" is required.',
        },
        { status: 400 }
      );
    }

    if (!data.currentPassword || !data.reason) {
      return NextResponse.json(
        {
          error:
            "Re-enter your Super Admin password and provide an audit reason to modify access rules.",
        },
        { status: 400 }
      );
    }

    const adminRecord = await prisma.adminUser.findUnique({
      where: { id: admin.id },
    });
    if (
      !adminRecord ||
      !verifyPassword(data.currentPassword, adminRecord.passwordHash)
    ) {
      return NextResponse.json(
        { error: "Password verification failed. Access rule change rejected." },
        { status: 403 }
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      const ev = await tx.eventSchedule.update({
        where: { id: existing.id },
        data: {
          title: data.title ?? existing.title,
          description: data.description ?? existing.description,
          capacity: data.capacity ?? existing.capacity,
          registrationOpen: data.registrationOpen ?? existing.registrationOpen,
          isExternalAllowed: data.isExternalAllowed,
          accessCategory: data.isExternalAllowed
            ? "LJCCA_AND_EXTERNAL"
            : "LJCCA_ONLY",
          accessLabel: data.isExternalAllowed
            ? "LJCCA + External College Students"
            : "LJCCA Students Only",
        },
      });

      await tx.eventAccessRule.upsert({
        where: { ruleKey: `external_access_${existing.eventDate}` },
        update: {
          allowExternalVisitors: data.isExternalAllowed!,
          lastAuthorizedReason: data.reason,
          updatedById: admin.id,
        },
        create: {
          ruleKey: `external_access_${existing.eventDate}`,
          eventScheduleId: existing.id,
          allowExternalVisitors: data.isExternalAllowed!,
          isLockedCriticalRule: true,
          lockReason: "Modified via authorized Super Admin override.",
          lastAuthorizedReason: data.reason,
          updatedById: admin.id,
        },
      });

      await tx.adminNotification.create({
        data: {
          type: "SYSTEM",
          title: `Access Rule Modified: ${existing.displayDate}`,
          message: `${admin.name} changed external visitor access on ${existing.displayDate} to ${data.isExternalAllowed ? "ALLOWED" : "RESTRICTED"}. Reason: ${data.reason}`,
          linkUrl: "/admin/events",
        },
      });

      return ev;
    });

    return NextResponse.json({ event: updated, accessRuleModified: true });
  }

  const updated = await prisma.eventSchedule.update({
    where: { id: existing.id },
    data: {
      title: data.title ?? existing.title,
      description: data.description ?? existing.description,
      capacity: data.capacity ?? existing.capacity,
      registrationOpen: data.registrationOpen ?? existing.registrationOpen,
    },
  });

  return NextResponse.json({ event: updated });
}
