import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { checkInScanSchema } from "@/lib/validation";
import { parseAndVerifyQrPayload, verifyQrSignature } from "@/lib/crypto";
import { formatDisplayVisitDate } from "@/lib/constants";
import { Prisma } from "@/generated/prisma/client";

export async function POST(request: Request) {
  const { admin, errorResponse } = await requireAdminApi("checkin.scan");
  if (errorResponse) return errorResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = checkInScanSchema.safeParse(body);
  if (!parsed.success || (!parsed.data.qrPayload && !parsed.data.ticketNumber)) {
    return NextResponse.json(
      { error: "Provide a valid QR payload or Ticket ID." },
      { status: 400 }
    );
  }

  let targetTicketId: string | null = null;
  let targetTicketNumber = "";
  let targetVisitDate = "";

  if (parsed.data.qrPayload) {
    const parsedQr = parseAndVerifyQrPayload(parsed.data.qrPayload);
    if (!parsedQr.validFormat || !parsedQr.qrToken || !parsedQr.qrSignature) {
      return NextResponse.json(
        {
          validationStatus: "INVALID TICKET",
          error: "Unrecognized QR format.",
        },
        { status: 400 }
      );
    }

    const ticket = await prisma.ticket.findUnique({
      where: { qrToken: parsedQr.qrToken },
    });

    if (
      !ticket ||
      !verifyQrSignature({
        ticketNumber: ticket.ticketNumber,
        qrToken: ticket.qrToken,
        visitDate: ticket.visitDate,
        providedSignature: parsedQr.qrSignature,
      })
    ) {
      return NextResponse.json(
        {
          validationStatus: "INVALID TICKET",
          error: "QR token or cryptographic signature is invalid.",
        },
        { status: 404 }
      );
    }

    targetTicketId = ticket.id;
    targetTicketNumber = ticket.ticketNumber;
    targetVisitDate = ticket.visitDate;
  } else if (parsed.data.ticketNumber) {
    const ticket = await prisma.ticket.findUnique({
      where: { ticketNumber: parsed.data.ticketNumber.toUpperCase() },
    });
    if (!ticket) {
      return NextResponse.json(
        {
          validationStatus: "INVALID TICKET",
          error: "Ticket ID not found.",
        },
        { status: 404 }
      );
    }
    targetTicketId = ticket.id;
    targetTicketNumber = ticket.ticketNumber;
    targetVisitDate = ticket.visitDate;
  }

  if (!targetTicketId) {
    return NextResponse.json(
      { validationStatus: "INVALID TICKET", error: "Ticket not found." },
      { status: 404 }
    );
  }

  const scheduleEvent = await prisma.eventSchedule.findUnique({
    where: { eventDate: targetVisitDate },
  });

  if (
    !scheduleEvent ||
    !scheduleEvent.isExternalAllowed ||
    scheduleEvent.accessCategory !== "LJCCA_AND_EXTERNAL"
  ) {
    return NextResponse.json(
      {
        validationStatus: "INVALID TICKET",
        error:
          "External check-in is prohibited outside 21 & 22 January 2027 Tech Gallery dates.",
      },
      { status: 403 }
    );
  }

  try {
    const outcome = await prisma.$transaction(async (tx) => {
      // Atomic conditional update: succeeds ONLY if ticket is still ACTIVE
      const updatedCount = await tx.ticket.updateMany({
        where: {
          id: targetTicketId!,
          status: "ACTIVE",
        },
        data: {
          status: "CHECKED_IN",
        },
      });

      if (updatedCount.count === 0) {
        const current = await tx.ticket.findUnique({
          where: { id: targetTicketId! },
          include: {
            visitorRegistration: true,
            checkIn: { include: { checkedInBy: { select: { name: true } } } },
          },
        });
        return { duplicate: true as const, current };
      }

      const checkIn = await tx.ticketCheckIn.create({
        data: {
          ticketId: targetTicketId!,
          checkedInById: admin.id,
          eventDate: targetVisitDate,
          method: parsed.data.method,
          notes: parsed.data.notes ?? null,
        },
        include: {
          ticket: { include: { visitorRegistration: true } },
          checkedInBy: { select: { name: true } },
        },
      });

      await tx.adminNotification.create({
        data: {
          type: "CHECK_IN",
          title: `Visitor Checked In: ${checkIn.ticket.visitorRegistration.fullName}`,
          message: `${checkIn.ticket.visitorRegistration.fullName} (${checkIn.ticket.ticketNumber}) checked in by ${admin.name}.`,
          linkUrl: `/admin/check-in`,
        },
      });

      return { duplicate: false as const, checkIn };
    });

    if (outcome.duplicate) {
      const curr = outcome.current;
      return NextResponse.json(
        {
          validationStatus:
            curr?.status === "CANCELLED" ? "INVALID TICKET" : "ALREADY CHECKED IN",
          alreadyCheckedIn: curr?.status === "CHECKED_IN",
          error:
            curr?.status === "CANCELLED"
              ? "Ticket is cancelled."
              : "Visitor has already checked in. Duplicate check-in blocked.",
          ticket: curr
            ? {
                ticketNumber: curr.ticketNumber,
                visitorName: curr.visitorRegistration.fullName,
                collegeName: curr.visitorRegistration.collegeName,
                visitDate: curr.visitDate,
                displayVisitDate: formatDisplayVisitDate(curr.visitDate),
                checkedInAt: curr.checkIn?.checkedInAt ?? null,
                checkedInBy: curr.checkIn?.checkedInBy.name ?? null,
              }
            : null,
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      validationStatus: "VALID TICKET",
      checkedIn: true,
      checkIn: {
        id: outcome.checkIn.id,
        ticketNumber: targetTicketNumber,
        visitorName: outcome.checkIn.ticket.visitorRegistration.fullName,
        collegeName: outcome.checkIn.ticket.visitorRegistration.collegeName,
        visitDate: outcome.checkIn.eventDate,
        displayVisitDate: formatDisplayVisitDate(outcome.checkIn.eventDate),
        checkedInAt: outcome.checkIn.checkedInAt,
        checkedInBy: outcome.checkIn.checkedInBy.name,
        method: outcome.checkIn.method,
      },
    });
  } catch (err) {
    // Handle unique constraint P2002 on TicketCheckIn.ticketId just in case
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      return NextResponse.json(
        {
          validationStatus: "ALREADY CHECKED IN",
          alreadyCheckedIn: true,
          error: "Duplicate check-in prevented by database lock.",
        },
        { status: 409 }
      );
    }
    throw err;
  }
}
