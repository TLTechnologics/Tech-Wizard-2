"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  FolderKanban,
  MessageSquare,
  QrCode,
  Ticket,
  Users,
  XCircle,
} from "lucide-react";

interface OverviewData {
  role: string;
  kpis: {
    totalRegistrations: number;
    projectSubmissions: number;
    pendingApprovals: number;
    pendingOnly: number;
    underReviewProjects: number;
    approvedProjects: number;
    rejectedProjects: number;
    changesRequestedProjects: number;
    visitorTickets: number;
    jan21Visitors: number;
    jan22Visitors: number;
    checkedInVisitors: number;
  };
  whatsappStats: {
    sent: number;
    delivered: number;
    failed: number;
    pending: number;
    notConfigured: number;
    configured: boolean;
  } | null;
  recentCheckIns: Array<{
    id: string;
    ticketNumber: string;
    visitorName: string;
    collegeName: string;
    eventDate: string;
    checkedInAt: string;
    method: string;
    staffName: string;
  }>;
  recentProjects: Array<{
    id: string;
    referenceId: string;
    projectName: string;
    projectCategory: string;
    status: string;
    createdAt: string;
    participant: { fullName: string; collegeName: string };
  }>;
  capabilities: {
    canViewProjects: boolean;
    canViewVisitors: boolean;
    canViewWhatsApp: boolean;
  };
}

