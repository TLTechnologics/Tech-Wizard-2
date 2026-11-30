import { getAdminPageContext } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminStaffClient } from "@/components/admin/AdminStaffClient";

export const dynamic = "force-dynamic";

export default async function AdminStaffPage() {
  const { admin, unreadCount } = await getAdminPageContext("staff.manage");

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
      title="Staff & Role Permissions"
      subtitle="Manage Super Admin, Event Admin, and Check-In Staff accounts"
    >
      <AdminStaffClient />
    </AdminShell>
  );
}
