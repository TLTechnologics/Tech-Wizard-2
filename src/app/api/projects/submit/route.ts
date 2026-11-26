import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { projectSubmissionSchema, MAX_UPLOAD_BYTES } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  generateOpaqueToken,
  generateProjectReferenceId,
  signTrackingToken,
} from "@/lib/crypto";
import { verifyParticipantDraftToken } from "@/lib/tokens";
import { saveProjectThumbnail } from "@/lib/storage";
import { getPublicSiteSettings } from "@/lib/settings";

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const limit = checkRateLimit({
    key: `project-submit:${ip}`,
    limit: 12,
    windowMs: 10 * 60 * 1000,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many submission attempts. Please wait a few minutes." },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      }
    );
  }

  const settings = await getPublicSiteSettings();
  if (!settings.projectRegistrationOpen) {
    return NextResponse.json(
      { error: "Project registration is currently closed." },
      { status: 403 }
    );
  }

  const contentType = request.headers.get("content-type") || "";
  let rawPayload: Record<string, unknown> = {};
  let draftToken = "";
  let thumbnailFile: File | null = null;

  try {
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const payloadStr = formData.get("payload");
      if (typeof payloadStr !== "string") {
        return NextResponse.json(
          { error: "Missing project payload in multipart form." },
          { status: 400 }
        );
      }
      rawPayload = JSON.parse(payloadStr) as Record<string, unknown>;
      const tokenVal = formData.get("participantDraftToken");
      draftToken = typeof tokenVal === "string" ? tokenVal : "";
      const file = formData.get("thumbnail");
      if (file instanceof File && file.size > 0) {
        thumbnailFile = file;
      }
    } else {
      const json = (await request.json()) as Record<string, unknown>;
      draftToken =
        typeof json.participantDraftToken === "string"
          ? json.participantDraftToken
          : "";
      rawPayload = json;
    }
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const parsed = projectSubmissionSchema.safeParse(rawPayload);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please fix the project submission validation errors.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;

  if (!verifyParticipantDraftToken(draftToken, data.participantId)) {
    return NextResponse.json(
      {
        error:
          "Participant registration session expired or invalid. Please verify Step 1 details first.",
      },
      { status: 401 }
    );
  }

  const participant = await prisma.participant.findUnique({
    where: { id: data.participantId },
    include: { projects: { select: { id: true, referenceId: true } } },
  });

  if (!participant) {
    return NextResponse.json(
      { error: "Participant record not found." },
      { status: 404 }
    );
  }

  if (participant.projects.length > 0) {
    return NextResponse.json(
      {
        error:
          "A project has already been submitted under this participant registration.",
        existingReferenceId: participant.projects[0]?.referenceId,
      },
      { status: 409 }
    );
  }

  let thumbnailPath: string | null = null;
  let thumbnailMime: string | null = null;

  if (thumbnailFile) {
    if (thumbnailFile.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "Project thumbnail must be 5 MB or smaller." },
        { status: 400 }
      );
    }
    const arrayBuffer = await thumbnailFile.arrayBuffer();
    const saved = await saveProjectThumbnail(Buffer.from(arrayBuffer));
    if (!saved.ok) {
      return NextResponse.json({ error: saved.error }, { status: 400 });
    }
    thumbnailPath = saved.storedFilename;
    thumbnailMime = saved.mime;
  }

  const trackingToken = generateOpaqueToken(18);
  let referenceId = generateProjectReferenceId();

  // Ensure referenceId uniqueness
  for (let i = 0; i < 4; i++) {
    const exists = await prisma.project.findUnique({
      where: { referenceId },
      select: { id: true },
    });
    if (!exists) break;
    referenceId = generateProjectReferenceId();
  }

  const trackingTokenHash = signTrackingToken(referenceId, trackingToken);

  const created = await prisma.$transaction(async (tx) => {
    const project = await tx.project.create({
      data: {
        referenceId,
        trackingTokenHash,
        participantId: participant.id,
        projectName: data.projectName,
        projectDescription: data.projectDescription,
        projectCategory: data.projectCategory,
        technologiesUsed: data.technologiesUsed,
        isTeamProject: data.isTeamProject,
        teamName: data.isTeamProject ? data.teamName ?? null : null,
        teamLeader: data.isTeamProject ? data.teamLeader ?? null : null,
        thumbnailPath,
        thumbnailMime,
        demoUrl: data.demoUrl ?? null,
        githubUrl: data.githubUrl ?? null,
        additionalNotes: data.additionalNotes ?? null,
        status: "PENDING",
        teamMembers: {
          create: data.isTeamProject
            ? data.teamMembers.map((m) => ({
                fullName: m.fullName,
                email: m.email,
                whatsappNumber: m.whatsappNumber ?? null,
                collegeName: m.collegeName ?? null,
                courseDepartment: m.courseDepartment ?? null,
                semesterYear: m.semesterYear ?? null,
                roleInTeam: m.roleInTeam ?? null,
              }))
            : [],
        },
        approvalHistories: {
          create: {
            previousStatus: "PENDING",
            newStatus: "PENDING",
            publicFeedback:
              "Project submission received and queued for organizer review.",
          },
        },
      },
      include: {
        participant: true,
        teamMembers: true,
      },
    });

    await tx.adminNotification.create({
      data: {
        type: "NEW_SUBMISSION",
        title: `New Project Submission: ${project.projectName}`,
        message: `${participant.fullName} (${participant.collegeName}) submitted '${project.projectName}' (${project.referenceId}).`,
        linkUrl: `/admin/projects?search=${encodeURIComponent(project.referenceId)}`,
        metadata: {
          projectId: project.id,
          referenceId: project.referenceId,
        },
      },
    });

    return project;
  });

  return NextResponse.json(
    {
      referenceId: created.referenceId,
      trackingToken,
      status: created.status,
      project: {
        id: created.id,
        referenceId: created.referenceId,
        projectName: created.projectName,
        projectCategory: created.projectCategory,
        technologiesUsed: created.technologiesUsed,
        isTeamProject: created.isTeamProject,
        teamName: created.teamName,
        teamLeader: created.teamLeader,
        teamMembers: created.teamMembers,
        status: created.status,
        hasThumbnail: Boolean(created.thumbnailPath),
        thumbnailUrl: created.thumbnailPath
          ? `/api/files/projects/${encodeURIComponent(created.thumbnailPath)}?referenceId=${encodeURIComponent(created.referenceId)}&token=${encodeURIComponent(trackingToken)}`
          : null,
        createdAt: created.createdAt,
      },
      participant: {
        fullName: created.participant.fullName,
        email: created.participant.email,
        collegeName: created.participant.collegeName,
        collegeType: created.participant.collegeType,
      },
    },
    { status: 201 }
  );
}
