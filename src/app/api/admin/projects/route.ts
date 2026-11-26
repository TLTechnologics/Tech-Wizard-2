import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { Prisma, ProjectStatus } from "@/generated/prisma/client";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { errorResponse } = await requireAdminApi("projects.view");
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search")?.trim() || "";
  const status = searchParams.get("status")?.trim() || "";
  const category = searchParams.get("category")?.trim() || "";
  const sort = searchParams.get("sort")?.trim() || "newest";
  const page = Math.max(1, Number(searchParams.get("page") || "1") || 1);
  const limit = Math.min(50, Math.max(5, Number(searchParams.get("limit") || "15") || 15));

  const where: Prisma.ProjectWhereInput = {};

  if (
    status &&
    ["PENDING", "UNDER_REVIEW", "APPROVED", "REJECTED", "CHANGES_REQUESTED"].includes(
      status
    )
  ) {
    where.status = status as ProjectStatus;
  }

  if (category) {
    where.projectCategory = category;
  }

  if (search) {
    where.OR = [
      { referenceId: { contains: search, mode: "insensitive" } },
      { projectName: { contains: search, mode: "insensitive" } },
      { teamName: { contains: search, mode: "insensitive" } },
      { participant: { fullName: { contains: search, mode: "insensitive" } } },
      { participant: { email: { contains: search, mode: "insensitive" } } },
      { participant: { collegeName: { contains: search, mode: "insensitive" } } },
    ];
  }

  const orderBy: Prisma.ProjectOrderByWithRelationInput =
    sort === "oldest"
      ? { createdAt: "asc" }
      : sort === "name"
        ? { projectName: "asc" }
        : { createdAt: "desc" };

  const [total, items] = await Promise.all([
    prisma.project.count({ where }),
    prisma.project.findMany({
      where,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
      include: {
        participant: true,
        teamMembers: true,
        whatsappLogs: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    }),
  ]);

  return NextResponse.json({
    items: items.map((p) => ({
      id: p.id,
      referenceId: p.referenceId,
      projectName: p.projectName,
      projectCategory: p.projectCategory,
      technologiesUsed: p.technologiesUsed,
      isTeamProject: p.isTeamProject,
      teamName: p.teamName,
      teamLeader: p.teamLeader,
      teamMemberCount: p.teamMembers.length,
      status: p.status,
      approvedShowcaseDate: p.approvedShowcaseDate,
      thumbnailUrl: p.thumbnailPath
        ? `/api/files/projects/${encodeURIComponent(p.thumbnailPath)}`
        : null,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
      participant: {
        fullName: p.participant.fullName,
        email: p.participant.email,
        whatsappNumber: p.participant.whatsappNumber,
        collegeName: p.participant.collegeName,
        courseDepartment: p.participant.courseDepartment,
        semesterYear: p.participant.semesterYear,
        collegeType: p.participant.collegeType,
      },
      latestWhatsAppStatus: p.whatsappLogs[0]?.status ?? null,
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
}
