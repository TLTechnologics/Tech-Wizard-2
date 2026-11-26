import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { hashPassword } from "@/lib/crypto";

const updateStaffSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  role: z.enum(["SUPER_ADMIN", "EVENT_ADMIN", "CHECKIN_STAFF"]).optional(),
  isActive: z.boolean().optional(),
  password: z.string().min(10).max(128).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { admin, errorResponse } = await requireAdminApi("staff.manage");
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = updateStaffSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid staff update fields." },
      { status: 400 }
    );
  }

  const target = await prisma.adminUser.findUnique({ where: { id } });
  if (!target) {
    return NextResponse.json({ error: "Staff user not found." }, { status: 404 });
  }

  // Protect against removing or disabling the last active Super Admin
  const willLoseSuperAdmin =
    target.role === "SUPER_ADMIN" &&
    ((parsed.data.role && parsed.data.role !== "SUPER_ADMIN") ||
      parsed.data.isActive === false);

  if (willLoseSuperAdmin) {
    const activeSuperAdmins = await prisma.adminUser.count({
      where: { role: "SUPER_ADMIN", isActive: true },
    });
    if (activeSuperAdmins <= 1) {
      return NextResponse.json(
        {
          error:
            "Cannot demote or deactivate the only active Super Admin account.",
        },
        { status: 409 }
      );
    }
  }

  const updated = await prisma.$transaction(async (tx) => {
    const user = await tx.adminUser.update({
      where: { id },
      data: {
        name: parsed.data.name ?? target.name,
        role: parsed.data.role ?? target.role,
        isActive: parsed.data.isActive ?? target.isActive,
        passwordHash: parsed.data.password
          ? hashPassword(parsed.data.password)
          : target.passwordHash,
      },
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

    // If deactivated or password/role changed, revoke active sessions for security
    if (
      parsed.data.isActive === false ||
      parsed.data.role !== undefined ||
      parsed.data.password !== undefined
    ) {
      await tx.adminSession.updateMany({
        where: { adminUserId: id, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }

    return user;
  });

  if (id === admin.id && parsed.data.isActive === false) {
    return NextResponse.json({ staffMember: updated, selfDeactivated: true });
  }

  return NextResponse.json({ staffMember: updated });
}
