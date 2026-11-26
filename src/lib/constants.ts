export const EVENT_INFO = {
  name: "TECH WIZARD 2027",
  shortName: "TECH WIZARD",
  tagline: "Where Imagination Meets Innovation.",
  description:
    "Seven days of innovation, creativity, technology, and extraordinary ideas.",
  organizer: "LJ College of Computer Application (LJCCA) and AiRA Lab",
  organizersShort: "LJCCA | AiRA Lab",
  websiteCredit: "Website Designed & Developed by TL TECHNOLOGICS",
  institution: "LJ College of Computer Application (LJCCA)",
  institutionShort: "LJCCA",
  partnerLab: "AiRA Lab",
  location: "Ahmedabad, Gujarat, India",
  timezone: "Asia/Kolkata",
  startDateIso: "2027-01-18T00:00:00+05:30",
  endDateIso: "2027-01-24T23:59:59+05:30",
  dateRangeLabel: "18 January 2027 – 24 January 2027",
  externalVisitorNotice:
    "Students from other colleges are welcome exclusively on 21 & 22 January 2027.",
} as const;

export const ALLOWED_EXTERNAL_VISITOR_DATES = [
  "2027-01-21",
  "2027-01-22",
] as const;

export type AllowedExternalDate = (typeof ALLOWED_EXTERNAL_VISITOR_DATES)[number];

export const HOUSE_THEMES = {
  burgundyGold: {
    name: "Burgundy & Gold",
    primary: "#740F20",
    secondary: "#9E1B32",
    accent: "#D6AD60",
    surface: "#F4EBD5",
  },
  emeraldSilver: {
    name: "Emerald & Silver",
    primary: "#123B30",
    secondary: "#1B5E46",
    accent: "#BFC8C4",
    surface: "#101817",
  },
  midnightBronze: {
    name: "Midnight Blue & Bronze",
    primary: "#102B4C",
    secondary: "#244E78",
    accent: "#A87545",
    surface: "#E8EDF4",
  },
  goldenBlack: {
    name: "Golden Yellow & Black",
    primary: "#E4B83F",
    secondary: "#F2CC65",
    accent: "#191919",
    surface: "#F8F0D9",
  },
} as const;

export interface OfficialScheduleSeed {
  dayNumber: number;
  eventDate: string;
  displayDate: string;
  title: string;
  slug: string;
  category: "WORKSHOP" | "HACKATHON" | "TECH_GALLERY" | "CEREMONY";
  description: string;
  accessCategory: "LJCCA_ONLY" | "LJCCA_AND_EXTERNAL" | "AUTHORIZED_ATTENDEES";
  accessLabel: string;
  isExternalAllowed: boolean;
  registrationOpen: boolean;
  capacity: number;
  houseTheme: keyof typeof HOUSE_THEMES;
  iconName: string;
  sortOrder: number;
}

