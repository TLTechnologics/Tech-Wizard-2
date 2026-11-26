import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyTicketAccessToken } from "@/lib/tokens";
import { getCurrentAdmin } from "@/lib/auth";
import { getPublicSiteSettings } from "@/lib/settings";
import { generateVisitorTicketPdf } from "@/lib/pdf";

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
    include: { visitorRegistration: true },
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
    return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
  }

  const settings = await getPublicSiteSettings();
  const qrPayloadString = `TW27.${ticket.qrToken}.${ticket.qrSignature}`;

  const pdfBuffer = await generateVisitorTicketPdf({
    ticketNumber: ticket.ticketNumber,
    fullName: ticket.visitorRegistration.fullName,
    collegeName: ticket.visitorRegistration.collegeName,
    courseDepartment: ticket.visitorRegistration.courseDepartment,
    semesterYear: ticket.visitorRegistration.semesterYear,
    visitDate: ticket.visitDate,
    location: settings.eventLocation,
    qrPayloadString,
  });

  return new NextResponse(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="TECH-WIZARD-2027-${ticket.ticketNumber}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
