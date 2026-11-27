import type { Metadata } from "next";
import { MotionConfig } from "framer-motion";
import "@fontsource/cinzel/500.css";
import "@fontsource/cinzel/600.css";
import "@fontsource/cinzel/700.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/cormorant-garamond/600-italic.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "./globals.css";
import { HarryPotterSnitchFlight } from "@/components/public/HarryPotterSnitchFlight";

export const metadata: Metadata = {
  title: {
    default: "TECH WIZARD 2027 | Hosted & Organized by LJCCA and AiRA Lab",
    template: "%s | TECH WIZARD 2027 — LJCCA & AiRA Lab",
  },
  description:
    "TECH WIZARD 2027 — Where Imagination Meets Innovation. Seven days of workshops, hackathons, and the flagship Tech Gallery hosted & organized by LJ College of Computer Application (LJCCA) and AiRA Lab, Ahmedabad.",
  keywords: [
    "TECH WIZARD 2027",
    "LJCCA",
    "LJ College of Computer Application",
    "AiRA Lab",
    "Tech Gallery Ahmedabad",
    "Student Hackathon",
  ],
  creator: "TL TECHNOLOGICS",
  openGraph: {
    type: "website",
    locale: "en_IN",
    title: "TECH WIZARD 2027 — Where Imagination Meets Innovation",
    description:
      "Seven days of workshops, hackathons, and the Tech Gallery (18–24 January 2027), hosted & organized by LJCCA and AiRA Lab.",
    siteName: "TECH WIZARD 2027",
    images: [
      {
        url: "/media/loader-poster.webp",
        width: 848,
        height: 478,
        alt: "TECH WIZARD 2027 — Hosted & Organized by LJCCA and AiRA Lab",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "TECH WIZARD 2027 | LJCCA & AiRA Lab",
    description:
      "Where Imagination Meets Innovation — 18–24 January 2027 at LJ College of Computer Application (LJCCA), Ahmedabad.",
    images: ["/media/loader-poster.webp"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link
          rel="preload"
          href="/fonts/harry-p.ttf"
          as="font"
          type="font/ttf"
          crossOrigin="anonymous"
        />
      </head>
      <body className="antialiased selection:bg-[#D6AD60]/30 selection:text-[#F4EBD5]">
        <MotionConfig reducedMotion="user">
          {children}
          <HarryPotterSnitchFlight />
        </MotionConfig>
      </body>
    </html>
  );
}
