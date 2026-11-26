import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { projectDecisionSchema } from "@/lib/validation";
import {
  buildManualWhatsAppUrl,
  sendProjectApprovalWhatsApp,
} from "@/lib/whatsapp";
import { buildProjectApprovalWhatsAppMessage } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdminApi("projects.view");
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      participant: true,
      teamMembers: true,
      approvalHistories: {
        orderBy: { createdAt: "desc" },
        include: {
          adminUser: {
            select: { id: true, name: true, email: true, role: true },
          },
        },
      },
      whatsappLogs: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!project) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  const previewDate = project.approvedShowcaseDate || "2027-01-21";
  const manualMessage = buildProjectApprovalWhatsAppMessage({
    participantName: project.participant.fullName,
    projectName: project.projectName,
    approvedShowcaseDate: previewDate,
  });

  return NextResponse.json({
    project: {
      ...project,
      thumbnailUrl: project.thumbnailPath
        ? `/api/files/projects/${encodeURIComponent(project.thumbnailPath)}`
        : null,
      manualWhatsAppUrl: buildManualWhatsAppUrl(
        project.participant.whatsappNumber,
        manualMessage
      ),
      manualWhatsAppText: manualMessage,
    },
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { admin, errorResponse } = await requireAdminApi("projects.approve");
  if (errorResponse) return errorResponse;

  const { id } = await context.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = projectDecisionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid project decision payload.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;

  // Enforce Tech Gallery showcase dates when approving
  if (
    data.status === "APPROVED" &&
    data.approvedShowcaseDate &&
    !["2027-01-21", "2027-01-22", "2027-01-21 & 2027-01-22"].includes(
      data.approvedShowcaseDate
    )
  ) {
    return NextResponse.json(
      {
        error:
          "Approved showcase date must be 2027-01-21, 2027-01-22, or 2027-01-21 & 2027-01-22.",
      },
      { status: 400 }
    );
  }

  const existing = await prisma.project.findUnique({
    where: { id },
    include: { participant: true },
  });

  if (!existing) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  let publicFeedback = "";
  if (data.status === "APPROVED") {
    publicFeedback = `Approved for Tech Gallery showcase on ${data.approvedShowcaseDate}.`;
  } else if (data.status === "REJECTED") {
    publicFeedback = data.rejectionReason || "Submission not selected.";
  } else if (data.status === "CHANGES_REQUESTED") {
    publicFeedback = data.changeRequestNote || "Changes requested.";
  } else {
    publicFeedback = "Submission is currently under review by the organizing committee.";
  }

  const updatedProject = await prisma.$transaction(async (tx) => {
    const updated = await tx.project.update({
      where: { id: existing.id },
      data: {
        status: data.status,
        approvedShowcaseDate:
          data.status === "APPROVED" ? data.approvedShowcaseDate : existing.approvedShowcaseDate,
        internalNotes:
          data.internalNotes !== undefined
            ? data.internalNotes
            : existing.internalNotes,
        rejectionReason:
          data.status === "REJECTED" ? data.rejectionReason ?? null : null,
        changeRequestNote:
          data.status === "CHANGES_REQUESTED"
            ? data.changeRequestNote ?? null
            : null,
      },
      include: { participant: true },
    });

    await tx.projectApprovalHistory.create({
      data: {
        projectId: existing.id,
        adminUserId: admin.id,
        previousStatus: existing.status,
        newStatus: data.status,
        internalNote: data.internalNotes ?? null,
        publicFeedback,
        approvedShowcaseDate:
          data.status === "APPROVED" ? data.approvedShowcaseDate ?? null : null,
      },
    });

    return updated;
  });

  // Trigger WhatsApp confirmation ONLY on approval — NEVER roll back approval if WhatsApp fails
  let whatsappResult = null;
  if (data.status === "APPROVED" && data.approvedShowcaseDate) {
    whatsappResult = await sendProjectApprovalWhatsApp({
      projectId: updatedProject.id,
      participantName: updatedProject.participant.fullName,
      whatsappNumber: updatedProject.participant.whatsappNumber,
      projectName: updatedProject.projectName,
      approvedShowcaseDate: data.approvedShowcaseDate,
    });
  }

  return NextResponse.json({
    project: updatedProject,
    whatsappResult,
  });
}
