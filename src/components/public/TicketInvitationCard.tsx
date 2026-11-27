"use client";

import Link from "next/link";
import { Download, ExternalLink, Printer, ShieldCheck } from "lucide-react";

export interface TicketInvitationData {
  ticketNumber: string;
  visitDate: string;
  displayVisitDate: string;
  status: string;
  fullName: string;
  collegeName: string;
  courseDepartment: string;
  semesterYear: string;
  location: string;
  qrDataUrl: string;
  pdfUrl: string;
  ticketViewUrl?: string;
}

export function TicketInvitationCard({
  ticket,
}: {
  ticket: TicketInvitationData;
}) {
  return (
    <div className="mx-auto max-w-2xl overflow-hidden rounded-2xl border border-[#C5A46D]/60 bg-[#380B14] shadow-[0_14px_36px_rgba(18,3,7,0.48)]">
      {/* Crest Banner */}
      <div className="border-b border-[#C5A46D]/35 bg-gradient-to-r from-[#4A101C] via-[#641A29] to-[#4A101C] px-6 py-5 text-[#F3EBDD]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C5A46D]">
              Hosted &amp; Organized by LJCCA and AiRA Lab
            </p>
            <h2 className="font-display mt-0.5 text-2xl font-bold tracking-[0.04em] text-[#F3EBDD] sm:text-3xl">
              TECH WIZARD 2027
            </h2>
            <p className="font-serif-accent text-sm italic text-[#F3EBDD]/85">
              Official Tech Gallery Visitor Invitation
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A46D]/55 bg-[#380B14]/90 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#DFBE82]">
            <ShieldCheck className="h-3.5 w-3.5" />
            {ticket.status.replaceAll("_", " ")}
          </span>
        </div>
      </div>

      {/* Layered Burgundy Invitation Body */}
      <div className="p-5 sm:p-7">
        <div className="grid items-center gap-6 rounded-xl border border-[#C5A46D]/35 bg-[#4A101C] p-6 text-[#F3EBDD] sm:grid-cols-12">
          <div className="space-y-4 sm:col-span-7">
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#C5A46D]">
                Visitor Pass Holder
              </span>
              <p className="font-display mt-0.5 text-xl font-bold text-[#F3EBDD]">
                {ticket.fullName}
              </p>
            </div>

            <div>
              <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#C5A46D]">
                College / Institution
              </span>
              <p className="mt-0.5 text-sm font-semibold text-[#F3EBDD]">
                {ticket.collegeName}
              </p>
              <p className="text-xs text-[#F3EBDD]/78">
                {ticket.courseDepartment} • {ticket.semesterYear}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-[#C5A46D]/20 pt-3">
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#C5A46D]">
                  Ticket ID
                </span>
                <code className="font-mono text-sm font-bold text-[#F3EBDD]">
                  {ticket.ticketNumber}
                </code>
              </div>
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#C5A46D]">
                  Authorized Date
                </span>
                <span className="text-sm font-bold text-[#F3EBDD]">
                  {ticket.displayVisitDate}
                </span>
              </div>
            </div>

            <div className="border-t border-[#C5A46D]/20 pt-3">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#C5A46D]">
                Venue
              </span>
              <p className="mt-0.5 text-xs font-medium text-[#F3EBDD]/85">
                {ticket.location}
              </p>
            </div>
          </div>

          {/* QR Code Panel */}
          <div className="flex flex-col items-center justify-center rounded-xl border border-[#C5A46D]/45 bg-[#380B14] p-4 sm:col-span-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ticket.qrDataUrl}
              alt={`QR Code for ${ticket.ticketNumber}`}
              className="h-44 w-44 rounded-lg border border-[#C5A46D]/40"
            />
            <span className="mt-2.5 text-center text-[10px] font-bold uppercase tracking-wider text-[#DFBE82]">
              Scan at Tech Gallery Entry
            </span>
          </div>
        </div>

        {/* Ticket Footer */}
        <div className="mt-4 border-t border-[#C5A46D]/20 pt-3 text-center text-[11px] text-[#F3EBDD]/75">
          Tech Wizard 2027 • Hosted &amp; Organized by LJCCA and AiRA Lab
        </div>

        {/* Action Buttons */}
        <div className="no-print mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2.5">
            <a
              href={ticket.pdfUrl}
              download={`TECH-WIZARD-2027-${ticket.ticketNumber}.pdf`}
              className="font-wizarding inline-flex items-center gap-2 rounded-lg bg-[#D6AD60] px-4 py-2.5 text-xs font-bold text-[#191919] transition-colors hover:bg-[#F2CC65]"
            >
              <Download className="h-4 w-4" />
              Download PDF Invitation
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="font-wizarding inline-flex items-center gap-2 rounded-lg border border-[#C5A46D]/45 bg-[#4A101C] px-4 py-2.5 text-xs font-semibold text-[#F3EBDD] transition-colors hover:bg-[#641A29]"
            >
              <Printer className="h-4 w-4" />
              Save / Print Ticket
            </button>
          </div>
          {ticket.ticketViewUrl && (
            <Link
              href={ticket.ticketViewUrl}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F2CC65] hover:underline"
            >
              Open Direct Pass Link
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
