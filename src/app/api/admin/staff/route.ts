import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { staffCreateSchema } from "@/lib/validation";
import { hashPassword } from "@/lib/crypto";

export const dynamic = "force-dynamic";

export async function GET() {
  const { errorResponse } = await requireAdminApi("staff.manage");
  if (errorResponse) return errorResponse;

  const staff = await prisma.adminUser.findMany({
    orderBy: [{ role: "asc" }, { createdAt: "desc" }],
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      lastLoginAt: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ staff });
}

export async function POST(request: Request) {
  const { admin, errorResponse } = await requireAdminApi("staff.manage");
  if (errorResponse) return errorResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = staffCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid staff details.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const existing = await prisma.adminUser.findUnique({
    where: { email: parsed.data.email },
  });
  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists." },
      { status: 409 }
    );
  }

  const created = await prisma.adminUser.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash: hashPassword(parsed.data.password),
      role: parsed.data.role,
      isActive: true,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });

  await prisma.adminNotification.create({
    data: {
      type: "SYSTEM",
      title: `Staff Account Created: ${created.name}`,
      message: `${admin.name} added ${created.name} (${created.email}) with role ${created.role}.`,
      linkUrl: "/admin/staff",
    },
  });

  return NextResponse.json({ staffMember: created }, { status: 201 });
}
