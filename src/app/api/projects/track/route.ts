import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyTrackingToken } from "@/lib/crypto";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { z } from "zod";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const ip = getClientIp(request.headers);
  const limit = checkRateLimit({
    key: `project-track:${ip}`,
    limit: 30,
    windowMs: 10 * 60 * 1000,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many tracking requests. Please try again later." },
      { status: 429 }
    );
  }

  const { searchParams } = new URL(request.url);
  const referenceId = searchParams.get("referenceId")?.trim().toUpperCase();
  const token = searchParams.get("token")?.trim();
  const email = searchParams.get("email")?.trim().toLowerCase();

  if (!referenceId || (!token && !email)) {
    return NextResponse.json(
      {
        error:
          "Provide your Reference ID along with either your Tracking Token or registered Email.",
      },
      { status: 400 }
    );
  }

  const project = await prisma.project.findUnique({
    where: { referenceId },
    include: {
      participant: true,
      teamMembers: true,
      approvalHistories: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          previousStatus: true,
          newStatus: true,
          publicFeedback: true,
          approvedShowcaseDate: true,
          createdAt: true,
        },
      },
    },
  });

  if (!project) {
    return NextResponse.json(
      { error: "No matching project submission found for the provided credentials." },
      { status: 404 }
    );
  }

  const tokenMatches = token
    ? verifyTrackingToken(project.referenceId, token, project.trackingTokenHash)
    : false;
  const emailMatches = email
    ? project.participant.email.toLowerCase() === email
    : false;

  if (!tokenMatches && !emailMatches) {
    return NextResponse.json(
      { error: "No matching project submission found for the provided credentials." },
      { status: 404 }
    );
  }

  const fileAuthQuery = tokenMatches
    ? `referenceId=${encodeURIComponent(project.referenceId)}&token=${encodeURIComponent(token!)}`
    : `referenceId=${encodeURIComponent(project.referenceId)}&email=${encodeURIComponent(email!)}`;

  return NextResponse.json({
    project: {
      referenceId: project.referenceId,
      projectName: project.projectName,
      projectDescription: project.projectDescription,
      projectCategory: project.projectCategory,
      technologiesUsed: project.technologiesUsed,
      isTeamProject: project.isTeamProject,
      teamName: project.teamName,
      teamLeader: project.teamLeader,
      demoUrl: project.demoUrl,
      githubUrl: project.githubUrl,
      additionalNotes: project.additionalNotes,
      status: project.status,
      approvedShowcaseDate: project.approvedShowcaseDate,
      rejectionReason: project.rejectionReason,
      changeRequestNote: project.changeRequestNote,
      thumbnailUrl: project.thumbnailPath
        ? `/api/files/projects/${encodeURIComponent(project.thumbnailPath)}?${fileAuthQuery}`
        : null,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
      participant: {
        fullName: project.participant.fullName,
        collegeName: project.participant.collegeName,
        courseDepartment: project.participant.courseDepartment,
        semesterYear: project.participant.semesterYear,
        collegeType: project.participant.collegeType,
      },
      teamMembers: project.teamMembers.map((m) => ({
        id: m.id,
        fullName: m.fullName,
        roleInTeam: m.roleInTeam,
        collegeName: m.collegeName,
      })),
      history: project.approvalHistories,
    },
  });
}

const resubmitSchema = z.object({
  referenceId: z.string().trim().min(5),
  token: z.string().trim().optional(),
  email: z.string().trim().toLowerCase().email().optional(),
  projectName: z.string().trim().min(3).max(160),
  projectDescription: z.string().trim().min(20).max(4000),
  demoUrl: z.string().trim().url().optional().or(z.literal("")),
  githubUrl: z.string().trim().url().optional().or(z.literal("")),
  additionalNotes: z.string().trim().max(1500).optional(),
});

export async function PATCH(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = resubmitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid resubmission details",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const project = await prisma.project.findUnique({
    where: { referenceId: data.referenceId.toUpperCase() },
    include: { participant: true },
  });

  if (!project) {
    return NextResponse.json({ error: "Submission not found." }, { status: 404 });
  }

  const tokenMatches = data.token
    ? verifyTrackingToken(project.referenceId, data.token, project.trackingTokenHash)
    : false;
  const emailMatches = data.email
    ? project.participant.email.toLowerCase() === data.email
    : false;

  if (!tokenMatches && !emailMatches) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
  }

  if (project.status !== "CHANGES_REQUESTED") {
    return NextResponse.json(
      {
        error:
          "Updates are only permitted when the submission status is 'CHANGES_REQUESTED'.",
      },
      { status: 409 }
    );
  }

  const updated = await prisma.$transaction(async (tx) => {
    const p = await tx.project.update({
      where: { id: project.id },
      data: {
        projectName: data.projectName,
        projectDescription: data.projectDescription,
        demoUrl: data.demoUrl || null,
        githubUrl: data.githubUrl || null,
        additionalNotes: data.additionalNotes || null,
        status: "PENDING",
        changeRequestNote: null,
      },
    });

    await tx.projectApprovalHistory.create({
      data: {
        projectId: project.id,
        previousStatus: "CHANGES_REQUESTED",
        newStatus: "PENDING",
        publicFeedback: "Participant updated project details and resubmitted for review.",
      },
    });

    await tx.adminNotification.create({
      data: {
        type: "PENDING_APPROVAL",
        title: `Resubmitted Project: ${p.projectName}`,
        message: `${project.participant.fullName} updated '${p.projectName}' (${p.referenceId}) after requested changes.`,
        linkUrl: `/admin/projects?search=${encodeURIComponent(p.referenceId)}`,
      },
    });

    return p;
  });

  return NextResponse.json({
    ok: true,
    status: updated.status,
    referenceId: updated.referenceId,
  });
}
