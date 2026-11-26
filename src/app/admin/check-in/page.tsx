import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminCheckInClient } from "@/components/admin/AdminCheckInClient";

export const dynamic = "force-dynamic";

export default async function AdminCheckInPage() {
  const admin = await requireAdminPage("checkin.scan");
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
      title="QR Gate Check-In Scanner"
      subtitle="Verify encrypted Tech Gallery visitor passes and prevent duplicate entries"
    >
      <AdminCheckInClient />
    </AdminShell>
  );
}
