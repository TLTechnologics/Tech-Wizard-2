import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminEventsClient } from "@/components/admin/AdminEventsClient";

export const dynamic = "force-dynamic";

export default async function AdminEventsPage() {
  const admin = await requireAdminPage("events.edit");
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
      title="Event Schedule & Site Settings"
      subtitle="Manage schedule descriptions, visitor capacities, contact details, and protected access rules"
    >
      <AdminEventsClient />
    </AdminShell>
  );
}
