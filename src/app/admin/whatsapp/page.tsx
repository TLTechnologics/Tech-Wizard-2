import { getAdminPageContext } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminWhatsAppClient } from "@/components/admin/AdminWhatsAppClient";

export const dynamic = "force-dynamic";

export default async function AdminWhatsAppPage() {
  const { admin, unreadCount } = await getAdminPageContext("whatsapp.view");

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
