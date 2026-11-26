import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { isWhatsAppConfigured } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export async function GET() {
  const { admin, errorResponse } = await requireAdminApi("dashboard.view");
  if (errorResponse) return errorResponse;

  const canViewProjects = admin.permissions.has("projects.view");
  const canViewVisitors = admin.permissions.has("visitors.view");
  const canViewWhatsApp = admin.permissions.has("whatsapp.view");

  const [
    projectGrouped,
    ticketGrouped,
    checkedInVisitors,
    waGrouped,
    unreadNotifications,
    recentCheckIns,
    recentProjects,
  ] = await Promise.all([
    prisma.project.groupBy({
      by: ["status"],
      _count: { id: true },
    }),
    prisma.ticket.groupBy({
      by: ["visitDate"],
      where: { status: { not: "CANCELLED" } },
      _count: { id: true },
    }),
    prisma.ticketCheckIn.count(),
    prisma.whatsAppMessageLog.groupBy({
      by: ["status"],
      _count: { id: true },
    }),
    prisma.adminNotification.count({ where: { isRead: false } }),
    prisma.ticketCheckIn.findMany({
      take: 6,
      orderBy: { checkedInAt: "desc" },
      include: {
        ticket: {
          include: {
            visitorRegistration: {
              select: { fullName: true, collegeName: true },
            },
          },
        },
        checkedInBy: { select: { name: true } },
      },
    }),
    canViewProjects
      ? prisma.project.findMany({
          take: 6,
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            referenceId: true,
            projectName: true,
            projectCategory: true,
            status: true,
            createdAt: true,
            participant: {
              select: { fullName: true, collegeName: true },
            },
          },
        })
      : Promise.resolve([]),
  ]);

  let pendingProjects = 0;
  let underReviewProjects = 0;
  let approvedProjects = 0;
  let rejectedProjects = 0;
  let changesRequestedProjects = 0;

  for (const row of projectGrouped) {
    if (row.status === "PENDING") pendingProjects += row._count.id;
    else if (row.status === "UNDER_REVIEW") underReviewProjects += row._count.id;
    else if (row.status === "APPROVED") approvedProjects += row._count.id;
    else if (row.status === "REJECTED") rejectedProjects += row._count.id;
    else if (row.status === "CHANGES_REQUESTED")
      changesRequestedProjects += row._count.id;
  }

  const totalProjects =
    pendingProjects +
    underReviewProjects +
    approvedProjects +
    rejectedProjects +
    changesRequestedProjects;

  let jan21Visitors = 0;
  let jan22Visitors = 0;
  let totalVisitors = 0;

  for (const row of ticketGrouped) {
    totalVisitors += row._count.id;
    if (row.visitDate === "2027-01-21") jan21Visitors += row._count.id;
    else if (row.visitDate === "2027-01-22") jan22Visitors += row._count.id;
  }

  const whatsappStats = {
    sent: 0,
    delivered: 0,
    failed: 0,
    pending: 0,
    notConfigured: 0,
    configured: isWhatsAppConfigured(),
  };

  for (const row of waGrouped) {
    if (row.status === "SENT") whatsappStats.sent += row._count.id;
    else if (row.status === "DELIVERED") whatsappStats.delivered += row._count.id;
    else if (row.status === "FAILED" || row.status === "RETRY_SCHEDULED")
      whatsappStats.failed += row._count.id;
    else if (row.status === "PENDING") whatsappStats.pending += row._count.id;
    else if (row.status === "NOT_CONFIGURED")
      whatsappStats.notConfigured += row._count.id;
  }

  return NextResponse.json({
    role: admin.role,
    kpis: {
      totalRegistrations: totalProjects + totalVisitors,
      projectSubmissions: totalProjects,
      pendingApprovals:
        pendingProjects + underReviewProjects + changesRequestedProjects,
      pendingOnly: pendingProjects,
      underReviewProjects,
      approvedProjects,
      rejectedProjects,
      changesRequestedProjects,
      visitorTickets: totalVisitors,
      jan21Visitors,
      jan22Visitors,
      checkedInVisitors,
    },
    whatsappStats: canViewWhatsApp ? whatsappStats : null,
    unreadNotifications,
    recentCheckIns: recentCheckIns.map((c) => ({
      id: c.id,
      ticketNumber: c.ticket.ticketNumber,
      visitorName: c.ticket.visitorRegistration.fullName,
      collegeName: c.ticket.visitorRegistration.collegeName,
      eventDate: c.eventDate,
      checkedInAt: c.checkedInAt,
      method: c.method,
      staffName: c.checkedInBy.name,
    })),
    recentProjects: canViewProjects ? recentProjects : [],
    capabilities: {
      canViewProjects,
      canViewVisitors,
      canViewWhatsApp,
    },
  });
}
