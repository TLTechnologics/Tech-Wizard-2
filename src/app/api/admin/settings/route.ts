import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const { errorResponse } = await requireAdminApi("events.edit");
  if (errorResponse) return errorResponse;

  const settings = await prisma.systemSetting.findMany({
    orderBy: { key: "asc" },
  });

  return NextResponse.json({ settings });
}

const patchSettingsSchema = z.object({
  updates: z.array(
    z.object({
      key: z.string().trim().min(2).max(100),
      value: z.string().trim().max(2000),
    })
  ),
});

export async function PATCH(request: Request) {
  const { admin, errorResponse } = await requireAdminApi("events.edit");
  if (errorResponse) return errorResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = patchSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid settings update payload." },
      { status: 400 }
    );
  }

  const allowedKeys = new Set([
    "event_location",
    "contact_email",
    "contact_phone",
    "social_instagram",
    "social_linkedin",
    "social_github",
    "social_website",
    "project_registration_open",
    "visitor_registration_open",
    "tech_gallery_subtitle",
  ]);

  const sanitized = parsed.data.updates.filter((u) => allowedKeys.has(u.key));
  if (sanitized.length === 0) {
    return NextResponse.json(
      { error: "No valid configurable settings keys supplied." },
      { status: 400 }
    );
  }

  await prisma.$transaction(
    sanitized.map((item) =>
      prisma.systemSetting.upsert({
        where: { key: item.key },
        update: {
          value: item.value,
          updatedById: admin.id,
        },
        create: {
          key: item.key,
          value: item.value,
          category: "SYSTEM",
          updatedById: admin.id,
        },
      })
    )
  );

  revalidateTag("public-settings", "max");

  const settings = await prisma.systemSetting.findMany({
    orderBy: { key: "asc" },
  });

  return NextResponse.json({ settings });
}
