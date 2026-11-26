"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Eye,
  Loader2,
  MessageSquare,
  Search,
  X,
} from "lucide-react";
import { PROJECT_CATEGORIES } from "@/lib/constants";

interface ProjectSummary {
  id: string;
  referenceId: string;
  projectName: string;
  projectCategory: string;
  technologiesUsed: string[];
  isTeamProject: boolean;
  teamName: string | null;
  teamMemberCount: number;
  status: string;
  approvedShowcaseDate: string | null;
  thumbnailUrl: string | null;
  createdAt: string;
  participant: {
    fullName: string;
    email: string;
    whatsappNumber: string;
    collegeName: string;
    collegeType: string;
  };
  latestWhatsAppStatus: string | null;
}

interface ProjectDetail {
  id: string;
  referenceId: string;
  projectName: string;
  projectDescription: string;
  projectCategory: string;
  technologiesUsed: string[];
  isTeamProject: boolean;
  teamName: string | null;
  teamLeader: string | null;
  demoUrl: string | null;
  githubUrl: string | null;
  additionalNotes: string | null;
  status: string;
  approvedShowcaseDate: string | null;
  internalNotes: string | null;
  rejectionReason: string | null;
  changeRequestNote: string | null;
  thumbnailUrl: string | null;
  manualWhatsAppUrl: string;
  manualWhatsAppText: string;
  participant: {
    fullName: string;
    email: string;
    whatsappNumber: string;
    collegeName: string;
    courseDepartment: string;
    semesterYear: string;
    studentId: string | null;
    collegeType: string;
  };
  teamMembers: Array<{
    id: string;
    fullName: string;
    email: string;
    roleInTeam: string | null;
    collegeName: string | null;
  }>;
  approvalHistories: Array<{
    id: string;
    previousStatus: string;
    newStatus: string;
    internalNote: string | null;
    publicFeedback: string | null;
    approvedShowcaseDate: string | null;
    createdAt: string;
    adminUser: { name: string; role: string } | null;
  }>;
  whatsappLogs: Array<{
    id: string;
    status: string;
    errorMessage: string | null;
    createdAt: string;
  }>;
}