export const OFFICIAL_SCHEDULE_SEED: OfficialScheduleSeed[] = [
  {
    dayNumber: 1,
    eventDate: "2027-01-18",
    displayDate: "18 January 2027",
    title: "Bhavesh Workshop",
    slug: "bhavesh-workshop",
    category: "WORKSHOP",
    description:
      "Opening day hands-on technical workshop designed for LJCCA students to build practical foundations and explore applied engineering ideas.",
    accessCategory: "LJCCA_ONLY",
    accessLabel: "LJCCA Students Only",
    isExternalAllowed: false,
    registrationOpen: true,
    capacity: 250,
    houseTheme: "burgundyGold",
    iconName: "Sparkles",
    sortOrder: 1,
  },
  {
    dayNumber: 2,
    eventDate: "2027-01-19",
    displayDate: "19 January 2027",
    title: "Thakkar Workshop",
    slug: "thakkar-workshop",
    category: "WORKSHOP",
    description:
      "Focused technical session for LJCCA students emphasizing modern software craftsmanship, creative problem solving, and hackathon readiness.",
    accessCategory: "LJCCA_ONLY",
    accessLabel: "LJCCA Students Only",
    isExternalAllowed: false,
    registrationOpen: true,
    capacity: 250,
    houseTheme: "midnightBronze",
    iconName: "BookOpen",
    sortOrder: 2,
  },
  {
    dayNumber: 3,
    eventDate: "2027-01-20",
    displayDate: "20 January 2027",
    title: "Bhavesh Hackathon",
    slug: "bhavesh-hackathon",
    category: "HACKATHON",
    description:
      "Intensive student hackathon challenge where LJCCA builders collaborate to prototype innovative technology solutions under mentorship.",
    accessCategory: "LJCCA_ONLY",
    accessLabel: "LJCCA Students Only",
    isExternalAllowed: false,
    registrationOpen: true,
    capacity: 220,
    houseTheme: "emeraldSilver",
    iconName: "Code2",
    sortOrder: 3,
  },
  {
    dayNumber: 4,
    eventDate: "2027-01-21",
    displayDate: "21 January 2027",
    title: "Tech Gallery – Showcasing Day 1",
    slug: "tech-gallery-day-1",
    category: "TECH_GALLERY",
    description:
      "First day of the flagship Tech Gallery exhibition showcasing student technology projects, live demonstrations, and interactive booths.",
    accessCategory: "LJCCA_AND_EXTERNAL",
    accessLabel: "LJCCA + External College Students",
    isExternalAllowed: true,
    registrationOpen: true,
    capacity: 600,
    houseTheme: "goldenBlack",
    iconName: "Compass",
    sortOrder: 4,
  },
  {
    dayNumber: 5,
    eventDate: "2027-01-22",
    displayDate: "22 January 2027",
    title: "Tech Gallery – Showcasing Day 2",
    slug: "tech-gallery-day-2",
    category: "TECH_GALLERY",
    description:
      "Second day of the flagship Tech Gallery exhibition welcoming visiting students from external colleges to explore student innovations.",
    accessCategory: "LJCCA_AND_EXTERNAL",
    accessLabel: "LJCCA + External College Students",
    isExternalAllowed: true,
    registrationOpen: true,
    capacity: 600,
    houseTheme: "goldenBlack",
    iconName: "Trophy",
    sortOrder: 5,
  },
  {
    dayNumber: 6,
    eventDate: "2027-01-23",
    displayDate: "23 January 2027",
    title: "Thakkar Hackathon",
    slug: "thakkar-hackathon",
    category: "HACKATHON",
    description:
      "Second major hackathon sprint for LJCCA students, pushing teamwork, engineering depth, and rapid implementation.",
    accessCategory: "LJCCA_ONLY",
    accessLabel: "LJCCA Students Only",
    isExternalAllowed: false,
    registrationOpen: true,
    capacity: 220,
    houseTheme: "midnightBronze",
    iconName: "Cpu",
    sortOrder: 6,
  },
  {
    dayNumber: 7,
    eventDate: "2027-01-24",
    displayDate: "24 January 2027",
    title: "Parents Workshop & Winner Announcements",
    slug: "parents-workshop-and-winners",
    category: "CEREMONY",
    description:
      "Closing day featuring the Parents Workshop, recognition of standout student achievements, and official winner announcements.",
    accessCategory: "AUTHORIZED_ATTENDEES",
    accessLabel: "LJCCA / Authorized Attendees",
    isExternalAllowed: false,
    registrationOpen: true,
    capacity: 350,
    houseTheme: "burgundyGold",
    iconName: "Award",
    sortOrder: 7,
  },
];

export const PROJECT_CATEGORIES = [
  "Artificial Intelligence & Machine Learning",
  "Web & Full-Stack Engineering",
  "Mobile & Cross-Platform Apps",
  "IoT, Robotics & Embedded Systems",
  "Cybersecurity & Cloud Infrastructure",
  "AR / VR & Interactive Experiences",
  "FinTech, EdTech & Social Impact",
  "Data Science & Analytics",
] as const;

export const ROLE_PERMISSIONS = {
  SUPER_ADMIN: [
    "dashboard.view",
    "projects.view",
    "projects.approve",
    "visitors.view",
    "visitors.export",
    "visitors.lookup",
    "checkin.scan",
    "events.edit",
    "events.override_access_rules",
    "staff.manage",
    "settings.edit",
    "whatsapp.view",
    "whatsapp.retry",
    "notifications.view",
  ],
  EVENT_ADMIN: [
    "dashboard.view",
    "projects.view",
    "projects.approve",
    "visitors.view",
    "visitors.export",
    "visitors.lookup",
    "checkin.scan",
    "events.edit",
    "whatsapp.view",
    "whatsapp.retry",
    "notifications.view",
  ],
  CHECKIN_STAFF: [
    "dashboard.view",
    "visitors.lookup",
    "checkin.scan",
    "notifications.view",
  ],
} as const;

export type PermissionKey = (typeof ROLE_PERMISSIONS.SUPER_ADMIN)[number];

export function formatDisplayVisitDate(isoDate: string): string {
  if (isoDate === "2027-01-21") return "21 January 2027";
  if (isoDate === "2027-01-22") return "22 January 2027";
  if (isoDate === "2027-01-21 & 2027-01-22") {
    return "21 & 22 January 2027";
  }
  return isoDate;
}

export function buildProjectApprovalWhatsAppMessage(params: {
  participantName: string;
  projectName: string;
  approvedShowcaseDate: string;
}): string {
  const formattedDate = formatDisplayVisitDate(params.approvedShowcaseDate);
  return `Congratulations, ${params.participantName}!

Your project '${params.projectName}' has been approved for Tech Wizard 2027, hosted & organized by LJCCA and AiRA Lab.

Your participation is confirmed for Tech Gallery on ${formattedDate} at LJ College of Computer Application (LJCCA).

We are excited to have you showcase your innovation!

— Team Tech Wizard
LJCCA | AiRA Lab`;
}
