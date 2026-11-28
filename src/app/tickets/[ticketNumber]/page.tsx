import type { Metadata } from "next";
import Link from "next/link";
import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";
import { verifyTicketAccessToken } from "@/lib/tokens";
import { getCurrentAdmin } from "@/lib/auth";
import { getPublicSiteSettings } from "@/lib/settings";
import { formatDisplayVisitDate } from "@/lib/constants";
import { PublicNavbar } from "@/components/public/PublicNavbar";
import { PublicFooter } from "@/components/public/PublicFooter";
import { TicketInvitationCard } from "@/components/public/TicketInvitationCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Digital Visitor Ticket",
  description:
    "Official TECH WIZARD 2027 Tech Gallery Digital Invitation — Hosted & Organized by LJCCA and AiRA Lab.",
};

export default async function SingleTicketPage({
  params,
  searchParams,
}: {
  params: Promise<{ ticketNumber: string }>;
  searchParams: Promise<{ access?: string; email?: string }>;
}) {
  const { ticketNumber } = await params;
  const { access = "", email = "" } = await searchParams;
  const normalizedNumber = decodeURIComponent(ticketNumber).trim().toUpperCase();
  const settings = await getPublicSiteSettings();

  const ticket = await prisma.ticket.findUnique({
    where: { ticketNumber: normalizedNumber },
    include: { visitorRegistration: true },
  });

  if (!ticket) {
    return (
      <div className="min-h-screen bg-[#0B192C] text-[#F4EBD5]">
        <PublicNavbar forceSolid />
        <main className="mx-auto max-w-2xl px-4 pt-24 pb-16 text-center sm:pt-32 sm:pb-24">
          <h1 className="font-display text-2xl font-bold text-[#F2CC65]">
            Ticket Not Found
          </h1>
          <p className="mt-3 text-sm text-[#E8EDF4]/80">
            No visitor pass matches ticket ID {normalizedNumber}.
          </p>
          <Link
            href="/tickets"
            className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#D6AD60] px-5 py-2.5 text-sm font-bold text-[#191919]"
          >
            Go to Visitor Tickets
          </Link>
        </main>
        <PublicFooter settings={settings} />
      </div>
    );
  }

  const admin = await getCurrentAdmin();
  const isAuthorizedAdmin = Boolean(
    admin && (admin.permissions.has("visitors.view") || admin.permissions.has("checkin.scan"))
  );
  const accessOk = access
    ? verifyTicketAccessToken(ticket.ticketNumber, access)
    : false;
  const emailOk = email
    ? ticket.visitorRegistration.email.toLowerCase() ===
      email.trim().toLowerCase()
    : false;

  if (!isAuthorizedAdmin && !accessOk && !emailOk) {
    return (
      <div className="min-h-screen bg-[#0B192C] text-[#F4EBD5]">
        <PublicNavbar forceSolid />
        <main className="mx-auto max-w-xl px-4 pt-24 pb-16 text-center sm:pt-32 sm:pb-24">
          <h1 className="font-display text-2xl font-bold text-[#F2CC65]">
            Verify Email to View Pass
          </h1>
          <p className="mt-3 text-sm text-[#E8EDF4]/80">
            For visitor privacy, please retrieve your pass using your Ticket ID
            and registered Email.
          </p>
          <Link
            href="/tickets#lookup"
            className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#D6AD60] px-5 py-2.5 text-sm font-bold text-[#191919]"
          >
            Verify &amp; Open Pass
          </Link>
        </main>
        <PublicFooter settings={settings} />
      </div>
    );
  }

  const qrPayloadString = `TW27.${ticket.qrToken}.${ticket.qrSignature}`;
  const qrDataUrl = await QRCode.toDataURL(qrPayloadString, {
    width: 340,
    margin: 2,
    color: { dark: "#102B4C", light: "#F4EBD5" },
  });

  const authQuery = accessOk
    ? `access=${encodeURIComponent(access)}`
    : emailOk
      ? `email=${encodeURIComponent(email)}`
      : "";

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0A192F] via-[#102B4C] to-[#0B192C] text-[#F4EBD5]">
      <PublicNavbar forceSolid />
      <main className="mx-auto max-w-4xl px-4 pt-24 pb-16 sm:px-6 sm:pt-28 sm:pb-20 lg:px-8">
        <TicketInvitationCard
          ticket={{
            ticketNumber: ticket.ticketNumber,
            visitDate: ticket.visitDate,
            displayVisitDate: formatDisplayVisitDate(ticket.visitDate),
            status: ticket.status,
            fullName: ticket.visitorRegistration.fullName,
            collegeName: ticket.visitorRegistration.collegeName,
            courseDepartment: ticket.visitorRegistration.courseDepartment,
            semesterYear: ticket.visitorRegistration.semesterYear,
            location: settings.eventLocation,
            qrDataUrl,
            pdfUrl: `/api/tickets/${encodeURIComponent(ticket.ticketNumber)}/pdf${authQuery ? `?${authQuery}` : ""}`,
          }}
        />
      </main>
      <PublicFooter settings={settings} />
    </div>
  );
}
