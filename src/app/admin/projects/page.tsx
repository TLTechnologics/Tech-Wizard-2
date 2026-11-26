import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminProjectsClient } from "@/components/admin/AdminProjectsClient";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  const admin = await requireAdminPage("projects.view");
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
      title="Project Submissions"
      subtitle="Review student project applications, manage approvals, and track WhatsApp notifications"
    >
      <AdminProjectsClient canApprove={admin.permissions.has("projects.approve")} />
    </AdminShell>
  );
}
