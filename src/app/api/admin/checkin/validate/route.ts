import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { checkInScanSchema } from "@/lib/validation";
import { parseAndVerifyQrPayload, verifyQrSignature } from "@/lib/crypto";
import { formatDisplayVisitDate } from "@/lib/constants";

export async function POST(request: Request) {
  const { errorResponse } = await requireAdminApi("checkin.scan");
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
      { error: "Provide either a scanned QR payload or a Ticket ID." },
      { status: 400 }
    );
  }

  let ticket = null;

  if (parsed.data.qrPayload) {
    const parsedQr = parseAndVerifyQrPayload(parsed.data.qrPayload);
    if (!parsedQr.validFormat || !parsedQr.qrToken || !parsedQr.qrSignature) {
      return NextResponse.json({
        validationStatus: "INVALID TICKET",
        valid: false,
        reason: "Unrecognized or malformed QR token format.",
      });
    }

    ticket = await prisma.ticket.findUnique({
      where: { qrToken: parsedQr.qrToken },
      include: {
        visitorRegistration: true,
        checkIn: { include: { checkedInBy: { select: { name: true } } } },
      },
    });

    if (!ticket) {
      return NextResponse.json({
        validationStatus: "INVALID TICKET",
        valid: false,
        reason: "No ticket exists for this QR token.",
      });
    }

    const sigOk = verifyQrSignature({
      ticketNumber: ticket.ticketNumber,
      qrToken: ticket.qrToken,
      visitDate: ticket.visitDate,
      providedSignature: parsedQr.qrSignature,
    });

    if (!sigOk) {
      return NextResponse.json({
        validationStatus: "INVALID TICKET",
        valid: false,
        reason: "QR cryptographic signature verification failed.",
      });
    }
  } else if (parsed.data.ticketNumber) {
    ticket = await prisma.ticket.findUnique({
      where: { ticketNumber: parsed.data.ticketNumber.toUpperCase() },
      include: {
        visitorRegistration: true,
        checkIn: { include: { checkedInBy: { select: { name: true } } } },
      },
    });

    if (!ticket) {
      return NextResponse.json({
        validationStatus: "INVALID TICKET",
        valid: false,
        reason: "Ticket ID not found.",
      });
    }
  }

  if (!ticket) {
    return NextResponse.json({
      validationStatus: "INVALID TICKET",
      valid: false,
      reason: "Ticket not found.",
    });
  }

  if (ticket.status === "CANCELLED") {
    return NextResponse.json({
      validationStatus: "INVALID TICKET",
      valid: false,
      reason: "This ticket has been cancelled.",
    });
  }

  // Enforce QR validation level access rule (21 & 22 Jan only)
  const scheduleEvent = await prisma.eventSchedule.findUnique({
    where: { eventDate: ticket.visitDate },
  });

  if (
    !scheduleEvent ||
    !scheduleEvent.isExternalAllowed ||
    scheduleEvent.accessCategory !== "LJCCA_AND_EXTERNAL"
  ) {
    return NextResponse.json({
      validationStatus: "INVALID TICKET",
      valid: false,
      reason:
        "Ticket visit date violates official external visitor access rules (21 & 22 January 2027 only).",
    });
  }

  if (ticket.checkIn || ticket.status === "CHECKED_IN") {
    return NextResponse.json({
      validationStatus: "ALREADY CHECKED IN",
      valid: false,
      alreadyCheckedIn: true,
      ticket: {
        id: ticket.id,
        ticketNumber: ticket.ticketNumber,
        visitorName: ticket.visitorRegistration.fullName,
        collegeName: ticket.visitorRegistration.collegeName,
        visitDate: ticket.visitDate,
        displayVisitDate: formatDisplayVisitDate(ticket.visitDate),
        checkedInAt: ticket.checkIn?.checkedInAt ?? null,
        checkedInBy: ticket.checkIn?.checkedInBy.name ?? null,
      },
    });
  }

  return NextResponse.json({
    validationStatus: "VALID TICKET",
    valid: true,
    alreadyCheckedIn: false,
    ticket: {
      id: ticket.id,
      ticketNumber: ticket.ticketNumber,
      visitorName: ticket.visitorRegistration.fullName,
      collegeName: ticket.visitorRegistration.collegeName,
      courseDepartment: ticket.visitorRegistration.courseDepartment,
      visitDate: ticket.visitDate,
      displayVisitDate: formatDisplayVisitDate(ticket.visitDate),
      status: ticket.status,
    },
  });
}
