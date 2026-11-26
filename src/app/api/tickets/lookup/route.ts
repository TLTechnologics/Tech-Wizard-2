import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { signTicketAccessToken } from "@/lib/tokens";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const lookupSchema = z.object({
  ticketNumber: z.string().trim().min(4).max(60),
  email: z.string().trim().toLowerCase().email(),
});

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const limit = checkRateLimit({
    key: `ticket-lookup:${ip}`,
    limit: 25,
    windowMs: 10 * 60 * 1000,
  });
  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many lookup requests." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = lookupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Provide both a valid Ticket ID and registered Email." },
      { status: 400 }
    );
  }

  const ticket = await prisma.ticket.findUnique({
    where: { ticketNumber: parsed.data.ticketNumber.toUpperCase() },
    include: { visitorRegistration: true },
  });

  if (
    !ticket ||
    ticket.visitorRegistration.email.toLowerCase() !== parsed.data.email
  ) {
    return NextResponse.json(
      { error: "No ticket matched that Ticket ID and Email combination." },
      { status: 404 }
    );
  }

  const access = signTicketAccessToken(ticket.ticketNumber);
  return NextResponse.json({
    ticketNumber: ticket.ticketNumber,
    ticketUrl: `/tickets/${encodeURIComponent(ticket.ticketNumber)}?access=${encodeURIComponent(access)}`,
  });
}
