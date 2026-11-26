import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminWhatsAppClient } from "@/components/admin/AdminWhatsAppClient";

export const dynamic = "force-dynamic";

export default async function AdminWhatsAppPage() {
  const admin = await requireAdminPage("whatsapp.view");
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
      title="WhatsApp Delivery & Retries"
      subtitle="Monitor Meta Business Cloud API messages, retry failures, or dispatch manual confirmations"
    >
      <AdminWhatsAppClient />
    </AdminShell>
  );
}
