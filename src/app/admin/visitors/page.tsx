import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminVisitorsClient } from "@/components/admin/AdminVisitorsClient";

export const dynamic = "force-dynamic";

export default async function AdminVisitorsPage() {
  const admin = await requireAdminPage("visitors.view");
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
      title="Visitor Registrations & Passes"
      subtitle="External college visitor directory for Tech Gallery (21 & 22 January 2027)"
    >
      <AdminVisitorsClient canExport={admin.permissions.has("visitors.export")} />
    </AdminShell>
  );
}
