"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CalendarCheck,
  Loader2,
  MessageSquare,
  QrCode,
  ShieldAlert,
  Ticket,
} from "lucide-react";
import { EVENT_INFO } from "@/lib/constants";
import {
  TicketInvitationCard,
  type TicketInvitationData,
} from "@/components/public/TicketInvitationCard";

export interface AllowedVisitorDateOption {
  eventDate: string;
  displayDate: string;
  title: string;
  capacity: number;
  registeredCount: number;
  registrationOpen: boolean;
}

export function VisitorTicketPortal({
  allowedDates,
  visitorRegistrationOpen,
}: {
  allowedDates: AllowedVisitorDateOption[];
  visitorRegistrationOpen: boolean;
}) {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [collegeName, setCollegeName] = useState("");
  const [courseDepartment, setCourseDepartment] = useState("");
  const [semesterYear, setSemesterYear] = useState("");
  const [preferredVisitDate, setPreferredVisitDate] = useState(
    allowedDates[0]?.eventDate ?? "2027-01-21"
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [issuedTicket, setIssuedTicket] =
    useState<TicketInvitationData | null>(null);
  const [deliveryInfo, setDeliveryInfo] = useState<{
    emailSent: boolean;
    emailConfigured: boolean;
    whatsappStatus: string;
    whatsappConfigured: boolean;
    manualWhatsAppUrl: string;
  } | null>(null);

  // Lookup state
  const [lookupTicket, setLookupTicket] = useState("");
  const [lookupEmail, setLookupEmail] = useState("");
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/visitors/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          whatsappNumber,
          collegeName,
          courseDepartment,
          semesterYear,
          preferredVisitDate,
        }),
      });

      const data = (await res.json()) as {
        ticketNumber?: string;
        ticketViewUrl?: string;
        pdfUrl?: string;
        qrDataUrl?: string;
        ticket?: {
          ticketNumber: string;
          visitDate: string;
          displayVisitDate: string;
          status: string;
          fullName: string;
          collegeName: string;
          courseDepartment: string;
          semesterYear: string;
          location: string;
        };
        delivery?: {
          email: { sent: boolean; configured: boolean };
          whatsapp: {
            status: string;
            configured: boolean;
            manualUrl: string;
          };
        };
        error?: string;
        fieldErrors?: Record<string, string[]>;
      };

      if (!res.ok || !data.ticket || !data.qrDataUrl || !data.pdfUrl) {
        const firstFieldErr = data.fieldErrors
          ? Object.values(data.fieldErrors).flat()[0]
          : null;
        setError(
          firstFieldErr ||
            data.error ||
            "Unable to issue visitor ticket."
        );
        return;
      }

      setIssuedTicket({
        ...data.ticket,
        qrDataUrl: data.qrDataUrl,
        pdfUrl: data.pdfUrl,
        ticketViewUrl: data.ticketViewUrl,
      });

      if (data.delivery) {
        setDeliveryInfo({
          emailSent: data.delivery.email.sent,
          emailConfigured: data.delivery.email.configured,
          whatsappStatus: data.delivery.whatsapp.status,
          whatsappConfigured: data.delivery.whatsapp.configured,
          manualWhatsAppUrl: data.delivery.whatsapp.manualUrl,
        });
      }
    } catch {
      setError("Network error while generating your digital visitor ticket.");
    } finally {
      setLoading(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setLookupLoading(true);
    try {
      const res = await fetch("/api/tickets/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketNumber: lookupTicket,
          email: lookupEmail,
        }),
      });
      const data = (await res.json()) as { ticketUrl?: string; error?: string };
      if (!res.ok || !data.ticketUrl) {
        setLookupError(data.error || "Ticket not found.");
        return;
      }
      router.push(data.ticketUrl);
    } catch {
      setLookupError("Network error looking up ticket.");
    } finally {
      setLookupLoading(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* Strict Policy Banner */}
      <div className="flex items-start gap-3 rounded-xl border border-[#D6AD60]/60 bg-[#102B4C]/85 p-4 text-sm text-[#F4EBD5]">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#F2CC65]" />
        <div>
          <p className="font-semibold text-[#F2CC65]">
            Strict External Visitor Access Rule
          </p>
          <p className="mt-0.5 text-[#E8EDF4]/85">
            {EVENT_INFO.externalVisitorNotice} Visitor passes are strictly
            unavailable for 18, 19, 20, 23, and 24 January 2027.
          </p>
        </div>
      </div>

      {issuedTicket ? (
        <div className="space-y-6">
          <TicketInvitationCard ticket={issuedTicket} />

          {deliveryInfo && (
            <div className="mx-auto max-w-2xl rounded-xl border border-[#D6AD60]/35 bg-[#0B192C]/85 p-4 text-xs text-[#E8EDF4]/85">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <p>
                    <strong>Email Delivery:</strong>{" "}
                    {deliveryInfo.emailSent
                      ? "Sent with PDF attachment"
                      : deliveryInfo.emailConfigured
                        ? "Pending / failed (download PDF directly above)"
                        : "SMTP not configured (download PDF directly above)"}
                  </p>
                  <p>
                    <strong>WhatsApp Notification:</strong>{" "}
                    {deliveryInfo.whatsappStatus === "SENT"
                      ? "Sent via WhatsApp Business API"
                      : deliveryInfo.whatsappConfigured
                        ? `Status: ${deliveryInfo.whatsappStatus}`
                        : "API not configured — download PDF or open WhatsApp summary"}
                  </p>
                </div>
                {deliveryInfo.manualWhatsAppUrl && (
                  <a
                    href={deliveryInfo.manualWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-950/60 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-900/60"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    Save Pass via WhatsApp
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      ) : !visitorRegistrationOpen ? (
        <div className="rounded-2xl border border-[#D6AD60]/40 bg-[#102B4C]/85 p-8 text-center">
          <h2 className="font-display text-2xl font-bold text-[#F2CC65]">
            Visitor Registrations Currently Closed
          </h2>
          <p className="mt-2 text-sm text-[#E8EDF4]/80">
            External visitor ticket registration is currently paused by the
            organizer. You can still retrieve an existing pass below.
          </p>
        </div>
      ) : (
        <form
          onSubmit={handleRegister}
          className="space-y-6 rounded-2xl border border-[#D6AD60]/40 bg-[#0D1E35]/95 p-4 shadow-2xl sm:p-8"
        >
          <div>
            <h2 className="font-display text-xl font-bold text-[#F4EBD5]">
              External Visitor Pass Registration
            </h2>
            <p className="mt-1 text-sm text-[#E8EDF4]/75">
              Complete your college details and choose either 21 January or 22
              January 2027 to generate your digital QR pass.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-400/50 bg-rose-950/60 p-4 text-sm text-rose-100"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
              <span>{error}</span>
            </div>
          )}

          {/* Visit Date Selector (Strictly 21 & 22 Jan only) */}
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#D6AD60]">
              Preferred Tech Gallery Visit Date * (Only 21 & 22 January 2027)
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              {allowedDates.map((d) => {
                const selected = preferredVisitDate === d.eventDate;
                const seatsLeft = Math.max(0, d.capacity - d.registeredCount);
                const disabled = !d.registrationOpen || seatsLeft === 0;
                return (
                  <button
                    key={d.eventDate}
                    type="button"
                    disabled={disabled}
                    onClick={() => setPreferredVisitDate(d.eventDate)}
                    className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-colors ${
                      selected
                        ? "border-[#E4B83F] bg-[#740F20]/70 text-[#F4EBD5]"
                        : "border-white/15 bg-[#091526] text-[#E8EDF4]/85 hover:border-[#D6AD60]/50"
                    } disabled:cursor-not-allowed disabled:opacity-45`}
                  >
                    <CalendarCheck
                      className={`mt-0.5 h-5 w-5 shrink-0 ${
                        selected ? "text-[#F2CC65]" : "text-[#D6AD60]/70"
                      }`}
                    />
                    <div>
                      <span className="font-display block text-base font-bold">
                        {d.displayDate}
                      </span>
                      <span className="block text-xs text-[#E8EDF4]/80">
                        {d.title}
                      </span>
                      <span className="mt-1 inline-block text-[11px] font-semibold text-[#F2CC65]">
                        {disabled
                          ? "Registration Unavailable"
                          : `${seatsLeft} passes remaining`}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#E8EDF4]/80">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Diya Shah"
                className="min-h-[44px] w-full rounded-lg border border-white/15 bg-[#091526] px-3.5 py-2.5 text-base text-white focus:border-[#D6AD60] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#E8EDF4]/80">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="diya@college.edu"
                className="min-h-[44px] w-full rounded-lg border border-white/15 bg-[#091526] px-3.5 py-2.5 text-base text-white focus:border-[#D6AD60] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#E8EDF4]/80">
                WhatsApp Number *
              </label>
              <input
                type="tel"
                required
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="+91 98765 43210"
                className="min-h-[44px] w-full rounded-lg border border-white/15 bg-[#091526] px-3.5 py-2.5 text-base text-white focus:border-[#D6AD60] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#E8EDF4]/80">
                College Name *
              </label>
              <input
                type="text"
                required
                value={collegeName}
                onChange={(e) => setCollegeName(e.target.value)}
                placeholder="Your College / University"
                className="min-h-[44px] w-full rounded-lg border border-white/15 bg-[#091526] px-3.5 py-2.5 text-base text-white focus:border-[#D6AD60] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#E8EDF4]/80">
                Course / Department *
              </label>
              <input
                type="text"
                required
                value={courseDepartment}
                onChange={(e) => setCourseDepartment(e.target.value)}
                placeholder="e.g. B.Tech CE / BCA / B.Sc CS"
                className="min-h-[44px] w-full rounded-lg border border-white/15 bg-[#091526] px-3.5 py-2.5 text-base text-white focus:border-[#D6AD60] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#E8EDF4]/80">
                Semester / Year *
              </label>
              <input
                type="text"
                required
                value={semesterYear}
                onChange={(e) => setSemesterYear(e.target.value)}
                placeholder="e.g. Semester 6 / 3rd Year"
                className="min-h-[44px] w-full rounded-lg border border-white/15 bg-[#091526] px-3.5 py-2.5 text-base text-white focus:border-[#D6AD60] focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end border-t border-white/10 pt-5">
            <button
              type="submit"
              disabled={loading || allowedDates.length === 0}
              className="font-wizarding inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#D6AD60] px-6 py-3 text-sm font-bold text-[#191919] transition-colors hover:bg-[#F2CC65] disabled:opacity-50 sm:w-auto"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Ticket className="h-4 w-4" />
              )}
              Generate Digital Visitor Ticket
            </button>
          </div>
        </form>
      )}

      {/* Retrieve Existing Ticket */}
      <div
        id="lookup"
        className="rounded-2xl border border-[#D6AD60]/30 bg-[#091526]/90 p-4 shadow-xl sm:p-6"
      >
        <div className="flex items-center gap-2.5">
          <QrCode className="h-5 w-5 shrink-0 text-[#D6AD60]" />
          <h3 className="font-display text-base font-bold text-[#F4EBD5] sm:text-lg">
            Already Registered? Retrieve Your Visitor Pass
          </h3>
        </div>
        <form
          onSubmit={handleLookup}
          className="mt-4 grid gap-3 sm:grid-cols-3 sm:gap-4"
        >
          <input
            type="text"
            required
            value={lookupTicket}
            onChange={(e) => setLookupTicket(e.target.value)}
            placeholder="Ticket ID (e.g. TW27-D21-XXXX)"
            className="min-h-[44px] rounded-lg border border-white/15 bg-[#102B4C]/40 px-3.5 py-2.5 text-base text-white focus:border-[#D6AD60] focus:outline-none sm:text-sm"
          />
          <input
            type="email"
            required
            value={lookupEmail}
            onChange={(e) => setLookupEmail(e.target.value)}
            placeholder="Registered Email"
            className="min-h-[44px] rounded-lg border border-white/15 bg-[#102B4C]/40 px-3.5 py-2.5 text-base text-white focus:border-[#D6AD60] focus:outline-none sm:text-sm"
          />
          <button
            type="submit"
            disabled={lookupLoading}
            className="font-wizarding inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#D6AD60]/60 bg-[#740F20] px-4 py-2.5 text-sm font-semibold text-[#F4EBD5] hover:bg-[#9E1B32] disabled:opacity-50"
          >
            {lookupLoading && <Loader2 className="h-4 w-4 animate-spin" />}
            Open Digital Pass
          </button>
        </form>
        {lookupError && (
          <p className="mt-3 text-xs text-rose-300">{lookupError}</p>
        )}
      </div>
    </div>
  );
}
