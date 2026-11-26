import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminOverviewClient } from "@/components/admin/AdminOverviewClient";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const admin = await requireAdminPage("dashboard.view");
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
      title="Event Dashboard Overview"
      subtitle="TECH WIZARD 2027 • Hosted & Organized by LJCCA and AiRA Lab"
    >
      <AdminOverviewClient />
    </AdminShell>
  );
}
