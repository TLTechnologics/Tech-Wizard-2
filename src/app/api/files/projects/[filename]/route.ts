import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentAdmin } from "@/lib/auth";
import { verifyTrackingToken } from "@/lib/crypto";
import { readProjectThumbnail } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  const decodedFilename = decodeURIComponent(filename);

  const admin = await getCurrentAdmin();
  let authorized = Boolean(admin && admin.permissions.has("projects.view"));

  if (!authorized) {
    const { searchParams } = new URL(request.url);
    const referenceId = searchParams.get("referenceId")?.trim().toUpperCase();
    const token = searchParams.get("token")?.trim();
    const email = searchParams.get("email")?.trim().toLowerCase();

    if (referenceId && (token || email)) {
      const project = await prisma.project.findUnique({
        where: { referenceId },
        include: { participant: { select: { email: true } } },
      });

      if (project && project.thumbnailPath === decodedFilename) {
        const tokenOk = token
          ? verifyTrackingToken(
              project.referenceId,
              token,
              project.trackingTokenHash
            )
          : false;
        const emailOk = email
          ? project.participant.email.toLowerCase() === email
          : false;
        authorized = tokenOk || emailOk;
      }
    }
  }

  if (!authorized) {
    return NextResponse.json({ error: "Unauthorized file access." }, { status: 403 });
  }

  const fileData = await readProjectThumbnail(decodedFilename);
  if (!fileData) {
    return NextResponse.json({ error: "File not found." }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(fileData.buffer), {
    status: 200,
    headers: {
      "Content-Type": fileData.contentType,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, max-age=3600",
    },
  });
}
