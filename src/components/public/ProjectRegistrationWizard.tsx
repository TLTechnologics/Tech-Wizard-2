"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  ImagePlus,
  Loader2,
  Plus,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { PROJECT_CATEGORIES } from "@/lib/constants";

interface TeamMemberDraft {
  fullName: string;
  email: string;
  whatsappNumber: string;
  collegeName: string;
  courseDepartment: string;
  semesterYear: string;
  roleInTeam: string;
}

interface ConfirmationData {
  referenceId: string;
  trackingToken: string;
  status: string;
  project: {
    projectName: string;
    projectCategory: string;
    technologiesUsed: string[];
    isTeamProject: boolean;
    teamName: string | null;
    teamLeader: string | null;
    thumbnailUrl: string | null;
    teamMembers: Array<{ id: string; fullName: string; roleInTeam: string | null }>;
  };
  participant: {
    fullName: string;
    email: string;
    collegeName: string;
    collegeType: string;
  };
}

export function ProjectRegistrationWizard({
  registrationOpen,
}: {
  registrationOpen: boolean;
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Step 1 state
  const [participantId, setParticipantId] = useState("");
  const [participantDraftToken, setParticipantDraftToken] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [collegeName, setCollegeName] = useState(
    "LJ College of Computer Application (LJCCA)"
  );
  const [courseDepartment, setCourseDepartment] = useState("");
  const [semesterYear, setSemesterYear] = useState("");
  const [studentId, setStudentId] = useState("");
  const [collegeType, setCollegeType] = useState<"LJCCA" | "EXTERNAL">("LJCCA");

  // Step 2 state
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [projectCategory, setProjectCategory] = useState<string>(
    PROJECT_CATEGORIES[0]
  );
  const [techInput, setTechInput] = useState("");
  const [technologiesUsed, setTechnologiesUsed] = useState<string[]>([]);
  const [isTeamProject, setIsTeamProject] = useState(false);
  const [teamName, setTeamName] = useState("");
  const [teamLeader, setTeamLeader] = useState("");
  const [teamMembers, setTeamMembers] = useState<TeamMemberDraft[]>([]);
  const [demoUrl, setDemoUrl] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [additionalNotes, setAdditionalNotes] = useState("");
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);

  // Step 3 confirmation
  const [confirmation, setConfirmation] = useState<ConfirmationData | null>(null);

  if (!registrationOpen) {
    return (
      <div className="rounded-2xl border border-[#D6AD60]/35 bg-[#101817]/90 p-8 text-center text-[#F4EBD5]">
        <h2 className="font-display text-2xl font-bold text-[#F2CC65]">
          Project Submissions Currently Closed
        </h2>
        <p className="mt-3 text-sm text-[#E8EDF4]/80">
          The organizing team has temporarily closed new project submissions. If
          you have already submitted a project, you can track its review status
          below.
        </p>
        <Link
          href="/track"
          className="font-wizarding mt-6 inline-flex items-center gap-2 rounded-lg bg-[#D6AD60] px-5 py-2.5 text-sm font-semibold text-[#191919]"
        >
          <Search className="h-4 w-4" />
          Track Existing Submission
        </Link>
      </div>
    );
  }

  const handleStep1Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/participants/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          whatsappNumber,
          collegeName,
          courseDepartment,
          semesterYear,
          studentId,
          collegeType,
        }),
      });
      const data = (await res.json()) as {
        participantId?: string;
        participantDraftToken?: string;
        error?: string;
        existingReferenceId?: string;
        fieldErrors?: Record<string, string[]>;
      };

      if (!res.ok || !data.participantId || !data.participantDraftToken) {
        const firstFieldErr = data.fieldErrors
          ? Object.values(data.fieldErrors).flat()[0]
          : null;
        setError(
          firstFieldErr ||
            data.error ||
            "Unable to save participant registration."
        );
        return;
      }

      setParticipantId(data.participantId);
      setParticipantDraftToken(data.participantDraftToken);
      if (!teamLeader) setTeamLeader(fullName);
      setStep(2);
    } catch {
      setError("Network error while registering participant details.");
    } finally {
      setLoading(false);
    }
  };

  const addTechnology = (raw: string) => {
    const items = raw
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    if (items.length === 0) return;
    setTechnologiesUsed((prev) => {
      const merged = [...prev];
      for (const item of items) {
        if (!merged.includes(item) && merged.length < 20) {
          merged.push(item);
        }
      }
      return merged;
    });
    setTechInput("");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("Thumbnail image must be 5 MB or smaller.");
      return;
    }
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setError("Please choose a PNG, JPEG, or WebP image.");
      return;
    }
    setError(null);
    setThumbnailFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      setThumbnailPreview(typeof reader.result === "string" ? reader.result : null);
    };
    reader.readAsDataURL(file);
  };

  const addTeamMember = () => {
    if (teamMembers.length >= 6) return;
    setTeamMembers((prev) => [
      ...prev,
      {
        fullName: "",
        email: "",
        whatsappNumber: "",
        collegeName,
        courseDepartment: "",
        semesterYear: "",
        roleInTeam: "",
      },
    ]);
  };

  const handleStep2Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const finalTechs =
      techInput.trim().length > 0
        ? Array.from(
            new Set([
              ...technologiesUsed,
              ...techInput
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
            ])
          )
        : technologiesUsed;

    if (finalTechs.length === 0) {
      setError("Please add at least one technology used in your project.");
      return;
    }

    setLoading(true);
    try {
      const payloadObj = {
        participantId,
        projectName,
        projectDescription,
        projectCategory,
        technologiesUsed: finalTechs,
        isTeamProject,
        teamName: isTeamProject ? teamName : undefined,
        teamLeader: isTeamProject ? teamLeader : undefined,
        teamMembers: isTeamProject ? teamMembers : [],
        demoUrl,
        githubUrl,
        additionalNotes,
      };

      const formData = new FormData();
      formData.append("participantDraftToken", participantDraftToken);
      formData.append("payload", JSON.stringify(payloadObj));
      if (thumbnailFile) {
        formData.append("thumbnail", thumbnailFile);
      }

      const res = await fetch("/api/projects/submit", {
        method: "POST",
        body: formData,
      });

      const data = (await res.json()) as ConfirmationData & {
        error?: string;
        fieldErrors?: Record<string, string[]>;
      };

      if (!res.ok || !data.referenceId) {
        const firstFieldErr = data.fieldErrors
          ? Object.values(data.fieldErrors).flat()[0]
          : null;
        setError(firstFieldErr || data.error || "Unable to submit project.");
        return;
      }

      setConfirmation(data);
      setStep(3);
    } catch {
      setError("Network error while submitting your project.");
    } finally {
      setLoading(false);
    }
  };

  const trackingUrl = confirmation
    ? `/track?referenceId=${encodeURIComponent(confirmation.referenceId)}&token=${encodeURIComponent(confirmation.trackingToken)}`
    : "/track";

  return (
    <div className="space-y-8">
      {/* Stepper Header */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {[
          { num: 1, label: "Participant Profile", desktopLabel: "Participant Registration" },
          { num: 2, label: "Project Details", desktopLabel: "Project Submission" },
          { num: 3, label: "Confirmation", desktopLabel: "Confirmation & Status" },
        ].map((item) => {
          const active = step === item.num;
          const completed = step > item.num;
          return (
            <div
              key={item.num}
              className={`rounded-xl border px-2 py-2.5 text-center transition-colors sm:px-3 sm:py-3 ${
                active
                  ? "border-[#E4B83F] bg-[#1B5E46]/70 text-[#F4EBD5]"
                  : completed
                    ? "border-[#BFC8C4]/50 bg-[#123B30]/70 text-[#BFC8C4]"
                    : "border-white/10 bg-[#101817]/60 text-[#E8EDF4]/50"
              }`}
            >
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#F2CC65] sm:text-[11px]">
                Step {item.num}
              </span>
              <span className="mt-0.5 block text-[11px] leading-tight font-semibold sm:hidden">
                {item.label}
              </span>
              <span className="mt-0.5 hidden text-xs font-semibold sm:block sm:text-sm">
                {item.desktopLabel}
              </span>
            </div>
          );
        })}
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-400/50 bg-rose-950/60 p-4 text-sm text-rose-100"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
          <span>{error}</span>
        </div>
      )}

      {/* STEP 1 */}
      {step === 1 && (
        <form
          onSubmit={handleStep1Submit}
          className="space-y-6 rounded-2xl border border-[#BFC8C4]/25 bg-[#101817]/90 p-4 shadow-xl sm:p-8"
        >
          <div>
            <h2 className="font-display text-xl font-bold text-[#F4EBD5]">
              Step 1 — Participant Details
            </h2>
            <p className="mt-1 text-sm text-[#BFC8C4]">
              Provide accurate student contact information. WhatsApp approval
              confirmations will be sent to this number.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#BFC8C4]">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Aarav Patel"
                className="min-h-[44px] w-full rounded-lg border border-white/15 bg-[#0B1413] px-3.5 py-2.5 text-base text-white focus:border-[#D6AD60] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#BFC8C4]">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="aarav@example.edu"
                className="min-h-[44px] w-full rounded-lg border border-white/15 bg-[#0B1413] px-3.5 py-2.5 text-base text-white focus:border-[#D6AD60] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#BFC8C4]">
                WhatsApp Number *
              </label>
              <input
                type="tel"
                required
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="+91 98765 43210"
                className="min-h-[44px] w-full rounded-lg border border-white/15 bg-[#0B1413] px-3.5 py-2.5 text-base text-white focus:border-[#D6AD60] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#BFC8C4]">
                College Classification *
              </label>
              <select
                value={collegeType}
                onChange={(e) => {
                  const val = e.target.value as "LJCCA" | "EXTERNAL";
                  setCollegeType(val);
                  if (val === "LJCCA") {
                    setCollegeName(
                      "LJ College of Computer Application (LJCCA)"
                    );
                  } else if (
                    collegeName ===
                    "LJ College of Computer Application (LJCCA)"
                  ) {
                    setCollegeName("");
                  }
                }}
                className="min-h-[44px] w-full rounded-lg border border-white/15 bg-[#0B1413] px-3.5 py-2.5 text-base text-white focus:border-[#D6AD60] focus:outline-none sm:text-sm"
              >
                <option value="LJCCA">LJCCA Student</option>
                <option value="EXTERNAL">External College Student</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#BFC8C4]">
                College / Institution Name *
              </label>
              <input
                type="text"
                required
                value={collegeName}
                onChange={(e) => setCollegeName(e.target.value)}
                placeholder="Enter your college name"
                className="min-h-[44px] w-full rounded-lg border border-white/15 bg-[#0B1413] px-3.5 py-2.5 text-base text-white focus:border-[#D6AD60] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#BFC8C4]">
                Course / Department *
              </label>
              <input
                type="text"
                required
                value={courseDepartment}
                onChange={(e) => setCourseDepartment(e.target.value)}
                placeholder="e.g. BCA / MCA / B.Sc IT"
                className="min-h-[44px] w-full rounded-lg border border-white/15 bg-[#0B1413] px-3.5 py-2.5 text-base text-white focus:border-[#D6AD60] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#BFC8C4]">
                Semester / Year *
              </label>
              <input
                type="text"
                required
                value={semesterYear}
                onChange={(e) => setSemesterYear(e.target.value)}
                placeholder="e.g. Semester 4 / 2nd Year"
                className="min-h-[44px] w-full rounded-lg border border-white/15 bg-[#0B1413] px-3.5 py-2.5 text-base text-white focus:border-[#D6AD60] focus:outline-none sm:text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#BFC8C4]">
                Student ID (Optional)
              </label>
              <input
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="Enrollment or Roll Number"
                className="min-h-[44px] w-full rounded-lg border border-white/15 bg-[#0B1413] px-3.5 py-2.5 text-base text-white focus:border-[#D6AD60] focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          <div className="flex flex-col-reverse items-stretch justify-between gap-3 border-t border-white/10 pt-5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
            <Link
              href="/track"
              className="inline-flex min-h-[40px] items-center justify-center text-xs font-medium text-[#D6AD60] hover:underline sm:justify-start"
            >
              Already submitted a project? Track status →
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="font-wizarding inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#D6AD60] px-6 py-2.5 text-sm font-bold text-[#191919] transition-colors hover:bg-[#F2CC65] disabled:opacity-50"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Save &amp; Continue to Project Details
            </button>
          </div>
        </form>
      )}

      {/* STEP 2 */}
      {step === 2 && (
        <form
          onSubmit={handleStep2Submit}
          className="space-y-6 rounded-2xl border border-[#BFC8C4]/25 bg-[#101817]/90 p-4 shadow-xl sm:p-8"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4">
            <div className="min-w-0">
              <h2 className="font-display text-xl font-bold text-[#F4EBD5]">
                Step 2 — Project Submission
              </h2>
              <p className="mt-1 break-words text-sm text-[#BFC8C4]">
                Registered Participant: <strong className="text-[#F4EBD5]">{fullName}</strong> ({email})
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="min-h-[40px] rounded-lg border border-white/15 px-3.5 py-1.5 text-xs text-[#BFC8C4] hover:bg-white/10"
            >
              Edit Profile
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#BFC8C4]">
                Project Name *
              </label>
              <input
                type="text"
                required
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="e.g. Campus Energy Sentinel"
                className="min-h-[44px] w-full rounded-lg border border-white/15 bg-[#0B1413] px-3.5 py-2.5 text-base text-white focus:border-[#D6AD60] focus:outline-none sm:text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#BFC8C4]">
                Project Category *
              </label>
              <select
                value={projectCategory}
                onChange={(e) => setProjectCategory(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-white/15 bg-[#0B1413] px-3.5 py-2.5 text-base text-white focus:border-[#D6AD60] focus:outline-none sm:text-sm"
              >
                {PROJECT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#BFC8C4]">
                Project Description * (min 20 characters)
              </label>
              <textarea
                rows={4}
                required
                minLength={20}
                value={projectDescription}
                onChange={(e) => setProjectDescription(e.target.value)}
                placeholder="Describe the problem you solve, how your solution works, and what visitors will see live at Tech Gallery..."
                className="w-full rounded-lg border border-white/15 bg-[#0B1413] px-3.5 py-2.5 text-base text-white focus:border-[#D6AD60] focus:outline-none sm:text-sm"
              />
            </div>

            {/* Technologies Used */}
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#BFC8C4]">
                Technologies Used * (press Enter or comma to add)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === ",") {
                      e.preventDefault();
                      addTechnology(techInput);
                    }
                  }}
                  placeholder="Next.js, PostgreSQL, Python, ESP32..."
                  className="min-h-[44px] min-w-0 flex-1 rounded-lg border border-white/15 bg-[#0B1413] px-3.5 py-2.5 text-base text-white focus:border-[#D6AD60] focus:outline-none sm:text-sm"
                />
                <button
                  type="button"
                  onClick={() => addTechnology(techInput)}
                  className="min-h-[44px] shrink-0 rounded-lg border border-[#D6AD60]/50 px-4 text-xs font-semibold text-[#F2CC65] hover:bg-[#D6AD60]/10"
                >
                  Add
                </button>
              </div>
              {technologiesUsed.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {technologiesUsed.map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#D6AD60]/40 bg-[#1B5E46]/60 px-3 py-1 text-xs text-[#F4EBD5]"
                    >
                      {t}
                      <button
                        type="button"
                        onClick={() =>
                          setTechnologiesUsed((prev) =>
                            prev.filter((item) => item !== t)
                          )
                        }
                        aria-label={`Remove ${t}`}
                        className="text-[#F4EBD5]/70 hover:text-white"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Team Participation Toggle */}
            <div className="sm:col-span-2">
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/15 bg-[#0B1413] p-4">
                <input
                  type="checkbox"
                  checked={isTeamProject}
                  onChange={(e) => setIsTeamProject(e.target.checked)}
                  className="h-4 w-4 accent-[#D6AD60]"
                />
                <div>
                  <span className="flex items-center gap-2 text-sm font-semibold text-[#F4EBD5]">
                    <Users className="h-4 w-4 text-[#D6AD60]" />
                    This is a Team Project
                  </span>
                  <span className="text-xs text-[#BFC8C4]">
                    Leave unchecked for individual participation.
                  </span>
                </div>
              </label>
            </div>

            {isTeamProject && (
              <div className="space-y-4 rounded-xl border border-[#D6AD60]/30 bg-[#0B1413]/70 p-4 sm:col-span-2">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-[#BFC8C4]">
                      Team Name *
                    </label>
                    <input
                      type="text"
                      required={isTeamProject}
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      placeholder="e.g. Arcane Engineers"
                      className="w-full rounded-lg border border-white/15 bg-[#101817] px-3 py-2 text-sm text-white focus:border-[#D6AD60] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-[#BFC8C4]">
                      Team Leader *
                    </label>
                    <input
                      type="text"
                      required={isTeamProject}
                      value={teamLeader}
                      onChange={(e) => setTeamLeader(e.target.value)}
                      placeholder="Team Leader Full Name"
                      className="w-full rounded-lg border border-white/15 bg-[#101817] px-3 py-2 text-sm text-white focus:border-[#D6AD60] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#D6AD60]">
                    Team Members ({teamMembers.length}/6)
                  </span>
                  <button
                    type="button"
                    onClick={addTeamMember}
                    disabled={teamMembers.length >= 6}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#D6AD60]/40 px-3 py-1 text-xs font-semibold text-[#F2CC65] hover:bg-[#D6AD60]/10 disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Member
                  </button>
                </div>

                {teamMembers.map((member, idx) => (
                  <div
                    key={idx}
                    className="grid gap-3 rounded-lg border border-white/10 bg-[#101817] p-3 sm:grid-cols-3"
                  >
                    <input
                      type="text"
                      required
                      placeholder="Member Full Name *"
                      value={member.fullName}
                      onChange={(e) =>
                        setTeamMembers((prev) =>
                          prev.map((m, i) =>
                            i === idx ? { ...m, fullName: e.target.value } : m
                          )
                        )
                      }
                      className="rounded-md border border-white/15 bg-[#0B1413] px-2.5 py-1.5 text-xs text-white"
                    />
                    <input
                      type="email"
                      required
                      placeholder="Member Email *"
                      value={member.email}
                      onChange={(e) =>
                        setTeamMembers((prev) =>
                          prev.map((m, i) =>
                            i === idx ? { ...m, email: e.target.value } : m
                          )
                        )
                      }
                      className="rounded-md border border-white/15 bg-[#0B1413] px-2.5 py-1.5 text-xs text-white"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Role (e.g. Backend)"
                        value={member.roleInTeam}
                        onChange={(e) =>
                          setTeamMembers((prev) =>
                            prev.map((m, i) =>
                              i === idx
                                ? { ...m, roleInTeam: e.target.value }
                                : m
                            )
                          )
                        }
                        className="flex-1 rounded-md border border-white/15 bg-[#0B1413] px-2.5 py-1.5 text-xs text-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setTeamMembers((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        aria-label="Remove team member"
                        className="rounded-md border border-rose-500/30 p-1.5 text-rose-300 hover:bg-rose-950/60"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Thumbnail Upload */}
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#BFC8C4]">
                Project Thumbnail (PNG / JPEG / WebP, max 5 MB)
              </label>
              <div className="flex flex-wrap items-center gap-4">
                <label className="inline-flex min-h-[44px] w-full max-w-full cursor-pointer items-center gap-2 rounded-lg border border-dashed border-[#D6AD60]/50 bg-[#0B1413] px-4 py-3 text-xs font-semibold text-[#F2CC65] hover:bg-[#123B30]/40 sm:w-auto">
                  <ImagePlus className="h-4 w-4 shrink-0" />
                  <span className="max-w-[220px] truncate">
                    {thumbnailFile ? thumbnailFile.name : "Upload Project Preview"}
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
                {thumbnailPreview && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={thumbnailPreview}
                    alt="Project thumbnail preview"
                    className="h-16 w-28 rounded-lg border border-[#D6AD60]/40 object-cover"
                  />
                )}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#BFC8C4]">
                Demo URL (Optional)
              </label>
              <input
                type="url"
                value={demoUrl}
                onChange={(e) => setDemoUrl(e.target.value)}
                placeholder="https://your-demo.example"
                className="min-h-[44px] w-full rounded-lg border border-white/15 bg-[#0B1413] px-3.5 py-2.5 text-base text-white focus:border-[#D6AD60] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#BFC8C4]">
                GitHub URL (Optional)
              </label>
              <input
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/org/repo"
                className="min-h-[44px] w-full rounded-lg border border-white/15 bg-[#0B1413] px-3.5 py-2.5 text-base text-white focus:border-[#D6AD60] focus:outline-none sm:text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#BFC8C4]">
                Additional Notes (Hardware / Power / Setup Requirements)
              </label>
              <textarea
                rows={2}
                value={additionalNotes}
                onChange={(e) => setAdditionalNotes(e.target.value)}
                placeholder="Any special booth or demonstration requirements..."
                className="w-full rounded-lg border border-white/15 bg-[#0B1413] px-3.5 py-2.5 text-base text-white focus:border-[#D6AD60] focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end border-t border-white/10 pt-5">
            <button
              type="submit"
              disabled={loading}
              className="font-wizarding inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#D6AD60] px-6 py-2.5 text-sm font-bold text-[#191919] transition-colors hover:bg-[#F2CC65] disabled:opacity-50 sm:w-auto"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Submit Project for Review
            </button>
          </div>
        </form>
      )}

      {/* STEP 3 */}
      {step === 3 && confirmation && (
        <div className="rounded-2xl border-2 border-[#D6AD60] bg-[#101817]/95 p-4 shadow-2xl sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-8 w-8 text-emerald-400" />
              <div>
                <h2 className="font-display text-xl font-bold text-[#F4EBD5] sm:text-2xl">
                  Project Submission Received
                </h2>
                <p className="text-xs text-[#BFC8C4]">
                  Save your Reference ID and Tracking Token to monitor organizer
                  approval.
                </p>
              </div>
            </div>
            <span className="rounded-full border border-amber-400/50 bg-amber-500/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
              PENDING APPROVAL
            </span>
          </div>

          <div className="mt-6 grid gap-4 rounded-xl border border-[#D6AD60]/35 bg-[#0B1413] p-5 sm:grid-cols-2">
            <div>
              <span className="block text-xs uppercase text-[#BFC8C4]">
                Submission Reference ID
              </span>
              <div className="mt-1 flex items-center gap-2">
                <code className="font-mono text-lg font-bold text-[#F2CC65]">
                  {confirmation.referenceId}
                </code>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(confirmation.referenceId);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1800);
                  }}
                  className="rounded border border-white/15 p-1 text-xs text-[#BFC8C4] hover:text-white"
                  title="Copy Reference ID"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                {copied && (
                  <span className="text-xs text-emerald-400">Copied</span>
                )}
              </div>
            </div>

            <div>
              <span className="block text-xs uppercase text-[#BFC8C4]">
                Secure Tracking Token
              </span>
              <code className="mt-1 block break-all font-mono text-xs text-[#E8EDF4]">
                {confirmation.trackingToken}
              </code>
            </div>

            <div>
              <span className="block text-xs uppercase text-[#BFC8C4]">
                Participant
              </span>
              <p className="mt-1 text-sm font-medium text-[#F4EBD5]">
                {confirmation.participant.fullName} (
                {confirmation.participant.collegeName})
              </p>
            </div>

            <div>
              <span className="block text-xs uppercase text-[#BFC8C4]">
                Project & Category
              </span>
              <p className="mt-1 text-sm font-medium text-[#F4EBD5]">
                {confirmation.project.projectName} —{" "}
                {confirmation.project.projectCategory}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <Link
              href={trackingUrl}
              className="inline-flex items-center gap-2 rounded-lg bg-[#D6AD60] px-5 py-2.5 text-sm font-bold text-[#191919] hover:bg-[#F2CC65]"
            >
              <Search className="h-4 w-4" />
              Open Live Submission Tracker
            </Link>
            <Link
              href="/"
              className="text-sm font-medium text-[#BFC8C4] hover:text-[#F4EBD5]"
            >
              Return to TECH WIZARD Homepage →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
