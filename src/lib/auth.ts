import { cache } from "react";
import { unstable_cache } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { AdminRole } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { generateOpaqueToken, hashSessionToken } from "@/lib/crypto";
import { ROLE_PERMISSIONS, type PermissionKey } from "@/lib/constants";

export const SESSION_COOKIE_NAME = "tw27_admin_session";
const SESSION_TTL_HOURS = 12;

export interface AuthenticatedAdmin {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  permissions: Set<string>;
  sessionId: string;
}

export function getDefaultPermissionsForRole(role: AdminRole): string[] {
  return [...ROLE_PERMISSIONS[role]];
}

export async function createAdminSession(adminUserId: string): Promise<{
  rawToken: string;
  expiresAt: Date;
}> {
  const rawToken = generateOpaqueToken(32);
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_HOURS * 60 * 60 * 1000);
  const reqHeaders = await headers();
  const ipAddress =
    reqHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    reqHeaders.get("x-real-ip") ??
    null;
  const userAgent = reqHeaders.get("user-agent")?.slice(0, 300) ?? null;

  await prisma.$transaction([
    prisma.adminSession.create({
      data: {
        tokenHash,
        adminUserId,
        ipAddress,
        userAgent,
        expiresAt,
      },
    }),
    prisma.adminUser.update({
      where: { id: adminUserId },
      data: { lastLoginAt: new Date() },
    }),
  ]);

  return { rawToken, expiresAt };
}

export async function setSessionCookie(rawToken: string, expiresAt: Date) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

const getRolePermissionOverrides = unstable_cache(
  async (role: AdminRole) => {
    return prisma.staffPermission.findMany({
      where: { role, adminUserId: null },
      select: { permissionKey: true, isGranted: true },
    });
  },
  ["role-permission-overrides"],
  { revalidate: 60, tags: ["role-permissions"] }
);

export const getCurrentAdmin = cache(
  async (): Promise<AuthenticatedAdmin | null> => {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!rawToken) return null;

    const tokenHash = hashSessionToken(rawToken);
    const session = await prisma.adminSession.findUnique({
      where: { tokenHash },
      include: {
        adminUser: {
          include: {
            permissions: true,
          },
        },
      },
    });

    if (
      !session ||
      session.revokedAt !== null ||
      session.expiresAt <= new Date() ||
      !session.adminUser.isActive
    ) {
      return null;
    }

    const roleDefaults = getDefaultPermissionsForRole(session.adminUser.role);
    const permSet = new Set<string>(roleDefaults);

    // Apply cached role-level overrides from StaffPermission if configured
    const roleOverrides = await getRolePermissionOverrides(
      session.adminUser.role
    );
    for (const override of roleOverrides) {
      if (override.isGranted) permSet.add(override.permissionKey);
      else permSet.delete(override.permissionKey);
    }

    // Apply per-user overrides
    for (const userPerm of session.adminUser.permissions) {
      if (userPerm.isGranted) permSet.add(userPerm.permissionKey);
      else permSet.delete(userPerm.permissionKey);
    }

    return {
      id: session.adminUser.id,
      name: session.adminUser.name,
      email: session.adminUser.email,
      role: session.adminUser.role,
      permissions: permSet,
      sessionId: session.id,
    };
  }
);

export async function requireAdminApi(
  requiredPermission?: PermissionKey
): Promise<
  | { admin: AuthenticatedAdmin; errorResponse: null }
  | { admin: null; errorResponse: NextResponse }
> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return {
      admin: null,
      errorResponse: NextResponse.json(
        { error: "Authentication required. Please log in as authorized staff." },
        { status: 401 }
      ),
    };
  }

  if (requiredPermission && !admin.permissions.has(requiredPermission)) {
    return {
      admin: null,
      errorResponse: NextResponse.json(
        {
          error: `Forbidden: role ${admin.role} lacks permission '${requiredPermission}'.`,
        },
        { status: 403 }
      ),
    };
  }

  return { admin, errorResponse: null };
}

export async function requireAdminPage(
  requiredPermission?: PermissionKey
): Promise<AuthenticatedAdmin> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }
  if (requiredPermission && !admin.permissions.has(requiredPermission)) {
    redirect("/admin?forbidden=1");
  }
  return admin;
}

export async function getAdminPageContext(
  requiredPermission?: PermissionKey
): Promise<{ admin: AuthenticatedAdmin; unreadCount: number }> {
  const [admin, unreadCount] = await Promise.all([
    getCurrentAdmin(),
    prisma.adminNotification.count({ where: { isRead: false } }),
  ]);
  if (!admin) {
    redirect("/admin/login");
  }
  if (requiredPermission && !admin.permissions.has(requiredPermission)) {
    redirect("/admin?forbidden=1");
  }
  return { admin, unreadCount };
}

export async function revokeCurrentSession() {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (rawToken) {
    const tokenHash = hashSessionToken(rawToken);
    await prisma.adminSession.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
  await clearSessionCookie();
}
