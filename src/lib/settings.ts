import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";

export interface PublicSiteSettings {
  eventLocation: string;
  contactEmail: string;
  contactPhone: string;
  instagramUrl: string;
  linkedinUrl: string;
  githubUrl: string;
  websiteUrl: string;
  projectRegistrationOpen: boolean;
  visitorRegistrationOpen: boolean;
  techGallerySubtitle: string;
}

export const DEFAULT_SETTINGS: PublicSiteSettings = {
  eventLocation:
    "LJ College of Computer Application (LJCCA), Ahmedabad, Gujarat, India",
  contactEmail: "contact@techwizard-ljcca.example",
  contactPhone: "+91 79 0000 2027",
  instagramUrl: "https://instagram.com",
  linkedinUrl: "https://linkedin.com",
  githubUrl: "https://github.com",
  websiteUrl: "https://ljku.edu.in",
  projectRegistrationOpen: true,
  visitorRegistrationOpen: true,
  techGallerySubtitle:
    "Explore student-built innovations, live prototypes, and creative engineering showcases at LJCCA.",
};

const fetchPublicSiteSettings = unstable_cache(
  async (): Promise<PublicSiteSettings> => {
    try {
      const rows = await prisma.systemSetting.findMany();
      const map = new Map<string, string>();
      for (const row of rows) {
        map.set(row.key, row.value);
      }

      return {
        eventLocation:
          map.get("event_location") || DEFAULT_SETTINGS.eventLocation,
        contactEmail: map.get("contact_email") || DEFAULT_SETTINGS.contactEmail,
        contactPhone: map.get("contact_phone") || DEFAULT_SETTINGS.contactPhone,
        instagramUrl:
          map.get("social_instagram") || DEFAULT_SETTINGS.instagramUrl,
        linkedinUrl: map.get("social_linkedin") || DEFAULT_SETTINGS.linkedinUrl,
        githubUrl: map.get("social_github") || DEFAULT_SETTINGS.githubUrl,
        websiteUrl: map.get("social_website") || DEFAULT_SETTINGS.websiteUrl,
        projectRegistrationOpen:
          (map.get("project_registration_open") ?? "true") === "true",
        visitorRegistrationOpen:
          (map.get("visitor_registration_open") ?? "true") === "true",
        techGallerySubtitle:
          map.get("tech_gallery_subtitle") ||
          DEFAULT_SETTINGS.techGallerySubtitle,
      };
    } catch {
      return DEFAULT_SETTINGS;
    }
  },
  ["public-site-settings"],
  { revalidate: 60, tags: ["public-settings"] }
);

export async function getPublicSiteSettings(): Promise<PublicSiteSettings> {
  return fetchPublicSiteSettings();
}