export function AdminOverviewClient() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/overview")
      .then(async (r) => {
        if (!r.ok) {
          throw new Error(`HTTP ${r.status}`);
        }
        return (await r.json()) as OverviewData;
      })
      .then((d: OverviewData) => setData(d))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="h-24 animate-pulse rounded-xl border border-slate-800 bg-[#0F172A]"
          />
        ))}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 p-6 text-sm text-rose-200">
        Unable to load dashboard analytics.
      </div>
    );
  }

  const { kpis, whatsappStats, capabilities } = data;
  const maxProjectBar = Math.max(
    1,
    kpis.pendingOnly,
    kpis.underReviewProjects,
    kpis.approvedProjects,
    kpis.rejectedProjects,
    kpis.changesRequestedProjects
  );
  const maxVisitorBar = Math.max(
    1,
    kpis.jan21Visitors,
    kpis.jan22Visitors,
    kpis.checkedInVisitors
  );

  return (
    <div className="space-y-6">
      {/* Primary KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <KpiCard
          label="Total Registrations"
          value={kpis.totalRegistrations}
          icon={<Users className="h-4 w-4 text-[#D6AD60]" />}
          sub="Projects + Visitor Passes"
        />
        <KpiCard
          label="Project Submissions"
          value={kpis.projectSubmissions}
          icon={<FolderKanban className="h-4 w-4 text-sky-400" />}
          sub={`${kpis.pendingApprovals} needing action`}
        />
        <KpiCard
          label="Approved Projects"
          value={kpis.approvedProjects}
          icon={<CheckCircle2 className="h-4 w-4 text-emerald-400" />}
          sub={`${kpis.rejectedProjects} rejected`}
        />
        <KpiCard
          label="Visitor Tickets"
          value={kpis.visitorTickets}
          icon={<Ticket className="h-4 w-4 text-amber-400" />}
          sub={`21 Jan: ${kpis.jan21Visitors} • 22 Jan: ${kpis.jan22Visitors}`}
        />
        <KpiCard
          label="Checked-In Visitors"
          value={kpis.checkedInVisitors}
          icon={<QrCode className="h-4 w-4 text-emerald-400" />}
          sub={`${kpis.visitorTickets > 0 ? Math.round((kpis.checkedInVisitors / kpis.visitorTickets) * 100) : 0}% attendance`}
        />
      </div>

      {/* Breakdown & Charts */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Project Pipeline Breakdown Chart */}
        <div className="rounded-xl border border-slate-800 bg-[#0F172A] p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-100">
              Project Review Pipeline
            </h2>
            <span className="text-xs text-slate-400">
              {kpis.pendingApprovals} pending
            </span>
          </div>
          <div className="mt-4 space-y-3">
            {[
              { label: "Pending", count: kpis.pendingOnly, color: "bg-amber-400" },
              {
                label: "Under Review",
                count: kpis.underReviewProjects,
                color: "bg-sky-400",
              },
              {
                label: "Approved",
                count: kpis.approvedProjects,
                color: "bg-emerald-400",
              },
              {
                label: "Changes Requested",
                count: kpis.changesRequestedProjects,
                color: "bg-orange-400",
              },
              {
                label: "Rejected",
                count: kpis.rejectedProjects,
                color: "bg-rose-400",
              },
            ].map((bar) => (
              <div key={bar.label}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-slate-300">{bar.label}</span>
                  <span className="font-semibold text-slate-100">
                    {bar.count}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full ${bar.color}`}
                    style={{
                      width: `${Math.round((bar.count / maxProjectBar) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Visitor Dates & Check-In Chart */}
        <div className="rounded-xl border border-slate-800 bg-[#0F172A] p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-100">
              Tech Gallery Visitors by Date
            </h2>
            <span className="text-xs text-[#D6AD60]">21 & 22 Jan Only</span>
          </div>
          <div className="mt-4 space-y-3">
            {[
              {
                label: "21 January 2027 Visitors",
                count: kpis.jan21Visitors,
                color: "bg-[#D6AD60]",
              },
              {
                label: "22 January 2027 Visitors",
                count: kpis.jan22Visitors,
                color: "bg-[#E4B83F]",
              },
              {
                label: "Checked-in at Gate",
                count: kpis.checkedInVisitors,
                color: "bg-emerald-400",
              },
            ].map((bar) => (
              <div key={bar.label}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-slate-300">{bar.label}</span>
                  <span className="font-semibold text-slate-100">
                    {bar.count}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full ${bar.color}`}
                    style={{
                      width: `${Math.round((bar.count / maxVisitorBar) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 flex gap-2">
            <Link
              href="/admin/check-in"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#D6AD60] px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-[#E4B83F]"
            >
              <QrCode className="h-3.5 w-3.5" />
              Open QR Scanner
            </Link>
            {capabilities.canViewVisitors && (
              <Link
                href="/admin/visitors"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
              >
                Visitor Directory
              </Link>
            )}
          </div>
        </div>

        {/* WhatsApp Delivery Stats */}
        <div className="rounded-xl border border-slate-800 bg-[#0F172A] p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-100">
              WhatsApp Delivery Stats
            </h2>
            <MessageSquare className="h-4 w-4 text-[#D6AD60]" />
          </div>
          {whatsappStats ? (
            <div className="mt-4 space-y-3">
              <div className="rounded-lg border border-slate-800 bg-[#0B1220] px-3 py-2 text-xs">
                <span className="text-slate-400">API Integration: </span>
                <span
                  className={
                    whatsappStats.configured
                      ? "font-semibold text-emerald-400"
                      : "font-semibold text-amber-400"
                  }
                >
                  {whatsappStats.configured
                    ? "Meta Cloud API Configured"
                    : "Not Configured (Manual Fallback Active)"}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg border border-slate-800 bg-[#0B1220] p-3">
                  <span className="text-slate-400">Sent / Delivered</span>
                  <p className="mt-1 text-lg font-bold text-emerald-400">
                    {whatsappStats.sent + whatsappStats.delivered}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#0B1220] p-3">
                  <span className="text-slate-400">Failed / Retry</span>
                  <p className="mt-1 text-lg font-bold text-rose-400">
                    {whatsappStats.failed}
                  </p>
                </div>
              </div>
              <div className="text-xs text-slate-400">
                Unconfigured logs: {whatsappStats.notConfigured} • Pending:{" "}
                {whatsappStats.pending}
              </div>
              <Link
                href="/admin/whatsapp"
                className="inline-block text-xs font-semibold text-[#D6AD60] hover:underline"
              >
                Manage WhatsApp Queue & Retries →
              </Link>
            </div>
          ) : (
            <p className="mt-4 text-xs text-slate-400">
              Restricted to Event & Super Administrators.
            </p>
          )}
        </div>
      </div>

      {/* Recent Activity Tables */}
      <div className="grid gap-6 lg:grid-cols-2">
        {capabilities.canViewProjects && (
          <div className="rounded-xl border border-slate-800 bg-[#0F172A] p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-100">
                Recent Project Submissions
              </h2>
              <Link
                href="/admin/projects"
                className="text-xs font-semibold text-[#D6AD60] hover:underline"
              >
                View All →
              </Link>
            </div>
            {data.recentProjects.length === 0 ? (
              <p className="text-xs text-slate-400">No project submissions yet.</p>
            ) : (
              <div className="space-y-2.5">
                {data.recentProjects.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0B1220] px-3.5 py-2.5 text-xs"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="truncate font-semibold text-slate-100">
                        {p.projectName}
                      </p>
                      <p className="truncate text-slate-400">
                        {p.referenceId} • {p.participant.fullName} (
                        {p.participant.collegeName})
                      </p>
                    </div>
                    <StatusPill status={p.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="rounded-xl border border-slate-800 bg-[#0F172A] p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-100">
              Recent Gate Check-Ins
            </h2>
            <Link
              href="/admin/check-in"
              className="text-xs font-semibold text-[#D6AD60] hover:underline"
            >
              Open Scanner →
            </Link>
          </div>
          {data.recentCheckIns.length === 0 ? (
            <p className="text-xs text-slate-400">No visitor check-ins recorded yet.</p>
          ) : (
            <div className="space-y-2.5">
              {data.recentCheckIns.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0B1220] px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-slate-100">
                      {c.visitorName}{" "}
                      <span className="font-mono text-[11px] text-[#D6AD60]">
                        ({c.ticketNumber})
                      </span>
                    </p>
                    <p className="text-slate-400">
                      {c.collegeName} • By {c.staffName}
                    </p>
                  </div>
                  <span className="text-[11px] text-emerald-400">
                    {new Date(c.checkedInAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function KpiCard({
  label,
  value,
  icon,
  sub,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  sub: string;
}) {
  return (
    <div className="rounded-xl border border-slate-800 bg-[#0F172A] p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400">{label}</span>
        {icon}
      </div>
      <p className="mt-2 text-2xl font-bold tabular-nums text-white">{value}</p>
      <p className="mt-1 text-[11px] text-slate-400">{sub}</p>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  if (status === "APPROVED") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
        <CheckCircle2 className="h-3 w-3" />
        Approved
      </span>
    );
  }
  if (status === "REJECTED") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-rose-500/15 px-2 py-0.5 text-[11px] font-semibold text-rose-300">
        <XCircle className="h-3 w-3" />
        Rejected
      </span>
    );
  }
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-300">
      <Clock className="h-3 w-3" />
      {status.replaceAll("_", " ")}
    </span>
  );
}
