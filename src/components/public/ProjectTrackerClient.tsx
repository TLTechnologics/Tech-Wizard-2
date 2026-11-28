"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  Search,
} from "lucide-react";

interface TrackedProject {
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
  rejectionReason: string | null;
  changeRequestNote: string | null;
  thumbnailUrl: string | null;
  createdAt: string;
  participant: {
    fullName: string;
    collegeName: string;
    courseDepartment: string;
    semesterYear: string;
  };
  teamMembers: Array<{ id: string; fullName: string; roleInTeam: string | null }>;
  history: Array<{
    id: string;
    previousStatus: string;
    newStatus: string;
    publicFeedback: string | null;
    approvedShowcaseDate: string | null;
    createdAt: string;
  }>;
}

export function ProjectTrackerClient() {
  const searchParams = useSearchParams();
  const [referenceId, setReferenceId] = useState(
    searchParams.get("referenceId") ?? ""
  );
  const [token, setToken] = useState(searchParams.get("token") ?? "");
  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [project, setProject] = useState<TrackedProject | null>(null);

  // Resubmission state when CHANGES_REQUESTED
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editDemo, setEditDemo] = useState("");
  const [editGitHub, setEditGitHub] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [resubmitMsg, setResubmitMsg] = useState<string | null>(null);

  const performLookup = async (ref: string, tok: string, mail: string) => {
    setError(null);
    setResubmitMsg(null);
    setLoading(true);
    try {
      const qs = new URLSearchParams({ referenceId: ref.trim() });
      if (tok.trim()) qs.set("token", tok.trim());
      else if (mail.trim()) qs.set("email", mail.trim());

      const res = await fetch(`/api/projects/track?${qs.toString()}`);
      const data = (await res.json()) as {
        project?: TrackedProject;
        error?: string;
      };
      if (!res.ok || !data.project) {
        setProject(null);
        setError(data.error || "Unable to find submission.");
        return;
      }
      setProject(data.project);
      setEditTitle(data.project.projectName);
      setEditDesc(data.project.projectDescription);
      setEditDemo(data.project.demoUrl ?? "");
      setEditGitHub(data.project.githubUrl ?? "");
      setEditNotes(data.project.additionalNotes ?? "");
    } catch {
      setError("Network error retrieving submission status.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const ref = searchParams.get("referenceId");
    const tok = searchParams.get("token");
    const mail = searchParams.get("email");
    if (ref && (tok || mail)) {
      void performLookup(ref, tok ?? "", mail ?? "");
    }
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void performLookup(referenceId, token, email);
  };

  const handleResubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project) return;
    setLoading(true);
    setError(null);
    setResubmitMsg(null);
    try {
      const res = await fetch("/api/projects/track", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          referenceId: project.referenceId,
          token: token || undefined,
          email: email || undefined,
          projectName: editTitle,
          projectDescription: editDesc,
          demoUrl: editDemo,
          githubUrl: editGitHub,
          additionalNotes: editNotes,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(data.error || "Unable to resubmit changes.");
        return;
      }
      setResubmitMsg("Updated project details resubmitted for organizer review.");
      await performLookup(project.referenceId, token, email);
    } catch {
      setError("Network error while resubmitting.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#D6AD60]/35 bg-[#101817]/90 p-4 shadow-xl sm:p-6"
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#BFC8C4]">
              Reference ID *
            </label>
            <input
              type="text"
              required
              value={referenceId}
              onChange={(e) => setReferenceId(e.target.value)}
              placeholder="TW27-PRJ-XXXXXX"
              className="min-h-[44px] w-full rounded-lg border border-white/15 bg-[#0B1413] px-3 py-2.5 text-base text-white focus:border-[#D6AD60] focus:outline-none sm:text-sm"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#BFC8C4]">
              Registered Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="participant@example.edu"
              className="min-h-[44px] w-full rounded-lg border border-white/15 bg-[#0B1413] px-3 py-2.5 text-base text-white focus:border-[#D6AD60] focus:outline-none sm:text-sm"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#BFC8C4]">
              Or Tracking Token
            </label>
            <input
              type="text"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste token if saved"
              className="min-h-[44px] w-full rounded-lg border border-white/15 bg-[#0B1413] px-3 py-2.5 text-base text-white focus:border-[#D6AD60] focus:outline-none sm:text-sm"
            />
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="font-wizarding inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#D6AD60] px-5 py-2.5 text-sm font-bold text-[#191919] hover:bg-[#F2CC65] disabled:opacity-50 sm:w-auto"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            Check Submission Status
          </button>
        </div>
      </form>

      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-400/50 bg-rose-950/60 p-4 text-sm text-rose-100">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
          <span>{error}</span>
        </div>
      )}

      {resubmitMsg && (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-400/50 bg-emerald-950/60 p-4 text-sm text-emerald-100">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
          <span>{resubmitMsg}</span>
        </div>
      )}

      {project && (
        <div className="space-y-6 rounded-2xl border border-[#D6AD60]/40 bg-[#101817]/95 p-4 shadow-2xl sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
            <div className="min-w-0">
              <span className="font-mono text-xs font-semibold text-[#D6AD60]">
                {project.referenceId}
              </span>
              <h2 className="font-display mt-1 break-words text-xl font-bold text-[#F4EBD5] sm:text-2xl">
                {project.projectName}
              </h2>
              <p className="mt-1 break-words text-sm text-[#BFC8C4]">
                {project.participant.fullName} • {project.participant.collegeName}
              </p>
            </div>
            <span
              className={`rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider ${
                project.status === "APPROVED"
                  ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/50"
                  : project.status === "REJECTED"
                    ? "bg-rose-500/20 text-rose-300 ring-1 ring-rose-400/50"
                    : "bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/50"
              }`}
            >
              {project.status.replaceAll("_", " ")}
            </span>
          </div>

          {project.status === "APPROVED" && project.approvedShowcaseDate && (
            <div className="rounded-xl border border-emerald-400/40 bg-emerald-950/40 p-4 text-sm text-emerald-100">
              <strong>Confirmed for Tech Gallery Showcase:</strong>{" "}
              {project.approvedShowcaseDate} at LJ College of Computer
              Application (LJCCA).
            </div>
          )}

          {project.status === "REJECTED" && project.rejectionReason && (
            <div className="rounded-xl border border-rose-400/40 bg-rose-950/40 p-4 text-sm text-rose-100">
              <strong>Organizer Note:</strong> {project.rejectionReason}
            </div>
          )}

          {project.status === "CHANGES_REQUESTED" && project.changeRequestNote && (
            <div className="rounded-xl border border-amber-400/40 bg-amber-950/40 p-4 text-sm text-amber-100">
              <strong>Changes Requested:</strong> {project.changeRequestNote}
            </div>
          )}

          <div className="grid gap-6 md:grid-cols-3">
            <div className="space-y-3 md:col-span-2">
              <p className="text-sm leading-relaxed text-[#E8EDF4]/90">
                {project.projectDescription}
              </p>
              <div className="flex flex-wrap gap-2">
                {project.technologiesUsed.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-[#BFC8C4]/25 bg-[#123B30]/50 px-2.5 py-1 text-xs text-[#E8EDF4]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap gap-4 pt-2 text-xs">
                {project.demoUrl && (
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#F2CC65] hover:underline"
                  >
                    Live Demo <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#F2CC65] hover:underline"
                  >
                    GitHub Repository <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>

            {project.thumbnailUrl && (
              <div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={project.thumbnailUrl}
                  alt={project.projectName}
                  className="w-full rounded-xl border border-[#D6AD60]/35 object-cover"
                />
              </div>
            )}
          </div>

          {project.status === "CHANGES_REQUESTED" && (
            <form
              onSubmit={handleResubmit}
              className="space-y-4 rounded-xl border border-amber-400/40 bg-[#0B1413] p-5"
            >
              <h3 className="font-display text-base font-bold text-[#F2CC65]">
                Update & Resubmit Project
              </h3>
              <input
                type="text"
                required
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-white/15 bg-[#101817] px-3 py-2 text-base text-white sm:text-sm"
              />
              <textarea
                rows={3}
                required
                minLength={20}
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-[#101817] px-3 py-2 text-base text-white sm:text-sm"
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="url"
                  value={editDemo}
                  onChange={(e) => setEditDemo(e.target.value)}
                  placeholder="Demo URL"
                  className="min-h-[44px] rounded-lg border border-white/15 bg-[#101817] px-3 py-2 text-base text-white sm:text-sm"
                />
                <input
                  type="url"
                  value={editGitHub}
                  onChange={(e) => setEditGitHub(e.target.value)}
                  placeholder="GitHub URL"
                  className="min-h-[44px] rounded-lg border border-white/15 bg-[#101817] px-3 py-2 text-base text-white sm:text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="font-wizarding inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#D6AD60] px-5 py-2 text-sm font-bold text-[#191919] sm:w-auto"
              >
                Resubmit for Review
              </button>
            </form>
          )}

          {/* Timeline */}
          <div className="border-t border-white/10 pt-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#BFC8C4]">
              Review Timeline
            </h3>
            <ul className="mt-3 space-y-2.5">
              {project.history.map((h) => (
                <li
                  key={h.id}
                  className="flex items-start gap-3 text-xs text-[#E8EDF4]/85"
                >
                  <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D6AD60]" />
                  <div>
                    <span className="font-semibold text-[#F4EBD5]">
                      {h.newStatus.replaceAll("_", " ")}
                    </span>{" "}
                    <span className="text-[#BFC8C4]">
                      • {new Date(h.createdAt).toLocaleString()}
                    </span>
                    {h.publicFeedback && (
                      <p className="mt-0.5 text-[#BFC8C4]">{h.publicFeedback}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
