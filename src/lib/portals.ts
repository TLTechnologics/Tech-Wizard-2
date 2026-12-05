import type { CSSProperties } from "react";

export type PortalId =
  | "schedule"
  | "workshops"
  | "hackathons"
  | "tech-gallery"
  | "tickets";

export interface PortalTheme {
  identity: string;
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  text: string;
  glow: string;
}

export interface PortalConfig {
  id: PortalId;
  numberLabel: string;
  title: string;
  subtitle: string;
  theme: PortalTheme;
  /** Percentage coordinates inside the 16:9 portal-hall.jpg artwork */
  hotspot: {
    leftPct: number;
    topPct: number;
    widthPct: number;
    heightPct: number;
  };
  /** Percentage coordinates & ray angle inside the 3:4 mobile-compass.jpg artwork */
  compass: {
    leftPct: number;
    topPct: number;
    widthPct: number;
    heightPct: number;
    rayAngleDeg: number;
  };
}

export const PORTAL_CONFIGS: readonly PortalConfig[] = [
  {
    id: "schedule",
    numberLabel: "Portal I",
    title: "The Official Schedule",
    subtitle: "7-Day Timeline • 18–24 Jan",
    theme: {
      identity: "Antique Gold / Amber",
      primary: "#D9A52E",
      secondary: "#A97819",
      background: "#211707",
      surface: "#30230E",
      text: "#FFF3D1",
      glow: "#FFC94D",
    },
    hotspot: { leftPct: 12.0, topPct: 31.5, widthPct: 13.0, heightPct: 37.5 },
    compass: { leftPct: 37.0, topPct: 29.5, widthPct: 26.0, heightPct: 10.5, rayAngleDeg: -90 },
  },
  {
    id: "workshops",
    numberLabel: "Portal II",
    title: "Workshops",
    subtitle: "Bhavesh & Thakkar Streams",
    theme: {
      identity: "Sapphire Blue",
      primary: "#318BE0",
      secondary: "#2466B2",
      background: "#091B35",
      surface: "#10294A",
      text: "#E7F1FF",
      glow: "#59B6FF",
    },
    hotspot: { leftPct: 27.5, topPct: 34.0, widthPct: 13.0, heightPct: 34.5 },
    compass: { leftPct: 7.0, topPct: 37.5, widthPct: 26.0, heightPct: 10.5, rayAngleDeg: -162 },
  },
  {
    id: "hackathons",
    numberLabel: "Portal III",
    title: "Hackathons",
    subtitle: "Build Sprints & Closing",
    theme: {
      identity: "Royal Purple",
      primary: "#A36AE8",
      secondary: "#7543B7",
      background: "#1D1034",
      surface: "#2B1948",
      text: "#F1E7FF",
      glow: "#C18AFF",
    },
    hotspot: { leftPct: 43.5, topPct: 34.5, widthPct: 13.0, heightPct: 34.0 },
    compass: { leftPct: 17.0, topPct: 50.0, widthPct: 26.0, heightPct: 10.5, rayAngleDeg: 126 },
  },
  {
    id: "tech-gallery",
    numberLabel: "Portal IV",
    title: "Tech Gallery",
    subtitle: "Showcase & Visitor Passes",
    theme: {
      identity: "Emerald Green",
      primary: "#28B78A",
      secondary: "#168365",
      background: "#09271F",
      surface: "#10392D",
      text: "#E2FFF2",
      glow: "#43E0A9",
    },
    hotspot: { leftPct: 59.5, topPct: 34.0, widthPct: 13.0, heightPct: 34.5 },
    compass: { leftPct: 57.0, topPct: 50.0, widthPct: 26.0, heightPct: 10.5, rayAngleDeg: 54 },
  },
  {
    id: "tickets",
    numberLabel: "Portal V",
    title: "Get Tickets",
    subtitle: "Visitor QR Entry Passes",
    theme: {
      identity: "Ruby Red",
      primary: "#D94B55",
      secondary: "#A72D3B",
      background: "#300D14",
      surface: "#46151E",
      text: "#FFE9E9",
      glow: "#FF6877",
    },
    hotspot: { leftPct: 75.0, topPct: 31.5, widthPct: 13.0, heightPct: 37.5 },
    compass: { leftPct: 67.0, topPct: 37.5, widthPct: 26.0, heightPct: 10.5, rayAngleDeg: -18 },
  },
] as const;

export function getPortalConfig(id: PortalId): PortalConfig {
  return PORTAL_CONFIGS.find((p) => p.id === id) ?? PORTAL_CONFIGS[0];
}

export function getPortalThemeVars(id: PortalId): CSSProperties {
  const { theme } = getPortalConfig(id);
  return {
    "--theme-primary": theme.primary,
    "--theme-secondary": theme.secondary,
    "--theme-background": theme.background,
    "--theme-surface": theme.surface,
    "--theme-text": theme.text,
    "--theme-glow": theme.glow,
  } as CSSProperties;
}
