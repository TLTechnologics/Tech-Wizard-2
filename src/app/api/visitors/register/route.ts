import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";
import { visitorRegistrationSchema } from "@/lib/validation";
import { validateExternalVisitorDate } from "@/lib/access-rules";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { generateSecureQrBundle, generateTicketNumber } from "@/lib/crypto";
import { signTicketAccessToken } from "@/lib/tokens";
import { getPublicSiteSettings } from "@/lib/settings";
import { sendVisitorTicketEmail } from "@/lib/email";
import { sendVisitorTicketWhatsApp } from "@/lib/whatsapp";
import { generateVisitorTicketPdf } from "@/lib/pdf";

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const limit = checkRateLimit({
    key: `visitor-reg:${ip}`,
    limit: 15,
    windowMs: 10 * 60 * 1000,
  });

  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many ticket requests. Please try again shortly." },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      }
    );
  }

  const settings = await getPublicSiteSettings();
  if (!settings.visitorRegistrationOpen) {
    return NextResponse.json(
      { error: "External visitor ticket registration is currently closed." },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = visitorRegistrationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please fix the visitor registration errors.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;

  // Server-side & DB access rule enforcement: ONLY 21 & 22 Jan 2027 allowed
  const dateValidation = await validateExternalVisitorDate(
    data.preferredVisitDate
  );
  if (!dateValidation.allowed || !dateValidation.event) {
    return NextResponse.json(
      {
        error: dateValidation.reason,
        code: "UNAUTHORIZED_VISIT_DATE",
      },
      { status: dateValidation.statusCode ?? 403 }
    );
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const existingDuplicate = await tx.visitorRegistration.findFirst({
        where: {
          preferredVisitDate: data.preferredVisitDate,
          OR: [
            { email: data.email },
            { whatsappNumber: data.whatsappNumber },
          ],
        },
        include: { ticket: true },
      });

      if (existingDuplicate) {
        return { duplicate: existingDuplicate as typeof existingDuplicate, created: null };
      }

      const currentCount = await tx.ticket.count({
        where: {
          visitDate: data.preferredVisitDate,
          status: { not: "CANCELLED" },
        },
      });
      if (currentCount >= dateValidation.event!.capacity) {
        throw new Error("CAPACITY_REACHED");
      }

      const registration = await tx.visitorRegistration.create({
        data: {
          fullName: data.fullName,
          email: data.email,
          whatsappNumber: data.whatsappNumber,
          collegeName: data.collegeName,
          courseDepartment: data.courseDepartment,
          semesterYear: data.semesterYear,
          preferredVisitDate: data.preferredVisitDate,
          status: "CONFIRMED",
        },
      });

      const ticketNumber = generateTicketNumber(data.preferredVisitDate);
      const { qrToken, qrSignature, qrPayloadString } = generateSecureQrBundle({
        ticketNumber,
        visitDate: data.preferredVisitDate,
      });

      const ticket = await tx.ticket.create({
        data: {
          ticketNumber,
          qrToken,
          qrSignature,
          visitorRegistrationId: registration.id,
          visitDate: data.preferredVisitDate,
          status: "ACTIVE",
        },
      });

      await tx.adminNotification.create({
        data: {
          type: "NEW_VISITOR",
          title: `New Visitor Pass: ${registration.fullName}`,
          message: `${registration.fullName} (${registration.collegeName}) registered for Tech Gallery on ${dateValidation.event!.displayDate} (${ticket.ticketNumber}).`,
          linkUrl: `/admin/visitors?search=${encodeURIComponent(ticket.ticketNumber)}`,
          metadata: {
            ticketId: ticket.id,
            ticketNumber: ticket.ticketNumber,
            visitDate: ticket.visitDate,
          },
        },
      });

      return { duplicate: null, created: { registration, ticket, qrPayloadString } };
    });

    if (result.duplicate) {
      return NextResponse.json(
        {
          error:
            "A visitor ticket for this email or WhatsApp number has already been issued for the selected date. Duplicate ticket creation is prevented.",
          existingTicketNumber: result.duplicate.ticket?.ticketNumber,
        },
        { status: 409 }
      );
    }

    const { registration, ticket, qrPayloadString } = result.created!;
    const ticketAccessToken = signTicketAccessToken(ticket.ticketNumber);
    const appUrl = process.env.APP_URL?.trim() || "http://localhost:3000";
    const ticketViewUrl = `${appUrl}/tickets/${encodeURIComponent(ticket.ticketNumber)}?access=${encodeURIComponent(ticketAccessToken)}`;

    const qrDataUrl = await QRCode.toDataURL(qrPayloadString, {
      width: 320,
      margin: 2,
      color: { dark: "#102B4C", light: "#F4EBD5" },
    });

    // Attempt email/WhatsApp delivery if configured (never fails registration if unconfigured)
    let emailDelivery = { sent: false, configured: false };
    let whatsappDelivery: { status: string; configured: boolean; manualUrl: string } = {
      status: "NOT_CONFIGURED",
      configured: false,
      manualUrl: "",
    };

    try {
      const pdfBuf = await generateVisitorTicketPdf({
        ticketNumber: ticket.ticketNumber,
        fullName: registration.fullName,
        collegeName: registration.collegeName,
        courseDepartment: registration.courseDepartment,
        semesterYear: registration.semesterYear,
        visitDate: ticket.visitDate,
        location: settings.eventLocation,
        qrPayloadString,
      });
      const emailRes = await sendVisitorTicketEmail({
        to: registration.email,
        visitorName: registration.fullName,
        ticketNumber: ticket.ticketNumber,
        visitDate: ticket.visitDate,
        collegeName: registration.collegeName,
        location: settings.eventLocation,
        ticketUrl: ticketViewUrl,
        pdfBuffer: pdfBuf,
      });
      emailDelivery = { sent: emailRes.sent, configured: emailRes.configured };
      if (emailRes.sent) {
        await prisma.ticket.update({
          where: { id: ticket.id },
          data: { emailSentAt: new Date() },
        });
      }
    } catch {
      // Non-fatal
    }

    try {
      const waRes = await sendVisitorTicketWhatsApp({
        ticketId: ticket.id,
        ticketNumber: ticket.ticketNumber,
        visitorName: registration.fullName,
        whatsappNumber: registration.whatsappNumber,
        visitDate: ticket.visitDate,
        ticketViewUrl,
      });
      whatsappDelivery = {
        status: waRes.status,
        configured: waRes.configured,
        manualUrl: waRes.manualUrl,
      };
      if (waRes.status === "SENT") {
        await prisma.ticket.update({
          where: { id: ticket.id },
          data: { whatsappSentAt: new Date() },
        });
      }
    } catch {
      // Non-fatal
    }

    return NextResponse.json(
      {
        ticketNumber: ticket.ticketNumber,
        ticketAccessToken,
        ticketViewUrl: `/tickets/${encodeURIComponent(ticket.ticketNumber)}?access=${encodeURIComponent(ticketAccessToken)}`,
        pdfUrl: `/api/tickets/${encodeURIComponent(ticket.ticketNumber)}/pdf?access=${encodeURIComponent(ticketAccessToken)}`,
        qrDataUrl,
        ticket: {
          ticketNumber: ticket.ticketNumber,
          visitDate: ticket.visitDate,
          displayVisitDate: dateValidation.event.displayDate,
          status: ticket.status,
          issuedAt: ticket.issuedAt,
          fullName: registration.fullName,
          collegeName: registration.collegeName,
          courseDepartment: registration.courseDepartment,
          semesterYear: registration.semesterYear,
          location: settings.eventLocation,
        },
        delivery: {
          email: emailDelivery,
          whatsapp: whatsappDelivery,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof Error && err.message === "CAPACITY_REACHED") {
      return NextResponse.json(
        { error: "Visitor capacity for this date has just been reached." },
        { status: 409 }
      );
    }
    if (
      err instanceof Error &&
      err.message.includes("DB_ACCESS_RULE_VIOLATION")
    ) {
      return NextResponse.json(
        {
          error:
            "Database access rule rejected this visit date. External visitors are allowed only on 21 & 22 January 2027.",
        },
        { status: 403 }
      );
    }
    console.error("Visitor registration error:", err);
    return NextResponse.json(
      { error: "Unable to complete visitor ticket registration." },
      { status: 500 }
    );
  }
}
