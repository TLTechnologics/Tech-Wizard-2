"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";

interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  linkUrl: string | null;
  isRead: boolean;
  createdAt: string;
}

export function AdminNotificationsClient() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/notifications");
      const data = (await res.json()) as { notifications?: NotificationItem[] };
      setItems(data.notifications ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const markAllRead = async () => {
    await fetch("/api/admin/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAllRead: true }),
    });
    await load();
  };

  const markOneRead = async (id: string) => {
    await fetch("/api/admin/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notificationId: id }),
    });
    await load();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#0F172A] px-4 py-3">
        <span className="text-xs text-slate-400">
          {items.filter((i) => !i.isRead).length} unread alerts
        </span>
        <button
          type="button"
          onClick={() => void markAllRead()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-[#D6AD60] hover:bg-slate-800"
        >
          <CheckCheck className="h-3.5 w-3.5" />
          Mark All Read
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-slate-400">Loading notifications...</p>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-[#0F172A] p-8 text-center text-sm text-slate-400">
          No notifications recorded yet.
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((n) => (
            <div
              key={n.id}
              className={`flex flex-wrap items-start justify-between gap-3 rounded-xl border p-4 ${
                n.isRead
                  ? "border-slate-800 bg-[#0F172A]/70 opacity-75"
                  : "border-[#D6AD60]/40 bg-[#0F172A]"
              }`}
            >
              <div className="flex items-start gap-3">
                <Bell
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    n.type === "WHATSAPP_FAILURE"
                      ? "text-rose-400"
                      : "text-[#D6AD60]"
                  }`}
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#D6AD60]">
                      {n.type.replaceAll("_", " ")}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {new Date(n.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm font-semibold text-white">
                    {n.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-300">{n.message}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {n.linkUrl && (
                  <Link
                    href={n.linkUrl}
                    className="rounded border border-slate-700 px-2.5 py-1 text-xs font-medium text-[#D6AD60] hover:bg-slate-800"
                  >
                    Inspect
                  </Link>
                )}
                {!n.isRead && (
                  <button
                    type="button"
                    onClick={() => void markOneRead(n.id)}
                    className="rounded border border-slate-700 px-2.5 py-1 text-xs text-slate-300 hover:bg-slate-800"
                  >
                    Mark Read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
