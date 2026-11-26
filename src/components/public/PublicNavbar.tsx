"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Sparkles, X, Shield } from "lucide-react";

const NAV_LINKS = [
  { label: "Home", href: "/#home", sectionId: "home" },
  { label: "About", href: "/#about", sectionId: "about" },
  { label: "Schedule", href: "/#schedule", sectionId: "schedule" },
  { label: "Workshops", href: "/#workshops", sectionId: "workshops" },
  { label: "Tech Gallery", href: "/#tech-gallery", sectionId: "tech-gallery" },
  { label: "Get Tickets", href: "/tickets", sectionId: "tickets" },
  { label: "Contact", href: "/#contact", sectionId: "contact" },
];

export function PublicNavbar({ forceSolid = false }: { forceSolid?: boolean }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(forceSolid);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");

  useEffect(() => {
    if (forceSolid) {
      setScrolled(true);
      return;
    }

    const sentinel = document.getElementById("hero-nav-sentinel");
    if (!sentinel) {
      setScrolled(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setScrolled(!entry?.isIntersecting);
      },
      { threshold: 0 }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [forceSolid, pathname]);

  useEffect(() => {
    if (pathname !== "/") return;

    const sectionIds = ["home", "about", "schedule", "workshops", "tech-gallery", "contact"];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: 0.01 }
    );

    for (const el of elements) {
      sectionObserver.observe(el);
    }

    return () => sectionObserver.disconnect();
  }, [pathname]);

  const isLinkActive = (link: (typeof NAV_LINKS)[number]) => {
    if (link.href === "/tickets") {
      return pathname.startsWith("/tickets");
    }
    if (pathname !== "/") return false;
    return activeSection === link.sectionId;
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        scrolled
          ? "border-b border-[#D6AD60]/25 bg-[#091526]/92 shadow-lg backdrop-blur-md"
          : "bg-gradient-to-b from-[#081322]/85 to-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Tech Wizard Crest Logo */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 text-[#F4EBD5] focus:outline-none"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D6AD60]/55 bg-[#102B4C] text-[#F2CC65] transition-colors group-hover:border-[#F2CC65]">
            <Sparkles className="h-4 w-4" />
          </span>
          <div className="leading-tight">
            <span className="font-display block text-sm font-bold tracking-[0.12em] text-[#F4EBD5] sm:text-base">
              TECH WIZARD
            </span>
            <span className="block text-[10px] font-medium tracking-[0.18em] text-[#D6AD60]">
              2027 • LJCCA
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_LINKS.map((link) => {
            const active = isLinkActive(link);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#D6AD60]/15 text-[#F2CC65]"
                    : "text-[#E8EDF4]/85 hover:bg-white/5 hover:text-[#F4EBD5]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="/register-project"
            className="rounded-lg border border-[#D6AD60]/55 bg-[#740F20]/90 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#F4EBD5] transition-colors hover:bg-[#9E1B32]"
          >
            Submit Project
          </Link>
          <Link
            href="/admin/login"
            title="Organizer Admin Portal"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#E8EDF4]/55 transition-colors hover:text-[#D6AD60]"
          >
            <Shield className="h-3.5 w-3.5" />
            Admin
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          className="rounded-lg border border-[#D6AD60]/30 bg-[#102B4C]/70 p-2 text-[#F4EBD5] lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#D6AD60]/20 bg-[#091526]/98 px-4 py-4 lg:hidden">
          <div className="flex flex-col space-y-1.5">
            {NAV_LINKS.map((link) => {
              const active = isLinkActive(link);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3 py-2 text-sm font-medium ${
                    active
                      ? "bg-[#D6AD60]/15 text-[#F2CC65]"
                      : "text-[#E8EDF4]/90 hover:bg-white/5"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
              <Link
                href="/register-project"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg bg-[#D6AD60] px-4 py-2 text-xs font-semibold text-[#191919]"
              >
                Register Your Project
              </Link>
              <Link
                href="/admin/login"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-1.5 px-2 py-2 text-xs text-[#E8EDF4]/70"
              >
                <Shield className="h-3.5 w-3.5" />
                Admin Login
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
