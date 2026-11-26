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
    <div className="mx-auto max-w-2xl overflow-hidden rounded-2xl border-2 border-[#D6AD60] bg-[#102B4C] shadow-2xl">
      {/* Crest Banner */}
      <div className="border-b-2 border-[#D6AD60] bg-gradient-to-r from-[#740F20] via-[#8E162B] to-[#740F20] px-6 py-5 text-[#F4EBD5]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#D6AD60]">
              Hosted &amp; Organized by LJCCA and AiRA Lab
            </p>
            <h2 className="font-display mt-0.5 text-2xl font-bold tracking-wider sm:text-3xl">
              TECH WIZARD 2027
            </h2>
            <p className="font-serif-accent text-sm italic text-[#F4EBD5]/90">
              Official Tech Gallery Visitor Invitation
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D6AD60]/60 bg-[#102B4C]/85 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#F2CC65]">
            <ShieldCheck className="h-3.5 w-3.5" />
            {ticket.status.replaceAll("_", " ")}
          </span>
        </div>
      </div>

      {/* Antique Parchment Body */}
      <div className="p-5 sm:p-7">
        <div className="grid items-center gap-6 rounded-xl border border-[#D6AD60]/60 bg-[#F4EBD5] p-6 text-[#191919] sm:grid-cols-12">
          <div className="space-y-4 sm:col-span-7">
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#740F20]">
                Visitor Pass Holder
              </span>
              <p className="font-display mt-0.5 text-xl font-bold text-[#102B4C]">
                {ticket.fullName}
              </p>
            </div>

            <div>
              <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#740F20]">
                College / Institution
              </span>
              <p className="mt-0.5 text-sm font-semibold text-[#191919]">
                {ticket.collegeName}
              </p>
              <p className="text-xs text-[#3A3532]">
                {ticket.courseDepartment} • {ticket.semesterYear}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-[#740F20]/20 pt-3">
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#740F20]">
                  Ticket ID
                </span>
                <code className="font-mono text-sm font-bold text-[#102B4C]">
                  {ticket.ticketNumber}
                </code>
              </div>
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#740F20]">
                  Authorized Date
                </span>
                <span className="text-sm font-bold text-[#102B4C]">
                  {ticket.displayVisitDate}
                </span>
              </div>
            </div>

            <div className="border-t border-[#740F20]/20 pt-3">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#740F20]">
                Venue
              </span>
              <p className="mt-0.5 text-xs font-medium text-[#2C2420]">
                {ticket.location}
              </p>
            </div>
          </div>

          {/* QR Code Panel */}
          <div className="flex flex-col items-center justify-center rounded-xl border-2 border-[#D6AD60] bg-[#FAF4E6] p-4 sm:col-span-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ticket.qrDataUrl}
              alt={`QR Code for ${ticket.ticketNumber}`}
              className="h-44 w-44 rounded-lg"
            />
            <span className="mt-2 text-center text-[10px] font-bold uppercase tracking-wider text-[#102B4C]">
              Scan at Tech Gallery Entry
            </span>
          </div>
        </div>

        {/* Ticket Footer */}
        <div className="mt-4 border-t border-[#D6AD60]/25 pt-3 text-center text-[11px] text-[#E8EDF4]/75">
          Tech Wizard 2027 • Hosted &amp; Organized by LJCCA and AiRA Lab
        </div>

        {/* Action Buttons */}
        <div className="no-print mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2.5">
            <a
              href={ticket.pdfUrl}
              download={`TECH-WIZARD-2027-${ticket.ticketNumber}.pdf`}
              className="inline-flex items-center gap-2 rounded-lg bg-[#D6AD60] px-4 py-2.5 text-xs font-bold text-[#191919] transition-colors hover:bg-[#F2CC65]"
            >
              <Download className="h-4 w-4" />
              Download PDF Invitation
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-lg border border-[#D6AD60]/50 bg-[#0A192F] px-4 py-2.5 text-xs font-semibold text-[#F4EBD5] hover:bg-[#19355C]"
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
