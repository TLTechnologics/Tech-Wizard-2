import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const { errorResponse } = await requireAdminApi("notifications.view");
  if (errorResponse) return errorResponse;

  const [notifications, unreadCount] = await Promise.all([
    prisma.adminNotification.findMany({
      orderBy: { createdAt: "desc" },
      take: 40,
    }),
    prisma.adminNotification.count({ where: { isRead: false } }),
  ]);

  return NextResponse.json({ notifications, unreadCount });
}

const markSchema = z.object({
  notificationId: z.string().optional(),
  markAllRead: z.boolean().optional(),
});

export async function PATCH(request: Request) {
  const { errorResponse } = await requireAdminApi("notifications.view");
  if (errorResponse) return errorResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = markSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  if (parsed.data.markAllRead) {
    await prisma.adminNotification.updateMany({
      where: { isRead: false },
      data: { isRead: true },
    });
  } else if (parsed.data.notificationId) {
    await prisma.adminNotification.update({
      where: { id: parsed.data.notificationId },
      data: { isRead: true },
    });
  }

  const unreadCount = await prisma.adminNotification.count({
    where: { isRead: false },
  });

  return NextResponse.json({ ok: true, unreadCount });
}
