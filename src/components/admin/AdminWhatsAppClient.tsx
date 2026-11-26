"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  RefreshCw,
} from "lucide-react";

interface WhatsAppLogItem {
  id: string;
  recipientPhone: string;
  recipientName: string;
  messageType: string;
  templateName: string | null;
  messageBody: string;
  status: string;
  providerMessageId: string | null;
  errorMessage: string | null;
  retryCount: number;
  createdAt: string;
  sentAt: string | null;
  manualUrl: string;
  project: {
    referenceId: string;
    projectName: string;
  } | null;
  ticket: {
    ticketNumber: string;
  } | null;
}

export function AdminWhatsAppClient() {
  const [logs, setLogs] = useState<WhatsAppLogItem[]>([]);
  const [stats, setStats] = useState<{
    configured: boolean;
    total: number;
    sent: number;
    failed: number;
    notConfigured: number;
  } | null>(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const qs = statusFilter
        ? `?status=${encodeURIComponent(statusFilter)}`
        : "";
      const res = await fetch(`/api/admin/whatsapp${qs}`);
      const data = (await res.json()) as {
        stats?: typeof stats;
        logs?: WhatsAppLogItem[];
      };
      setStats(data.stats ?? null);
      setLogs(data.logs ?? []);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void loadLogs();
  }, [loadLogs]);

  const triggerAction = async (
    logId: string,
    action: "RETRY" | "MARK_MANUAL_SENT"
  ) => {
    setBusyId(logId);
    setBanner(null);
    try {
      const res = await fetch("/api/admin/whatsapp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ logId, action }),
      });
      const data = (await res.json()) as {
        error?: string;
        manualConfirmed?: boolean;
        result?: { status: string; errorMessage?: string | null };
      };
      if (!res.ok) {
        setBanner(data.error || "Action failed.");
      } else if (data.manualConfirmed) {
        setBanner("Marked as manually confirmed via WhatsApp.");
      } else if (data.result) {
        setBanner(
          `Retry result: ${data.result.status}${
            data.result.errorMessage ? ` (${data.result.errorMessage})` : ""
          }`
        );
      }
      await loadLogs();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      {stats && (
        <div
          className={`flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4 text-xs ${
            stats.configured
              ? "border-emerald-500/40 bg-emerald-950/35 text-emerald-200"
              : "border-amber-500/40 bg-amber-950/35 text-amber-200"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {stats.configured ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-amber-400" />
            )}
            <span>
              {stats.configured
                ? "WhatsApp Business Cloud API is configured and active."
                : "WhatsApp Business Cloud API credentials are not configured in .env. Approvals still succeed safely; use manual wa.me confirmation or add Meta Cloud API credentials."}
            </span>
          </div>
          <div className="flex gap-4 font-semibold">
            <span>Sent: {stats.sent}</span>
            <span>Failed: {stats.failed}</span>
            <span>Not Configured: {stats.notConfigured}</span>
          </div>
        </div>
      )}

      {banner && (
        <div className="rounded-xl border border-slate-700 bg-[#0F172A] px-4 py-3 text-xs text-slate-200">
          {banner}
        </div>
      )}

      <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#0F172A] p-4">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-700 bg-[#0B1220] px-3 py-2 text-sm text-white"
        >
          <option value="">All Delivery Statuses</option>
          <option value="SENT">Sent</option>
          <option value="FAILED">Failed</option>
          <option value="RETRY_SCHEDULED">Retry Scheduled</option>
          <option value="NOT_CONFIGURED">Not Configured</option>
          <option value="PENDING">Pending</option>
        </select>
        <button
          type="button"
          onClick={() => void loadLogs()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0F172A]">
        <div className="thin-scrollbar overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 bg-[#0B1220] text-xs uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3">Recipient</th>
                <th className="px-4 py-3">Context</th>
                <th className="px-4 py-3">Status & Error</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-slate-400">
                    Loading WhatsApp logs...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-slate-400">
                    No WhatsApp delivery logs recorded yet.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/35">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-white">
                        {log.recipientName}
                      </p>
                      <p className="font-mono text-xs text-slate-400">
                        {log.recipientPhone}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <span className="font-semibold text-[#D6AD60]">
                        {log.messageType.replaceAll("_", " ")}
                      </span>
                      {log.project && (
                        <p className="text-slate-300">
                          {log.project.referenceId} — {log.project.projectName}
                        </p>
                      )}
                      {log.ticket && (
                        <p className="text-slate-300">
                          Ticket {log.ticket.ticketNumber}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          log.status === "SENT" || log.status === "DELIVERED"
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-rose-500/15 text-rose-300"
                        }`}
                      >
                        {log.status}
                      </span>
                      {log.errorMessage && (
                        <p className="mt-1 max-w-md text-[11px] text-slate-400">
                          {log.errorMessage}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex flex-wrap justify-end gap-2">
                        {log.status !== "SENT" && log.status !== "DELIVERED" && (
                          <>
                            <button
                              type="button"
                              disabled={busyId === log.id}
                              onClick={() => void triggerAction(log.id, "RETRY")}
                              className="inline-flex items-center gap-1 rounded border border-[#D6AD60]/50 px-2.5 py-1 text-xs font-semibold text-[#D6AD60] hover:bg-[#D6AD60]/10"
                            >
                              {busyId === log.id && (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              )}
                              Retry API
                            </button>
                            <a
                              href={log.manualUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-950/40 px-2.5 py-1 text-xs font-semibold text-emerald-300 hover:bg-emerald-900/50"
                            >
                              Open WhatsApp
                              <ExternalLink className="h-3 w-3" />
                            </a>
                            <button
                              type="button"
                              disabled={busyId === log.id}
                              onClick={() =>
                                void triggerAction(log.id, "MARK_MANUAL_SENT")
                              }
                              className="rounded border border-slate-700 px-2.5 py-1 text-xs text-slate-300 hover:bg-slate-800"
                            >
                              Mark Manual Sent
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
