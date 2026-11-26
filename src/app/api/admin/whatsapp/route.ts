import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import {
  buildManualWhatsAppUrl,
  isWhatsAppConfigured,
  sendProjectApprovalWhatsApp,
  sendVisitorTicketWhatsApp,
} from "@/lib/whatsapp";
import { signTicketAccessToken } from "@/lib/tokens";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { errorResponse } = await requireAdminApi("whatsapp.view");
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status")?.trim() || "";

  const logs = await prisma.whatsAppMessageLog.findMany({
    where: status ? { status: status as never } : undefined,
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      project: { select: { referenceId: true, projectName: true, approvedShowcaseDate: true } },
      ticket: { select: { ticketNumber: true, visitDate: true } },
    },
  });

  const stats = {
    configured: isWhatsAppConfigured(),
    total: logs.length,
    sent: logs.filter((l) => l.status === "SENT" || l.status === "DELIVERED").length,
    failed: logs.filter(
      (l) => l.status === "FAILED" || l.status === "RETRY_SCHEDULED"
    ).length,
    notConfigured: logs.filter((l) => l.status === "NOT_CONFIGURED").length,
    pending: logs.filter((l) => l.status === "PENDING").length,
  };

  return NextResponse.json({
    stats,
    logs: logs.map((l) => ({
      ...l,
      manualUrl: buildManualWhatsAppUrl(l.recipientPhone, l.messageBody),
    })),
  });
}

const actionSchema = z.object({
  logId: z.string().min(5),
  action: z.enum(["RETRY", "MARK_MANUAL_SENT"]),
});

export async function POST(request: Request) {
  const { admin, errorResponse } = await requireAdminApi("whatsapp.retry");
  if (errorResponse) return errorResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = actionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid action request." }, { status: 400 });
  }

  const log = await prisma.whatsAppMessageLog.findUnique({
    where: { id: parsed.data.logId },
    include: {
      project: { include: { participant: true } },
      ticket: { include: { visitorRegistration: true } },
    },
  });

  if (!log) {
    return NextResponse.json({ error: "WhatsApp log not found." }, { status: 404 });
  }

  if (parsed.data.action === "MARK_MANUAL_SENT") {
    const updated = await prisma.whatsAppMessageLog.update({
      where: { id: log.id },
      data: {
        status: "SENT",
        providerMessageId: `manual-by-${admin.id}`,
        errorMessage: null,
        sentAt: new Date(),
        lastAttemptAt: new Date(),
      },
    });
    return NextResponse.json({ log: updated, manualConfirmed: true });
  }

  if (log.project && log.project.approvedShowcaseDate) {
    const result = await sendProjectApprovalWhatsApp({
      projectId: log.project.id,
      participantName: log.project.participant.fullName,
      whatsappNumber: log.project.participant.whatsappNumber,
      projectName: log.project.projectName,
      approvedShowcaseDate: log.project.approvedShowcaseDate,
      isRetry: true,
    });
    return NextResponse.json({ result });
  }

  if (log.ticket) {
    const access = signTicketAccessToken(log.ticket.ticketNumber);
    const appUrl = process.env.APP_URL?.trim() || "http://localhost:3000";
    const ticketViewUrl = `${appUrl}/tickets/${encodeURIComponent(log.ticket.ticketNumber)}?access=${encodeURIComponent(access)}`;

    const result = await sendVisitorTicketWhatsApp({
      ticketId: log.ticket.id,
      ticketNumber: log.ticket.ticketNumber,
      visitorName: log.ticket.visitorRegistration.fullName,
      whatsappNumber: log.ticket.visitorRegistration.whatsappNumber,
      visitDate: log.ticket.visitDate,
      ticketViewUrl,
    });
    return NextResponse.json({ result });
  }

  return NextResponse.json(
    { error: "Cannot automatically retry a log without a linked project or ticket." },
    { status: 400 }
  );
}
