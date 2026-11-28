"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  CalendarCog,
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  QrCode,
  Users,
  UserCheck,
  X,
} from "lucide-react";
import { TechWizardLogo } from "@/components/public/TechWizardLogo";

export interface AdminNavUser {
  id: string;
  name: string;
  email: string;
  role: string;
  permissions: string[];
}

export function AdminShell({
  user,
  unreadNotifications = 0,
  title,
  subtitle,
  children,
}: {
  user: AdminNavUser;
  unreadNotifications?: number;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const perms = new Set(user.permissions);

  const navItems = [
    {
      label: "Overview",
      href: "/admin",
      icon: LayoutDashboard,
      visible: perms.has("dashboard.view"),
    },
    {
      label: "Projects",
      href: "/admin/projects",
      icon: FolderKanban,
      visible: perms.has("projects.view"),
    },
    {
      label: "Visitors",
      href: "/admin/visitors",
      icon: Users,
      visible: perms.has("visitors.view"),
    },
    {
      label: "QR Check-In",
      href: "/admin/check-in",
      icon: QrCode,
      visible: perms.has("checkin.scan"),
    },
    {
      label: "WhatsApp Logs",
      href: "/admin/whatsapp",
      icon: MessageSquare,
      visible: perms.has("whatsapp.view"),
    },
    {
      label: "Events & Settings",
      href: "/admin/events",
      icon: CalendarCog,
      visible: perms.has("events.edit"),
    },
    {
      label: "Staff & Roles",
      href: "/admin/staff",
      icon: UserCheck,
      visible: perms.has("staff.manage"),
    },
    {
      label: "Notifications",
      href: "/admin/notifications",
      icon: Bell,
      visible: perms.has("notifications.view"),
      badge: unreadNotifications > 0 ? unreadNotifications : undefined,
    },
  ].filter((item) => item.visible);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#0B1220] text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-800 bg-[#0F172A] lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-800 px-5">
          <TechWizardLogo size="xs" />
          <div>
            <p className="text-sm font-bold tracking-wide text-slate-100">
              TECH WIZARD
            </p>
            <p className="text-[10px] font-medium uppercase tracking-widest text-[#D6AD60]">
              LJCCA • AiRA Lab
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#D6AD60]/15 text-[#F2CC65] ring-1 ring-[#D6AD60]/30"
                    : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span className="rounded-full bg-[#D6AD60] px-2 py-0.5 text-[10px] font-bold text-slate-950">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-800 p-4 text-xs">
          <div className="mb-3 rounded-lg border border-slate-800 bg-[#0B1220] p-3">
            <p className="truncate font-semibold text-slate-100">{user.name}</p>
            <p className="truncate text-[11px] text-slate-400">{user.email}</p>
            <span className="mt-1.5 inline-block rounded bg-[#D6AD60]/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#D6AD60]">
              {user.role.replaceAll("_", " ")}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1 text-slate-400 hover:text-[#D6AD60]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Public Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex items-center gap-1 text-rose-400 hover:text-rose-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 flex w-64 flex-col bg-[#0F172A] shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-slate-800 px-4">
              <div className="flex items-center gap-2">
                <TechWizardLogo size="xs" />
                <span className="text-sm font-bold text-slate-100">
                  TECH WIZARD Admin
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close admin menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded p-1 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium ${
                      active
                        ? "bg-[#D6AD60]/15 text-[#F2CC65]"
                        : "text-slate-300 hover:bg-slate-800"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    {item.badge !== undefined && (
                      <span className="rounded-full bg-[#D6AD60] px-2 py-0.5 text-[10px] font-bold text-slate-950">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
            <div className="border-t border-slate-800 p-4">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-rose-500/30 bg-rose-950/40 py-2 text-xs font-semibold text-rose-300"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-slate-800 bg-[#0F172A]/90 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="rounded-lg border border-slate-700 p-2 text-slate-300 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <h1 className="text-base font-bold text-slate-100 sm:text-lg">
                {title}
              </h1>
              {subtitle && (
                <p className="hidden text-xs text-slate-400 sm:block">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/admin/notifications"
              className="relative rounded-lg border border-slate-800 bg-[#0B1220] p-2 text-slate-300 hover:border-[#D6AD60]/40 hover:text-white"
              title="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#D6AD60] px-1 text-[10px] font-bold text-slate-950">
                  {unreadNotifications}
                </span>
              )}
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
