import { prisma } from "@/lib/prisma";
import { ALLOWED_EXTERNAL_VISITOR_DATES } from "@/lib/constants";

export interface VisitorDateValidationResult {
  allowed: boolean;
  reason?: string;
  statusCode?: number;
  event?: {
    id: string;
    eventDate: string;
    displayDate: string;
    title: string;
    capacity: number;
    issuedTickets: number;
  };
}

/**
 * Multi-layer business logic validation enforcing that external visitors
 * may register and receive tickets ONLY for authorized Tech Gallery dates
 * (21 January and 22 January 2027 by default).
 */
export async function validateExternalVisitorDate(
  preferredVisitDate: string
): Promise<VisitorDateValidationResult> {
  const event = await prisma.eventSchedule.findUnique({
    where: { eventDate: preferredVisitDate },
    include: { accessRules: true },
  });

  if (!event) {
    return {
      allowed: false,
      statusCode: 400,
      reason:
        "Selected date is not part of the official TECH WIZARD 2027 schedule (18–24 January 2027).",
    };
  }

  const ruleAllowsExternal =
    event.accessRules.length > 0
      ? event.accessRules.every((r) => r.allowExternalVisitors)
      : (ALLOWED_EXTERNAL_VISITOR_DATES as readonly string[]).includes(
          preferredVisitDate
        );

  if (
    !event.isExternalAllowed ||
    event.accessCategory !== "LJCCA_AND_EXTERNAL" ||
    !ruleAllowsExternal
  ) {
    return {
      allowed: false,
      statusCode: 403,
      reason:
        "External college students can visit exclusively on 21 January and 22 January 2027 (Tech Gallery). Registration for other dates is prohibited.",
    };
  }

  if (!event.registrationOpen) {
    return {
      allowed: false,
      statusCode: 409,
      reason: `Visitor registration for ${event.displayDate} is currently closed by the organizer.`,
    };
  }

  const issuedTickets = await prisma.ticket.count({
    where: {
      visitDate: preferredVisitDate,
      status: { not: "CANCELLED" },
    },
  });

  if (issuedTickets >= event.capacity) {
    return {
      allowed: false,
      statusCode: 409,
      reason: `Visitor capacity (${event.capacity}) for ${event.displayDate} has been reached.`,
    };
  }

  return {
    allowed: true,
    event: {
      id: event.id,
      eventDate: event.eventDate,
      displayDate: event.displayDate,
      title: event.title,
      capacity: event.capacity,
      issuedTickets,
    },
  };
}
