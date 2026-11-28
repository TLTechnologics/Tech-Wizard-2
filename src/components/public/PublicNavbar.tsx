"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Shield } from "lucide-react";
import { TechWizardLogo } from "@/components/public/TechWizardLogo";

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
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("tw:mobile-menu-toggle", { detail: { open: mobileOpen } })
    );

    if (!mobileOpen) return;

    const htmlEl = document.documentElement;
    const bodyEl = document.body;
    const prevHtmlOverflow = htmlEl.style.overflow;
    const prevBodyOverflow = bodyEl.style.overflow;

    htmlEl.style.overflow = "hidden";
    bodyEl.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      htmlEl.style.overflow = prevHtmlOverflow;
      bodyEl.style.overflow = prevBodyOverflow;
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (forceSolid) {
      setScrolled(true);
      return;
    }

    const sentinel = document.getElementById("hero-nav-sentinel");
    const onTint = (e: Event) => {
      const detail = (e as CustomEvent<{ scrolled?: boolean }>).detail;
      if (typeof detail?.scrolled === "boolean") {
        setScrolled(detail.scrolled);
      }
    };
    const onStation = (e: Event) => {
      const detail = (e as CustomEvent<{ id?: string; scrolled?: boolean }>).detail;
      if (detail?.id) {
        setActiveSection(detail.id);
      }
      if (typeof detail?.scrolled === "boolean") {
        setScrolled(detail.scrolled);
      }
    };

    window.addEventListener("tw:scroll-nav-tint", onTint);
    window.addEventListener("tw:active-station", onStation);

    if (!sentinel) {
      setScrolled(true);
      return () => {
        window.removeEventListener("tw:scroll-nav-tint", onTint);
        window.removeEventListener("tw:active-station", onStation);
      };
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!document.querySelector('[data-testid="virtual-journey-viewport"]')) {
          setScrolled(!entry?.isIntersecting);
        }
      },
      { threshold: 0 }
    );
    observer.observe(sentinel);
    return () => {
      observer.disconnect();
      window.removeEventListener("tw:scroll-nav-tint", onTint);
      window.removeEventListener("tw:active-station", onStation);
    };
  }, [forceSolid, pathname]);

  useEffect(() => {
    if (pathname !== "/") return;
    if (document.querySelector('[data-testid="virtual-journey-viewport"]')) return;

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

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <>
      <header
        style={{ paddingTop: "env(safe-area-inset-top)" }}
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
          scrolled || mobileOpen
            ? "border-b border-[#D6AD60]/25 bg-[#091526]/98 shadow-lg"
            : "bg-gradient-to-b from-[#081322]/90 via-[#081322]/60 to-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-[max(0.75rem,env(safe-area-inset-left))] sm:px-6 lg:px-8">
          {/* Official Tech Wizard Shield Logo + Compact Wordmark */}
          <Link
            href="/"
            aria-label="TECH WIZARD 2027 Home"
            onClick={handleLinkClick}
            className="group flex min-w-0 items-center gap-2.5 focus:outline-none"
          >
            <TechWizardLogo
              size="sm"
              eager
              className="transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <span className="flex flex-col leading-none">
              <span className="font-display truncate text-sm font-bold tracking-[0.06em] text-[#F4EBD5] sm:text-base">
                TECH WIZARD
              </span>
              <span className="font-wizarding text-[9px] font-semibold uppercase tracking-[0.22em] text-[#D6AD60] sm:text-[10px]">
                2027 • LJCCA
              </span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-0.5 lg:flex xl:gap-1"
          >
            {NAV_LINKS.map((link) => {
              const active = isLinkActive(link);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  scroll={!link.href.includes("#")}
                  aria-current={active ? "page" : undefined}
                  className={`font-wizarding whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors xl:px-3 xl:text-sm ${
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

          {/* Right Actions (Desktop) */}
          <div className="hidden items-center gap-2.5 lg:flex xl:gap-3">
            <Link
              href="/register-project"
              className="font-wizarding whitespace-nowrap rounded-lg border border-[#D6AD60]/55 bg-[#740F20]/90 px-3 py-1.5 text-xs font-semibold tracking-wide text-[#F4EBD5] transition-colors hover:bg-[#9E1B32] xl:px-3.5"
            >
              Submit Project
            </Link>
            <Link
              href="/admin/login"
              title="Organizer Admin Portal"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#E8EDF4]/60 transition-colors hover:text-[#D6AD60]"
            >
              <Shield className="h-3.5 w-3.5" />
              Admin
            </Link>
          </div>

          {/* Mobile Menu Button (>= 44x44px comfortable tap target) */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#D6AD60]/35 bg-[#102B4C]/80 text-[#F4EBD5] transition-colors hover:border-[#D6AD60]/70 hover:bg-[#16365E] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Animated Mobile Drawer (fixed right below h-16 + safe-area navbar so header nav stays unambiguous) */}
      <div
        id="mobile-navigation-drawer"
        aria-hidden={!mobileOpen}
        style={{ top: "calc(4rem + env(safe-area-inset-top))" }}
        className={`fixed inset-x-0 z-50 overflow-hidden border-t border-[#D6AD60]/20 bg-[#091526]/98 shadow-2xl transition-all duration-200 ease-out lg:hidden ${
          mobileOpen
            ? "visible max-h-[calc(100svh-4rem-env(safe-area-inset-top))] translate-y-0 opacity-100 pointer-events-auto"
            : "invisible max-h-0 -translate-y-2 opacity-0 pointer-events-none"
        }`}
      >
        <nav
          aria-label="Mobile navigation"
          className="thin-scrollbar max-h-[calc(100svh-4rem-env(safe-area-inset-top))] overflow-y-auto overscroll-contain px-4 py-4"
        >
          <div className="flex flex-col space-y-1.5">
            {NAV_LINKS.map((link) => {
              const active = isLinkActive(link);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  scroll={!link.href.includes("#")}
                  tabIndex={mobileOpen ? 0 : -1}
                  aria-current={active ? "page" : undefined}
                  onClick={handleLinkClick}
                  className={`font-wizarding flex min-h-[44px] items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "border-l-2 border-[#D6AD60] bg-[#D6AD60]/15 text-[#F2CC65]"
                      : "text-[#E8EDF4]/90 hover:bg-white/5 hover:text-[#F4EBD5]"
                  }`}
                >
                  <span>{link.label}</span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-[#F2CC65]"
                    />
                  )}
                </Link>
              );
            })}

            <div className="mt-3 grid gap-2.5 border-t border-white/10 pt-4 sm:grid-cols-2">
              <Link
                href="/register-project"
                tabIndex={mobileOpen ? 0 : -1}
                onClick={handleLinkClick}
                className="font-wizarding flex min-h-[44px] items-center justify-center rounded-lg bg-[#D6AD60] px-4 py-2.5 text-center text-xs font-bold uppercase tracking-wider text-[#191919] transition-colors hover:bg-[#F2CC65]"
              >
                Register Your Project
              </Link>
              <div className="flex items-center justify-between gap-2">
                <Link
                  href="/track"
                  tabIndex={mobileOpen ? 0 : -1}
                  onClick={handleLinkClick}
                  className="flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-[#E8EDF4]/85 hover:bg-white/10"
                >
                  Track Status
                </Link>
                <Link
                  href="/admin/login"
                  tabIndex={mobileOpen ? 0 : -1}
                  onClick={handleLinkClick}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs text-[#E8EDF4]/75 hover:text-[#D6AD60]"
                >
                  <Shield className="h-3.5 w-3.5" />
                  Admin
                </Link>
              </div>
            </div>
          </div>
        </nav>
      </div>

      {/* Dim backdrop behind open mobile menu */}
      <div
        aria-hidden="true"
        style={{ top: "calc(4rem + env(safe-area-inset-top))" }}
        onClick={() => setMobileOpen(false)}
        className={`fixed inset-0 z-40 bg-black/60 transition-opacity duration-200 lg:hidden ${
          mobileOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      />
    </>
  );
}
