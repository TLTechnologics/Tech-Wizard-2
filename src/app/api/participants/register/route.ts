import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { participantRegisterSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { signParticipantDraftToken } from "@/lib/tokens";
import { getPublicSiteSettings } from "@/lib/settings";

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const limit = checkRateLimit({
    key: `participant-reg:${ip}`,
    limit: 20,
    windowMs: 10 * 60 * 1000,
  });

  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again shortly." },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      }
    );
  }

  const settings = await getPublicSiteSettings();
  if (!settings.projectRegistrationOpen) {
    return NextResponse.json(
      { error: "Project registration is currently closed by the organizer." },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = participantRegisterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please fix the validation errors.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;

  const existing = await prisma.participant.findFirst({
    where: {
      OR: [{ email: data.email }, { whatsappNumber: data.whatsappNumber }],
    },
    include: {
      projects: {
        select: { id: true, referenceId: true, status: true },
      },
    },
  });

  if (existing) {
    if (existing.projects.length > 0) {
      return NextResponse.json(
        {
          error:
            "A participant with this email or WhatsApp number has already submitted a project for TECH WIZARD 2027. Duplicate submissions are not permitted.",
          existingReferenceId: existing.projects[0]?.referenceId,
        },
        { status: 409 }
      );
    }

    // Resume unfinished Step 1 draft (0 projects submitted yet) if both match or belong to same person
    if (
      existing.email === data.email &&
      existing.whatsappNumber === data.whatsappNumber
    ) {
      const updated = await prisma.participant.update({
        where: { id: existing.id },
        data: {
          fullName: data.fullName,
          collegeName: data.collegeName,
          courseDepartment: data.courseDepartment,
          semesterYear: data.semesterYear,
          studentId: data.studentId ?? null,
          collegeType: data.collegeType,
        },
      });
      const participantDraftToken = signParticipantDraftToken(updated.id);
      return NextResponse.json({
        participantId: updated.id,
        participantDraftToken,
        participant: {
          id: updated.id,
          fullName: updated.fullName,
          email: updated.email,
          whatsappNumber: updated.whatsappNumber,
          collegeName: updated.collegeName,
          courseDepartment: updated.courseDepartment,
          semesterYear: updated.semesterYear,
          studentId: updated.studentId,
          collegeType: updated.collegeType,
        },
      });
    }

    return NextResponse.json(
      {
        error:
          "Either this email or WhatsApp number is already associated with another participant registration.",
      },
      { status: 409 }
    );
  }

  const participant = await prisma.participant.create({
    data: {
      fullName: data.fullName,
      email: data.email,
      whatsappNumber: data.whatsappNumber,
      collegeName: data.collegeName,
      courseDepartment: data.courseDepartment,
      semesterYear: data.semesterYear,
      studentId: data.studentId ?? null,
      collegeType: data.collegeType,
    },
  });

  const participantDraftToken = signParticipantDraftToken(participant.id);

  return NextResponse.json(
    {
      participantId: participant.id,
      participantDraftToken,
      participant: {
        id: participant.id,
        fullName: participant.fullName,
        email: participant.email,
        whatsappNumber: participant.whatsappNumber,
        collegeName: participant.collegeName,
        courseDepartment: participant.courseDepartment,
        semesterYear: participant.semesterYear,
        studentId: participant.studentId,
        collegeType: participant.collegeType,
      },
    },
    { status: 201 }
  );
}