export function AdminProjectsClient({ canApprove }: { canApprove: boolean }) {
  const [items, setItems] = useState<ProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  // Selected project modal/drawer
  const [selected, setSelected] = useState<ProjectDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Decision controls
  const [decisionStatus, setDecisionStatus] = useState<
    "UNDER_REVIEW" | "APPROVED" | "REJECTED" | "CHANGES_REQUESTED"
  >("APPROVED");
  const [showcaseDate, setShowcaseDate] = useState("2027-01-21");
  const [internalNotes, setInternalNotes] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [changeRequestNote, setChangeRequestNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: "success" | "warning" | "error";
    text: string;
    manualUrl?: string;
  } | null>(null);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        page: String(page),
        sort,
      });
      if (search.trim()) qs.set("search", search.trim());
      if (statusFilter) qs.set("status", statusFilter);
      if (categoryFilter) qs.set("category", categoryFilter);

      const res = await fetch(`/api/admin/projects?${qs.toString()}`);
      const data = (await res.json()) as {
        items?: ProjectSummary[];
        pagination?: { total: number; totalPages: number };
      };
      setItems(data.items ?? []);
      setTotal(data.pagination?.total ?? 0);
      setTotalPages(data.pagination?.totalPages ?? 1);
    } finally {
      setLoading(false);
    }
  }, [page, sort, search, statusFilter, categoryFilter]);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  const openDetail = async (id: string) => {
    setDetailLoading(true);
    setFeedbackBanner(null);
    try {
      const res = await fetch(`/api/admin/projects/${id}`);
      const data = (await res.json()) as { project?: ProjectDetail };
      if (data.project) {
        setSelected(data.project);
        setInternalNotes(data.project.internalNotes ?? "");
        setShowcaseDate(data.project.approvedShowcaseDate || "2027-01-21");
        setRejectionReason(data.project.rejectionReason ?? "");
        setChangeRequestNote(data.project.changeRequestNote ?? "");
      }
    } finally {
      setDetailLoading(false);
    }
  };

  const handleDecision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSubmitting(true);
    setFeedbackBanner(null);

    try {
      const res = await fetch(`/api/admin/projects/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: decisionStatus,
          approvedShowcaseDate:
            decisionStatus === "APPROVED" ? showcaseDate : undefined,
          internalNotes,
          rejectionReason:
            decisionStatus === "REJECTED" ? rejectionReason : undefined,
          changeRequestNote:
            decisionStatus === "CHANGES_REQUESTED"
              ? changeRequestNote
              : undefined,
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        whatsappResult?: {
          status: string;
          configured: boolean;
          errorMessage?: string | null;
          manualUrl: string;
        } | null;
      };

      if (!res.ok) {
        setFeedbackBanner({
          type: "error",
          text: data.error || "Failed to update project status.",
        });
        return;
      }

      if (decisionStatus === "APPROVED" && data.whatsappResult) {
        if (data.whatsappResult.status === "SENT") {
          setFeedbackBanner({
            type: "success",
            text: "Project approved and WhatsApp confirmation delivered via Meta Cloud API.",
          });
        } else {
          setFeedbackBanner({
            type: "warning",
            text: `Project approved! WhatsApp delivery status: ${data.whatsappResult.status}. ${
              data.whatsappResult.errorMessage || ""
            }`,
            manualUrl: data.whatsappResult.manualUrl,
          });
        }
      } else {
        setFeedbackBanner({
          type: "success",
          text: `Project status updated to ${decisionStatus.replaceAll("_", " ")}.`,
        });
      }

      await openDetail(selected.id);
      await loadProjects();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Filters Toolbar */}
      <div className="grid gap-3 rounded-xl border border-slate-800 bg-[#0F172A] p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="absolute top-3 left-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by ref ID, project, participant, college..."
            className="w-full rounded-lg border border-slate-700 bg-[#0B1220] py-2 pr-3 pl-9 text-sm text-white focus:border-[#D6AD60] focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-700 bg-[#0B1220] px-3 py-2 text-sm text-white"
        >
          <option value="">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="UNDER_REVIEW">Under Review</option>
          <option value="APPROVED">Approved</option>
          <option value="CHANGES_REQUESTED">Changes Requested</option>
          <option value="REJECTED">Rejected</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-700 bg-[#0B1220] px-3 py-2 text-sm text-white"
        >
          <option value="">All Categories</option>
          {PROJECT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="rounded-lg border border-slate-700 bg-[#0B1220] px-3 py-2 text-sm text-white"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="name">Project Name A–Z</option>
        </select>
      </div>

      {/* Data Table */}
      <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0F172A]">
        <div className="thin-scrollbar overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 bg-[#0B1220] text-xs uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3">Reference & Project</th>
                <th className="px-4 py-3">Participant & College</th>
                <th className="px-4 py-3">Team</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">WhatsApp</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                    Loading submissions...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                    No matching project submissions found.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-800/35">
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs font-semibold text-[#D6AD60]">
                        {item.referenceId}
                      </span>
                      <p className="font-semibold text-white">
                        {item.projectName}
                      </p>
                      <p className="text-xs text-slate-400">
                        {item.projectCategory}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-200">
                        {item.participant.fullName}
                      </p>
                      <p className="text-xs text-slate-400">
                        {item.participant.collegeName} ({item.participant.collegeType})
                      </p>
                      <p className="text-xs text-slate-500">
                        {item.participant.whatsappNumber}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-300">
                      {item.isTeamProject
                        ? `${item.teamName || "Team"} (+${item.teamMemberCount})`
                        : "Individual"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          item.status === "APPROVED"
                            ? "bg-emerald-500/15 text-emerald-300"
                            : item.status === "REJECTED"
                              ? "bg-rose-500/15 text-rose-300"
                              : "bg-amber-500/15 text-amber-300"
                        }`}
                      >
                        {item.status.replaceAll("_", " ")}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-400">
                      {item.latestWhatsAppStatus || "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => void openDetail(item.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B1220] px-3 py-1.5 text-xs font-semibold text-[#D6AD60] hover:border-[#D6AD60]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Review
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-slate-800 px-4 py-3 text-xs text-slate-400">
          <span>
            Showing {items.length} of {total} submissions (Page {page} of{" "}
            {totalPages})
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded border border-slate-700 px-3 py-1 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded border border-slate-700 px-3 py-1 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Review Modal */}
      {(selected || detailLoading) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="thin-scrollbar max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-700 bg-[#0F172A] p-6 shadow-2xl">
            {detailLoading || !selected ? (
              <div className="flex items-center justify-center py-16 text-slate-400">
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Loading project dossier...
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
                  <div>
                    <span className="font-mono text-xs font-semibold text-[#D6AD60]">
                      {selected.referenceId}
                    </span>
                    <h2 className="mt-1 text-xl font-bold text-white">
                      {selected.projectName}
                    </h2>
                    <p className="text-xs text-slate-400">
                      {selected.projectCategory} • Current Status:{" "}
                      <strong className="text-white">{selected.status}</strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {feedbackBanner && (
                  <div
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 text-xs ${
                      feedbackBanner.type === "success"
                        ? "border-emerald-500/40 bg-emerald-950/50 text-emerald-200"
                        : feedbackBanner.type === "warning"
                          ? "border-amber-500/40 bg-amber-950/50 text-amber-200"
                          : "border-rose-500/40 bg-rose-950/50 text-rose-200"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {feedbackBanner.type === "success" ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 shrink-0" />
                      )}
                      {feedbackBanner.text}
                    </span>
                    {feedbackBanner.manualUrl && (
                      <a
                        href={feedbackBanner.manualUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-500"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        Send Manually via WhatsApp
                      </a>
                    )}
                  </div>
                )}

                <div className="grid gap-6 md:grid-cols-3">
                  <div className="space-y-4 md:col-span-2">
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Project Description
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                        {selected.projectDescription}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {selected.technologiesUsed.map((t) => (
                        <span
                          key={t}
                          className="rounded border border-slate-700 bg-[#0B1220] px-2.5 py-0.5 text-xs text-slate-300"
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-4 text-xs">
                      {selected.demoUrl && (
                        <a
                          href={selected.demoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#D6AD60] hover:underline"
                        >
                          Demo URL <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      {selected.githubUrl && (
                        <a
                          href={selected.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#D6AD60] hover:underline"
                        >
                          GitHub URL <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>

                    <div className="rounded-xl border border-slate-800 bg-[#0B1220] p-4 text-xs">
                      <h4 className="font-semibold text-[#D6AD60]">
                        Participant & Team Details
                      </h4>
                      <p className="mt-1.5 text-slate-200">
                        <strong>{selected.participant.fullName}</strong> •{" "}
                        {selected.participant.email} •{" "}
                        {selected.participant.whatsappNumber}
                      </p>
                      <p className="mt-0.5 text-slate-400">
                        {selected.participant.collegeName} —{" "}
                        {selected.participant.courseDepartment} (
                        {selected.participant.semesterYear})
                        {selected.participant.studentId
                          ? ` • ID: ${selected.participant.studentId}`
                          : ""}
                      </p>

                      {selected.isTeamProject && (
                        <div className="mt-3 border-t border-slate-800 pt-2.5">
                          <p className="font-semibold text-slate-200">
                            Team: {selected.teamName} (Leader:{" "}
                            {selected.teamLeader})
                          </p>
                          <ul className="mt-1.5 space-y-1 text-slate-400">
                            {selected.teamMembers.map((m) => (
                              <li key={m.id}>
                                • {m.fullName} ({m.email})
                                {m.roleInTeam ? ` — ${m.roleInTeam}` : ""}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Image Preview + Manual WhatsApp */}
                  <div className="space-y-4">
                    {selected.thumbnailUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={selected.thumbnailUrl}
                        alt={selected.projectName}
                        className="w-full rounded-xl border border-slate-700 object-cover"
                      />
                    ) : (
                      <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-slate-700 text-xs text-slate-500">
                        No thumbnail uploaded
                      </div>
                    )}

                    <a
                      href={selected.manualWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-900/50"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      Manual WhatsApp Fallback
                    </a>
                  </div>
                </div>

                {/* Organizer Decision Controls */}
                {canApprove && (
                  <form
                    onSubmit={handleDecision}
                    className="space-y-4 rounded-xl border border-slate-800 bg-[#0B1220] p-4"
                  >
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#D6AD60]">
                      Organizer Decision & Approval Controls
                    </h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs text-slate-400">
                          Decision Status
                        </label>
                        <select
                          value={decisionStatus}
                          onChange={(e) =>
                            setDecisionStatus(
                              e.target.value as typeof decisionStatus
                            )
                          }
                          className="w-full rounded-lg border border-slate-700 bg-[#0F172A] px-3 py-2 text-sm text-white"
                        >
                          <option value="UNDER_REVIEW">Mark Under Review</option>
                          <option value="APPROVED">
                            Approve & Send WhatsApp Confirmation
                          </option>
                          <option value="CHANGES_REQUESTED">
                            Request Changes
                          </option>
                          <option value="REJECTED">Reject Submission</option>
                        </select>
                      </div>

                      {decisionStatus === "APPROVED" && (
                        <div>
                          <label className="mb-1 block text-xs text-slate-400">
                            Approved Tech Gallery Showcase Date
                          </label>
                          <select
                            value={showcaseDate}
                            onChange={(e) => setShowcaseDate(e.target.value)}
                            className="w-full rounded-lg border border-slate-700 bg-[#0F172A] px-3 py-2 text-sm text-white"
                          >
                            <option value="2027-01-21">21 January 2027</option>
                            <option value="2027-01-22">22 January 2027</option>
                            <option value="2027-01-21 & 2027-01-22">
                              21 & 22 January 2027
                            </option>
                          </select>
                        </div>
                      )}
                    </div>

                    {decisionStatus === "REJECTED" && (
                      <div>
                        <label className="mb-1 block text-xs text-slate-400">
                          Rejection Reason (visible to participant) *
                        </label>
                        <textarea
                          rows={2}
                          required
                          value={rejectionReason}
                          onChange={(e) => setRejectionReason(e.target.value)}
                          className="w-full rounded-lg border border-slate-700 bg-[#0F172A] px-3 py-2 text-sm text-white"
                        />
                      </div>
                    )}

                    {decisionStatus === "CHANGES_REQUESTED" && (
                      <div>
                        <label className="mb-1 block text-xs text-slate-400">
                          Requested Changes Note (visible to participant) *
                        </label>
                        <textarea
                          rows={2}
                          required
                          value={changeRequestNote}
                          onChange={(e) => setChangeRequestNote(e.target.value)}
                          className="w-full rounded-lg border border-slate-700 bg-[#0F172A] px-3 py-2 text-sm text-white"
                        />
                      </div>
                    )}

                    <div>
                      <label className="mb-1 block text-xs text-slate-400">
                        Internal Admin Notes (private to organizers)
                      </label>
                      <textarea
                        rows={2}
                        value={internalNotes}
                        onChange={(e) => setInternalNotes(e.target.value)}
                        className="w-full rounded-lg border border-slate-700 bg-[#0F172A] px-3 py-2 text-sm text-white"
                      />
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#D6AD60] px-5 py-2 text-sm font-semibold text-slate-950 hover:bg-[#E4B83F] disabled:opacity-50"
                      >
                        {submitting && (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        )}
                        Save Decision
                      </button>
                    </div>
                  </form>
                )}

                {/* Approval Audit History */}
                <div className="border-t border-slate-800 pt-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Audit History
                  </h3>
                  <ul className="mt-2.5 space-y-2 text-xs">
                    {selected.approvalHistories.map((h) => (
                      <li
                        key={h.id}
                        className="rounded-lg border border-slate-800 bg-[#0B1220] px-3 py-2 text-slate-300"
                      >
                        <span className="font-semibold text-white">
                          {h.previousStatus} → {h.newStatus}
                        </span>{" "}
                        <span className="text-slate-400">
                          by {h.adminUser?.name || "System"} •{" "}
                          {new Date(h.createdAt).toLocaleString()}
                        </span>
                        {h.publicFeedback && (
                          <p className="mt-1 text-slate-400">{h.publicFeedback}</p>
                        )}
                        {h.internalNote && (
                          <p className="mt-0.5 text-amber-300/80">
                            Internal Note: {h.internalNote}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
