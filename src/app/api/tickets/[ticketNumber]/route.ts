import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";
import { verifyTicketAccessToken } from "@/lib/tokens";
import { getCurrentAdmin } from "@/lib/auth";
import { getPublicSiteSettings } from "@/lib/settings";
import { formatDisplayVisitDate } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ ticketNumber: string }> }
) {
  const { ticketNumber } = await context.params;
  const normalizedNumber = decodeURIComponent(ticketNumber).trim().toUpperCase();
  const { searchParams } = new URL(request.url);
  const access = searchParams.get("access")?.trim() || "";
  const email = searchParams.get("email")?.trim().toLowerCase() || "";

  const ticket = await prisma.ticket.findUnique({
    where: { ticketNumber: normalizedNumber },
    include: {
      visitorRegistration: true,
      checkIn: {
        select: {
          checkedInAt: true,
          method: true,
        },
      },
    },
  });

  if (!ticket) {
    return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
  }

  const admin = await getCurrentAdmin();
  const isAuthorizedAdmin = Boolean(
    admin && (admin.permissions.has("visitors.view") || admin.permissions.has("checkin.scan"))
  );
  const accessOk = access
    ? verifyTicketAccessToken(ticket.ticketNumber, access)
    : false;
  const emailOk = email
    ? ticket.visitorRegistration.email.toLowerCase() === email
    : false;

  if (!isAuthorizedAdmin && !accessOk && !emailOk) {
    return NextResponse.json(
      {
        error:
          "Access denied. Provide a valid ticket access link or verify your registered email.",
      },
      { status: 403 }
    );
  }

  const settings = await getPublicSiteSettings();
  const qrPayloadString = `TW27.${ticket.qrToken}.${ticket.qrSignature}`;
  const qrDataUrl = await QRCode.toDataURL(qrPayloadString, {
    width: 340,
    margin: 2,
    color: { dark: "#102B4C", light: "#F4EBD5" },
  });

  return NextResponse.json({
    ticket: {
      ticketNumber: ticket.ticketNumber,
      visitDate: ticket.visitDate,
      displayVisitDate: formatDisplayVisitDate(ticket.visitDate),
      status: ticket.status,
      issuedAt: ticket.issuedAt,
      checkedInAt: ticket.checkIn?.checkedInAt ?? null,
      fullName: ticket.visitorRegistration.fullName,
      collegeName: ticket.visitorRegistration.collegeName,
      courseDepartment: ticket.visitorRegistration.courseDepartment,
      semesterYear: ticket.visitorRegistration.semesterYear,
      location: settings.eventLocation,
      qrDataUrl,
    },
  });
}
