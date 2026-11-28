import type { Metadata } from "next";
import { Suspense } from "react";
import { getPublicSiteSettings } from "@/lib/settings";
import { PublicNavbar } from "@/components/public/PublicNavbar";
import { PublicFooter } from "@/components/public/PublicFooter";
import { ProjectTrackerClient } from "@/components/public/ProjectTrackerClient";
import { TalkingSortingHat } from "@/components/public/TalkingSortingHat";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Track Project Submission",
  description:
    "Check your TECH WIZARD 2027 project approval status and organizer feedback from LJCCA & AiRA Lab.",
};

export default async function TrackProjectPage() {
  const settings = await getPublicSiteSettings();

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0E2F26] via-[#123B30] to-[#0B1E19] text-[#E8EDF4]">
      <PublicNavbar forceSolid />
      <main className="mx-auto max-w-4xl px-4 pt-24 pb-16 sm:px-6 sm:pt-28 sm:pb-20 lg:px-8">
        <div className="mb-7 text-center sm:mb-8">
          <span className="font-serif-accent text-xs font-semibold uppercase tracking-[0.2em] text-[#D6AD60] sm:tracking-[0.24em]">
            Submission Status Verification
          </span>
          <h1
            className="font-display mt-2 font-bold text-[#F4EBD5]"
            style={{ fontSize: "clamp(1.7rem, 4.5vw, 2.5rem)" }}
          >
            Track Your Project Submission
          </h1>
          <p className="mx-auto mt-2.5 max-w-xl text-sm text-[#BFC8C4] sm:mt-3">
            Enter your Reference ID and registered Email (or Tracking Token) to
            view your live review status and organizer feedback.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="rounded-xl border border-white/10 bg-[#101817]/80 p-8 text-center text-sm text-[#BFC8C4]">
              Loading submission tracker...
            </div>
          }
        >
          <ProjectTrackerClient />
        </Suspense>
      </main>
      <PublicFooter settings={settings} />
      <TalkingSortingHat />
    </div>
  );
}
