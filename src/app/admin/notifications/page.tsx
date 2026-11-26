import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminNotificationsClient } from "@/components/admin/AdminNotificationsClient";

export const dynamic = "force-dynamic";

export default async function AdminNotificationsPage() {
  const admin = await requireAdminPage("notifications.view");
  const unreadCount = await prisma.adminNotification.count({
    where: { isRead: false },
  });

  return (
    <AdminShell
      user={{
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        permissions: Array.from(admin.permissions),
      }}
      unreadNotifications={unreadCount}
      title="Notification Center"
      subtitle="Live operational alerts for submissions, visitor passes, WhatsApp errors, and check-ins"
    >
      <AdminNotificationsClient />
    </AdminShell>
  );
}
