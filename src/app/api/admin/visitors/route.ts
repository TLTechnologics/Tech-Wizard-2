import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { Prisma } from "@/generated/prisma/client";

export const dynamic = "force-dynamic";

function csvCell(value: unknown): string {
  const str = String(value ?? "").replaceAll('"', '""');
  return `"${str}"`;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("mode")?.trim();
  const format = searchParams.get("format")?.trim();

  // Check-in staff can perform manual lookup; full lists and CSV exports require visitors.view / visitors.export
  const requiredPerm =
    format === "csv"
      ? "visitors.export"
      : mode === "lookup"
        ? "visitors.lookup"
        : "visitors.view";

  const { errorResponse } = await requireAdminApi(requiredPerm);
  if (errorResponse) return errorResponse;

  const search = searchParams.get("search")?.trim() || "";
  const visitDate = searchParams.get("visitDate")?.trim() || "";
  const checkedInFilter = searchParams.get("checkedIn")?.trim() || "";
  const page = Math.max(1, Number(searchParams.get("page") || "1") || 1);
  const limit = Math.min(100, Math.max(5, Number(searchParams.get("limit") || "20") || 20));

  const where: Prisma.TicketWhereInput = {};

  if (visitDate) {
    where.visitDate = visitDate;
  }

  if (checkedInFilter === "yes") {
    where.status = "CHECKED_IN";
  } else if (checkedInFilter === "no") {
    where.status = "ACTIVE";
  }

  if (search) {
    where.OR = [
      { ticketNumber: { contains: search, mode: "insensitive" } },
      {
        visitorRegistration: {
          fullName: { contains: search, mode: "insensitive" },
        },
      },
      {
        visitorRegistration: {
          collegeName: { contains: search, mode: "insensitive" },
        },
      },
      {
        visitorRegistration: {
          email: { contains: search, mode: "insensitive" },
        },
      },
    ];
  }

  if (format === "csv") {
    const allTickets = await prisma.ticket.findMany({
      where,
      orderBy: { issuedAt: "desc" },
      include: {
        visitorRegistration: true,
        checkIn: {
          include: { checkedInBy: { select: { name: true } } },
        },
      },
    });

    const header = [
      "Ticket ID",
      "Full Name",
      "Email",
      "WhatsApp Number",
      "College Name",
      "Course / Department",
      "Semester / Year",
      "Visit Date",
      "Status",
      "Issued At",
      "Checked In At",
      "Checked In By",
    ].join(",");

    const rows = allTickets.map((t) =>
      [
        csvCell(t.ticketNumber),
        csvCell(t.visitorRegistration.fullName),
        csvCell(t.visitorRegistration.email),
        csvCell(t.visitorRegistration.whatsappNumber),
        csvCell(t.visitorRegistration.collegeName),
        csvCell(t.visitorRegistration.courseDepartment),
        csvCell(t.visitorRegistration.semesterYear),
        csvCell(t.visitDate),
        csvCell(t.status),
        csvCell(t.issuedAt.toISOString()),
        csvCell(t.checkIn?.checkedInAt.toISOString() ?? ""),
        csvCell(t.checkIn?.checkedInBy.name ?? ""),
      ].join(",")
    );

    const csv = [header, ...rows].join("\n");
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="tech-wizard-2027-visitors.csv"`,
      },
    });
  }

  const [total, tickets] = await Promise.all([
    prisma.ticket.count({ where }),
    prisma.ticket.findMany({
      where,
      orderBy: { issuedAt: "desc" },
      skip: mode === "lookup" ? 0 : (page - 1) * limit,
      take: mode === "lookup" ? 10 : limit,
      include: {
        visitorRegistration: true,
        checkIn: {
          include: { checkedInBy: { select: { name: true } } },
        },
      },
    }),
  ]);

  return NextResponse.json({
    items: tickets.map((t) => ({
      id: t.id,
      ticketNumber: t.ticketNumber,
      visitDate: t.visitDate,
      status: t.status,
      issuedAt: t.issuedAt,
      fullName: t.visitorRegistration.fullName,
      email: mode === "lookup" ? undefined : t.visitorRegistration.email,
      whatsappNumber:
        mode === "lookup" ? undefined : t.visitorRegistration.whatsappNumber,
      collegeName: t.visitorRegistration.collegeName,
      courseDepartment: t.visitorRegistration.courseDepartment,
      semesterYear: t.visitorRegistration.semesterYear,
      checkedInAt: t.checkIn?.checkedInAt ?? null,
      checkedInBy: t.checkIn?.checkedInBy.name ?? null,
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
}
