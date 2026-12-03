"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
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
        style={{
          paddingTop: "env(safe-area-inset-top)",
          backgroundColor: "transparent",
        }}
        className="fixed inset-x-0 top-0 z-50 bg-transparent"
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
            <span className="flex flex-col leading-none drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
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
                  className={`font-wizarding whitespace-nowrap px-2.5 py-1.5 text-xs font-medium drop-shadow-[0_2px_8px_rgba(0,0,0,0.92)] transition-colors duration-300 xl:px-3 xl:text-sm ${
                    active
                      ? "text-[#F2CC65] underline decoration-[#D6AD60]/85 decoration-[1.5px] underline-offset-8"
                      : "text-[#F4EBD5]/92 hover:text-[#F2CC65]"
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

      {/* Mobile Navigation Drawer (rendered cleanly above all artwork layers) */}
      {mobileOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-[58] bg-black/70 backdrop-blur-[2px] lg:hidden"
          />
          <div
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
            style={{ top: "calc(4rem + env(safe-area-inset-top))" }}
            className="fixed inset-x-0 z-[60] max-h-[calc(100svh-4rem-env(safe-area-inset-top))] overflow-y-auto overscroll-contain border-y border-[#D6AD60]/40 bg-[#081322]/98 px-4 py-4 shadow-[0_24px_60px_rgba(0,0,0,0.85)] lg:hidden"
          >
            <div className="mb-3 flex items-center justify-between border-b border-[#D6AD60]/20 pb-2.5">
              <span className="font-serif-accent text-xs font-semibold uppercase tracking-[0.22em] text-[#D6AD60]">
                Academy Navigation
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D6AD60]/35 bg-[#102B4C]/70 text-[#F4EBD5] hover:border-[#F2CC65]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="flex flex-col space-y-1.5">
              {NAV_LINKS.map((link) => {
                const active = isLinkActive(link);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    scroll={!link.href.includes("#")}
                    aria-current={active ? "page" : undefined}
                    onClick={handleLinkClick}
                    className={`font-wizarding flex min-h-[44px] items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-semibold uppercase tracking-[0.12em] transition-colors ${
                      active
                        ? "border-l-2 border-[#F2CC65] bg-[#D6AD60]/18 text-[#F2CC65]"
                        : "text-[#F4EBD5]/95 hover:bg-white/8 hover:text-[#F2CC65]"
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

              <div className="mt-3 border-t border-[#D6AD60]/20 pt-3.5">
                <Link
                  href="/register-project"
                  onClick={handleLinkClick}
                  className="font-wizarding flex min-h-[46px] w-full items-center justify-center rounded-xl border border-[#F2CC65]/75 bg-gradient-to-b from-[#EED286] via-[#D6AD60] to-[#B78836] px-4 py-3 text-center text-xs font-bold uppercase tracking-[0.14em] text-[#1A1308] shadow-lg transition-transform active:scale-[0.99]"
                >
                  Submit Project
                </Link>
              </div>
            </nav>
          </div>
        </>
      )}
    </>
  );
}
