import type { Metadata } from "next";
import { getPublicSiteSettings } from "@/lib/settings";
import { PublicNavbar } from "@/components/public/PublicNavbar";
import { PublicFooter } from "@/components/public/PublicFooter";
import { ProjectRegistrationWizard } from "@/components/public/ProjectRegistrationWizard";
import { TalkingSortingHat } from "@/components/public/TalkingSortingHat";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Register Your Project",
  description:
    "Submit your student technology project for Tech Gallery at TECH WIZARD 2027, hosted & organized by LJCCA and AiRA Lab.",
};

export default async function RegisterProjectPage() {
  const settings = await getPublicSiteSettings();

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0E2F26] via-[#123B30] to-[#0B1E19] text-[#E8EDF4]">
      <PublicNavbar forceSolid />
      <main className="mx-auto max-w-4xl px-4 pt-24 pb-16 sm:px-6 sm:pt-28 sm:pb-20 lg:px-8">
        <div className="mb-7 text-center sm:mb-8">
          <span className="font-serif-accent text-xs font-semibold uppercase tracking-[0.18em] text-[#D6AD60] sm:tracking-[0.24em]">
            Tech Gallery Exhibitor Portal • LJCCA &amp; AiRA Lab
          </span>
          <h1
            className="font-display mt-2 font-bold text-[#F4EBD5]"
            style={{ fontSize: "clamp(1.7rem, 4.5vw, 2.5rem)" }}
          >
            Register Your Project
          </h1>
          <p className="mx-auto mt-2.5 max-w-2xl text-sm leading-relaxed text-[#BFC8C4] sm:mt-3">
            Submit your technology project for review by the Tech Wizard
            organizing team at LJCCA and AiRA Lab. Approved projects will be
            confirmed for exhibition on 21 or 22 January 2027 via official
            WhatsApp notification.
          </p>
        </div>

        <ProjectRegistrationWizard
          registrationOpen={settings.projectRegistrationOpen}
        />
      </main>
      <PublicFooter settings={settings} />
      <TalkingSortingHat />
    </div>
  );
}
