import { EVENT_INFO } from "@/lib/constants";
import type { PublicScheduleItem } from "@/components/public/HomeSections";
import type { PublicSiteSettings } from "@/lib/settings";

export type DossierTheme = "emerald" | "navy" | "burgundy" | "amber";

export interface DossierAction {
  label: string;
  href: string;
  variant: "primary" | "secondary";
  icon?: "arrow" | "search" | "qr" | "ticket";
}

export interface EventDossierData {
  id: string;
  theme: DossierTheme;
  eyebrow: string;
  title: string;
  categoryLabel: string;
  iconName: string;
  summary: string;
  highlightsTitle?: string;
  highlights?: string[];
  eligibility: string;
  accessNote?: string;
  scheduleStatus?: string;
  actions?: DossierAction[];
}

function getScheduleHighlights(item: PublicScheduleItem): {
  title: string;
  items: string[];
} {
  switch (item.slug) {
    case "bhavesh-workshop":
      return {
        title: "Learning Objectives",
        items: [
          "Build practical engineering foundations on opening day.",
          "Explore applied engineering ideas through hands-on technical guidance.",
          "Prepare foundational concepts ahead of the campus hackathon sprints.",
        ],
      };
    case "thakkar-workshop":
      return {
        title: "Learning Objectives",
        items: [
          "Focus on modern software craftsmanship and clean engineering.",
          "Practice creative problem solving in a dedicated technical session.",
          "Build hackathon readiness for upcoming team sprints.",
        ],
      };
    case "bhavesh-hackathon":
      return {
        title: "Challenge Overview",
        items: [
          "Intensive student hackathon challenge for LJCCA builders.",
          "Collaborate in teams to prototype technology solutions.",
          "Build and iterate under active mentorship.",
        ],
      };
    case "thakkar-hackathon":
      return {
        title: "Challenge Overview",
        items: [
          "Second major hackathon sprint for LJCCA students.",
          "Push teamwork, engineering depth, and rapid implementation.",
          "Deliver working prototypes within the sprint format.",
        ],
      };
    case "tech-gallery-day-1":
      return {
        title: "Exhibition Overview",
        items: [
          "First day of the flagship Tech Gallery exhibition.",
          "Showcasing student technology projects and interactive booths.",
          "Live demonstrations open to LJCCA and external college visitors.",
        ],
      };
    case "tech-gallery-day-2":
      return {
        title: "Exhibition Overview",
        items: [
          "Second day of the flagship Tech Gallery exhibition.",
          "Welcoming visiting students from external colleges with valid QR passes.",
          "Explore student innovations, live demos, and creator booths.",
        ],
      };
    case "parents-workshop-and-winners":
      return {
        title: "Closing Day Overview",
        items: [
          "Dedicated Parents Workshop session on the closing day.",
          "Recognition of standout student achievements across the 7-day event.",
          "Official TECH WIZARD 2027 winner announcements.",
        ],
      };
    default:
      return {
        title: "Event Overview",
        items: [item.description],
      };
  }
}

function getCategoryLabel(item: PublicScheduleItem): string {
  switch (item.category) {
    case "WORKSHOP":
      return "Workshop";
    case "HACKATHON":
      return "Hackathon";
    case "TECH_GALLERY":
      return "Tech Gallery";
    case "CEREMONY":
      return "Closing Day";
    default:
      return item.category;
  }
}

export function buildScheduleDossier(
  item: PublicScheduleItem,
  source: "schedule" | "workshops" = "schedule"
): EventDossierData {
  const isGallery = item.isExternalAllowed;
  const highlights = getScheduleHighlights(item);
  const seatsLeft = Math.max(0, item.capacity - item.registeredCount);

  const theme: DossierTheme =
    source === "workshops"
      ? item.category === "CEREMONY"
        ? "burgundy"
        : "navy"
      : isGallery
        ? "amber"
        : "emerald";

  const actions: DossierAction[] | undefined = isGallery
    ? [
        {
          label: "Get Visitor Tickets",
          href: "/tickets",
          variant: "primary",
          icon: "ticket",
        },
        {
          label: "Find Existing Pass",
          href: "/tickets#lookup",
          variant: "secondary",
          icon: "qr",
        },
      ]
    : undefined;

  return {
    id: `${source}-${item.id}`,
    theme,
    eyebrow: `Day ${item.dayNumber} • ${item.displayDate}`,
    title: item.title,
    categoryLabel: getCategoryLabel(item),
    iconName: item.iconName,
    summary: item.description,
    highlightsTitle: highlights.title,
    highlights: highlights.items,
    eligibility: item.accessLabel,
    accessNote: isGallery
      ? EVENT_INFO.externalVisitorNotice
      : "Part of the official 7-day TECH WIZARD 2027 schedule hosted by LJCCA & AiRA Lab.",
    scheduleStatus: item.registrationOpen
      ? isGallery
        ? `Visitor Passes Open (${seatsLeft} seats left)`
        : "Active Academic Schedule"
      : "Registration Closed",
    actions,
  };
}

export function buildShowcasePathwayDossier(
  settings: PublicSiteSettings
): EventDossierData {
  return {
    id: "pathway-showcase",
    theme: "emerald",
    eyebrow: "Pathway 1 • Project Exhibitors",
    title: "Showcase Your Project",
    categoryLabel: "Tech Gallery Exhibition",
    iconName: "Flame",
    summary:
      `${settings.techGallerySubtitle} Built an inspiring software, AI, IoT, or creative technology solution? Register as a participant, submit your project and team details, and earn approval to exhibit live at Tech Gallery.`,
    highlightsTitle: "Submission & Approval Process",
    highlights: [
      "Individual and team participation supported.",
      "Receive a unique submission reference ID for real-time status tracking.",
      "Organizer review with official WhatsApp confirmation upon approval.",
    ],
    eligibility: "Individual & team project exhibitors",
    accessNote:
      "Complete your participant profile and project abstract through the official Project Participation Portal.",
    scheduleStatus: "Project Submissions & Tracking Active",
    actions: [
      {
        label: "Register Your Project",
        href: "/register-project",
        variant: "primary",
        icon: "arrow",
      },
      {
        label: "Track Submission",
        href: "/track",
        variant: "secondary",
        icon: "search",
      },
    ],
  };
}

export function buildVisitorPathwayDossier(): EventDossierData {
  return {
    id: "pathway-visit",
    theme: "burgundy",
    eyebrow: "Pathway 2 • External College Visitors",
    title: "Visit Tech Gallery",
    categoryLabel: "External Visitor Pass",
    iconName: "Ticket",
    summary:
      "Students from other colleges are welcome exclusively on 21 & 22 January 2027 to explore student projects, attend live tech demos, and connect with creators at LJCCA.",
    highlightsTitle: "Visitor Pass & Entry Details",
    highlights: [
      "Authorized visiting dates: 21 January 2027 & 22 January 2027 only.",
      "Instant digital invitation pass with an encrypted, server-verified QR code.",
      "Downloadable PDF invitation for campus entry check-in.",
    ],
    eligibility: "External college students (with valid visitor pass)",
    accessNote: EVENT_INFO.externalVisitorNotice,
    scheduleStatus: "Visitor Pass Registration Open",
    actions: [
      {
        label: "Get Visitor Tickets",
        href: "/tickets",
        variant: "primary",
        icon: "arrow",
      },
      {
        label: "Find Existing Pass",
        href: "/tickets#lookup",
        variant: "secondary",
        icon: "qr",
      },
    ],
  };
}
