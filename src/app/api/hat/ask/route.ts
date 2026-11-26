import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { EVENT_INFO, OFFICIAL_SCHEDULE_SEED } from "@/lib/constants";
import { getPublicSiteSettings } from "@/lib/settings";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const askSchema = z.object({
  question: z.string().trim().min(1).max(400),
});

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const limit = checkRateLimit({
    key: `hat-ask:${ip}`,
    limit: 40,
    windowMs: 5 * 60 * 1000,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "The Sorting Hat needs a brief moment to rest. Please ask again shortly." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = askSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Ask a clear question about TECH WIZARD 2027." },
      { status: 400 }
    );
  }

  const q = parsed.data.question.toLowerCase();

  let events = OFFICIAL_SCHEDULE_SEED.map((s) => ({
    displayDate: s.displayDate,
    title: s.title,
    accessLabel: s.accessLabel,
    description: s.description,
    isExternalAllowed: s.isExternalAllowed,
  }));
  let settingsLocation: string = EVENT_INFO.institution + ", " + EVENT_INFO.location;

  try {
    const [dbEvents, settings] = await Promise.all([
      prisma.eventSchedule.findMany({ orderBy: { sortOrder: "asc" } }),
      getPublicSiteSettings(),
    ]);
    if (dbEvents.length > 0) {
      events = dbEvents.map((e) => ({
        displayDate: e.displayDate,
        title: e.title,
        accessLabel: e.accessLabel,
        description: e.description,
        isExternalAllowed: e.isExternalAllowed,
      }));
    }
    settingsLocation = settings.eventLocation;
  } catch {
    // Use verified static fallback
  }

  let reply = "";
  let suggestedAction: { label: string; href: string } | null = null;

  if (
    q.includes("tl technologics") ||
    q.includes("website") ||
    q.includes("developer") ||
    q.includes("designed")
  ) {
    reply =
      "TECH WIZARD 2027 is hosted and organized by LJ College of Computer Application (LJCCA) and AiRA Lab. The official website is designed & developed by TL TECHNOLOGICS.";
    suggestedAction = { label: "About Tech Wizard", href: "/#about" };
  } else if (
    q.includes("time") ||
    q.includes("timing") ||
    q.includes("hour") ||
    q.includes("when does it start") ||
    q.includes("speaker") ||
    q.includes("room") ||
    q.includes("hall") ||
    q.includes("prize") ||
    q.includes("fee") ||
    q.includes("cost") ||
    q.includes("free")
  ) {
    reply =
      "I only speak from verified TECH WIZARD 2027 records: the 7-day festival runs from 18 January 2027 to 24 January 2027 (IST) at " +
      settingsLocation +
      ", hosted & organized by LJCCA and AiRA Lab. Exact session timings, speakers, room numbers, and fee details have not been published here—please check the Contact section for official announcements.";
    suggestedAction = { label: "View Official Schedule", href: "/#schedule" };
  } else if (
    q.includes("external") ||
    q.includes("other college") ||
    q.includes("visitor") ||
    q.includes("ticket") ||
    q.includes("pass") ||
    q.includes("21") ||
    q.includes("22") ||
    q.includes("visit")
  ) {
    reply =
      "Students from external colleges are welcome exclusively on 21 January 2027 and 22 January 2027 for the Tech Gallery exhibition. External visitor tickets cannot be issued for workshops, hackathons, or any other dates. You can generate your QR-coded digital pass in the Visitor Tickets portal.";
    suggestedAction = { label: "Get Visitor Tickets", href: "/tickets" };
  } else if (
    q.includes("project") ||
    q.includes("showcase") ||
    q.includes("exhibit") ||
    q.includes("submit") ||
    q.includes("register") ||
    q.includes("team")
  ) {
    reply =
      "To showcase your innovation in the Tech Gallery, open the Project Registration portal. First register your participant profile, then submit your project details, technologies, optional thumbnail, and team members. Once reviewed and approved by the LJCCA & AiRA Lab organizing team, you will receive confirmation for your showcase date.";
    suggestedAction = { label: "Register Your Project", href: "/register-project" };
  } else if (
    q.includes("schedule") ||
    q.includes("day") ||
    q.includes("workshop") ||
    q.includes("hackathon") ||
    q.includes("bhavesh") ||
    q.includes("thakkar") ||
    q.includes("parent") ||
    q.includes("winner")
  ) {
    const summary = events
      .map((e) => `${e.displayDate}: ${e.title} (${e.accessLabel})`)
      .join(" | ");
    reply = `Here is the verified 7-day TECH WIZARD 2027 schedule: ${summary}. Remember: external college visitors may attend only on 21 & 22 January 2027.`;
    suggestedAction = { label: "Explore 7-Day Timeline", href: "/#schedule" };
  } else if (
    q.includes("where") ||
    q.includes("venue") ||
    q.includes("location") ||
    q.includes("ljcca") ||
    q.includes("aira") ||
    q.includes("organizer") ||
    q.includes("host")
  ) {
    reply = `TECH WIZARD 2027 is hosted & organized by LJ College of Computer Application (LJCCA) and AiRA Lab at ${settingsLocation}, running from 18 January 2027 through 24 January 2027.`;
    suggestedAction = { label: "About Tech Wizard", href: "/#about" };
  } else if (
    q.includes("house") ||
    q.includes("sort") ||
    q.includes("hello") ||
    q.includes("hi") ||
    q.includes("who are you")
  ) {
    reply =
      "Welcome to TECH WIZARD 2027 — Where Imagination Meets Innovation! Hosted & organized by LJCCA and AiRA Lab. Whether you seek to showcase a visionary project or obtain a Tech Gallery visitor pass for 21 or 22 January 2027, ask me anything about our verified event schedule or registration paths.";
    suggestedAction = { label: "Enter Tech Gallery", href: "/#tech-gallery" };
  } else {
    reply =
      "TECH WIZARD 2027 takes place from 18 to 24 January 2027, hosted & organized by LJ College of Computer Application (LJCCA) and AiRA Lab. Workshops and hackathons on 18, 19, 20, and 23 January are for LJCCA students only; Tech Gallery on 21 & 22 January welcomes both LJCCA and external college students; and 24 January features the Parents Workshop & Winner Announcements. Ask me about project submission, visitor passes, or the schedule!";
    suggestedAction = { label: "Explore the Event", href: "/#about" };
  }

  return NextResponse.json({
    reply,
    suggestedAction,
    verifiedOnly: true,
  });
}
