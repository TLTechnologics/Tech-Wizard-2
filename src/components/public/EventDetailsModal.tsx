"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Code2,
  Compass,
  Cpu,
  Flame,
  LayoutGrid,
  QrCode,
  Search,
  ShieldCheck,
  Sparkles,
  Ticket,
  Trophy,
  X,
} from "lucide-react";
import type { DossierAction, DossierTheme, EventDossierData } from "@/lib/event-dossier";

const THEME_STYLES: Record<
  DossierTheme,
  {
    surface: string;
    outerBorder: string;
    innerBorder: string;
    categoryPill: string;
    parchmentBlock: string;
    metaBlock: string;
  }
> = {
  emerald: {
    surface: "from-[#071D16] via-[#0D2E23] to-[#05140F]",
    outerBorder: "border-[#D6AD60]/85",
    innerBorder: "border-[#F2CC65]/35",
    categoryPill: "border-[#D6AD60]/60 bg-[#123B30]/95 text-[#F2CC65]",
    parchmentBlock: "border-[#D6AD60]/30 bg-[#F4EBD5]/[0.05]",
    metaBlock: "border-[#D6AD60]/25 bg-[#04100C]/65",
  },
  navy: {
    surface: "from-[#071426] via-[#0C203B] to-[#050D1A]",
    outerBorder: "border-[#D6AD60]/85",
    innerBorder: "border-[#F2CC65]/35",
    categoryPill: "border-[#D6AD60]/60 bg-[#102B4C]/95 text-[#F2CC65]",
    parchmentBlock: "border-[#D6AD60]/30 bg-[#F4EBD5]/[0.05]",
    metaBlock: "border-[#D6AD60]/25 bg-[#040B16]/70",
  },
  burgundy: {
    surface: "from-[#091628] via-[#181022] to-[#260810]",
    outerBorder: "border-[#D6AD60]/85",
    innerBorder: "border-[#F2CC65]/35",
    categoryPill: "border-[#E4B83F]/65 bg-[#740F20]/90 text-[#F4EBD5]",
    parchmentBlock: "border-[#D6AD60]/30 bg-[#F4EBD5]/[0.05]",
    metaBlock: "border-[#D6AD60]/25 bg-[#120408]/65",
  },
  amber: {
    surface: "from-[#0A1F18] via-[#132920] to-[#1A1308]",
    outerBorder: "border-[#E4B83F]/90",
    innerBorder: "border-[#F2CC65]/40",
    categoryPill: "border-[#E4B83F]/70 bg-[#2A1F0C]/95 text-[#F2CC65]",
    parchmentBlock: "border-[#E4B83F]/30 bg-[#F4EBD5]/[0.06]",
    metaBlock: "border-[#E4B83F]/25 bg-[#0D0A04]/70",
  },
};

function DossierIcon({ name }: { name: string }) {
  switch (name) {
    case "BookOpen":
      return <BookOpen className="h-5 w-5" />;
    case "Code2":
      return <Code2 className="h-5 w-5" />;
    case "Compass":
      return <Compass className="h-5 w-5" />;
    case "Trophy":
      return <Trophy className="h-5 w-5" />;
    case "Cpu":
      return <Cpu className="h-5 w-5" />;
    case "Award":
      return <Award className="h-5 w-5" />;
    case "Flame":
      return <Flame className="h-5 w-5" />;
    case "Ticket":
      return <Ticket className="h-5 w-5" />;
    default:
      return <Sparkles className="h-5 w-5" />;
  }
}

function ActionIcon({ icon }: { icon?: DossierAction["icon"] }) {
  switch (icon) {
    case "search":
      return <Search className="h-4 w-4 shrink-0" />;
    case "qr":
      return <QrCode className="h-4 w-4 shrink-0" />;
    case "ticket":
      return <Ticket className="h-4 w-4 shrink-0" />;
    default:
      return <ArrowRight className="h-4 w-4 shrink-0" />;
  }
}

export function EventDetailsModal({
  dossier,
  hasSiblings,
  onPrev,
  onNext,
  onViewAll,
  onClose,
}: {
  dossier: EventDossierData | null;
  hasSiblings: boolean;
  onPrev: () => void;
  onNext: () => void;
  onViewAll: () => void;
  onClose: () => void;
}) {
  const [rendered, setRendered] = useState<EventDossierData | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (dossier) {
      setRendered(dossier);
      const raf = window.requestAnimationFrame(() => setVisible(true));
      return () => window.cancelAnimationFrame(raf);
    }
    setVisible(false);
    const timer = window.setTimeout(() => setRendered(null), 190);
    return () => window.clearTimeout(timer);
  }, [dossier]);

  const handleClose = useCallback(() => {
    setVisible(false);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!rendered) return;

    const prevOverflow = document.body.style.overflow;
    const prevScrollY = window.scrollY;
    document.body.dataset.twModalOpen = "true";
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
      } else if (e.key === "ArrowLeft" && hasSiblings) {
        e.preventDefault();
        onPrev();
      } else if (e.key === "ArrowRight" && hasSiblings) {
        e.preventDefault();
        onNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      delete document.body.dataset.twModalOpen;
      document.body.style.overflow = prevOverflow;
      if (window.scrollY !== prevScrollY) {
        window.scrollTo(0, prevScrollY);
      }
    };
  }, [rendered, hasSiblings, onPrev, onNext, handleClose]);

  if (!rendered || typeof document === "undefined") return null;

  const palette = THEME_STYLES[rendered.theme];

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tw-dossier-modal-title"
      data-testid="event-details-modal"
      onClick={handleClose}
      className={`fixed inset-0 z-[90] flex items-center justify-center p-3 transition-opacity duration-200 sm:p-6 ${
        visible ? "bg-black/80 opacity-100 backdrop-blur-[4px]" : "bg-black/0 opacity-0"
      }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative max-h-[calc(100svh-1.5rem)] w-full max-w-3xl overflow-y-auto rounded-2xl border-2 bg-gradient-to-br p-6 text-[#F4EBD5] shadow-[0_30px_90px_rgba(0,0,0,0.9)] transition-all duration-200 ease-out sm:max-h-[calc(100svh-3rem)] sm:p-9 ${palette.surface} ${palette.outerBorder} ${
          visible ? "translate-y-0 scale-100 opacity-100" : "translate-y-3 scale-95 opacity-0"
        }`}
      >
        {/* Antique gold double-border inner frame */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-[8px] rounded-xl border ${palette.innerBorder}`}
        />

        {/* Corner diamond rosettes */}
        <span aria-hidden="true" className="pointer-events-none absolute left-3.5 top-3.5 h-2.5 w-2.5 rotate-45 border border-[#F2CC65] bg-[#8E682E]" />
        <span aria-hidden="true" className="pointer-events-none absolute right-3.5 top-3.5 h-2.5 w-2.5 rotate-45 border border-[#F2CC65] bg-[#8E682E]" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-3.5 left-3.5 h-2.5 w-2.5 rotate-45 border border-[#F2CC65] bg-[#8E682E]" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-3.5 right-3.5 h-2.5 w-2.5 rotate-45 border border-[#F2CC65] bg-[#8E682E]" />

        {/* TOP BAR: Category Label & Close Button */}
        <div className="relative flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-bold uppercase tracking-[0.16em] shadow-sm ${palette.categoryPill}`}>
              <DossierIcon name={rendered.iconName} />
              <span>{rendered.categoryLabel}</span>
            </span>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close details modal"
            data-testid="event-details-modal-close"
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#D6AD60]/55 bg-black/35 text-[#F4EBD5] transition-colors hover:border-[#F2CC65] hover:bg-[#740F20] hover:text-[#FFF8E6]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* CENTER HEADER: Large Event Title & Date */}
        <div className="relative mt-5 text-center sm:mt-6">
          <p className="font-serif-accent inline-flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#F2CC65] sm:text-sm">
            <CalendarDays className="h-4 w-4 shrink-0 text-[#D6AD60]" />
            <span>{rendered.eyebrow}</span>
          </p>
          <h2
            id="tw-dossier-modal-title"
            className="font-display mt-2 break-words bg-gradient-to-b from-[#FFF8E6] via-[#F2CC65] to-[#D6AD60] bg-clip-text text-2xl font-bold tracking-wide text-transparent sm:text-4xl"
          >
            {rendered.title}
          </h2>
        </div>

        {/* Gold Ornamental Divider */}
        <div aria-hidden="true" className="relative my-5 flex items-center gap-3 sm:my-6">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#D6AD60]/60 to-[#F2CC65]" />
          <span className="h-2 w-2 rotate-45 border border-[#F2CC65] bg-[#740F20]" />
          <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#D6AD60]/60 to-[#F2CC65]" />
        </div>

        {/* BODY: Separate Information Blocks */}
        <div className="relative space-y-4">
          <div className={`rounded-xl border p-4 sm:p-5 ${palette.parchmentBlock}`}>
            <span className="font-serif-accent block text-[11px] font-bold uppercase tracking-[0.2em] text-[#D6AD60]">
              Official Dossier Summary
            </span>
            <p className="mt-2 text-sm leading-relaxed text-[#F4EBD5]/95 sm:text-base">
              {rendered.summary}
            </p>
          </div>

          {rendered.highlights && rendered.highlights.length > 0 && (
            <div className={`rounded-xl border p-4 sm:p-5 ${palette.metaBlock}`}>
              <h3 className="font-serif-accent text-xs font-bold uppercase tracking-[0.2em] text-[#F2CC65]">
                {rendered.highlightsTitle ?? "Event Details"}
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm text-[#E8EDF4]/92">
                {rendered.highlights.map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F2CC65]" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Eligibility & Participation Info */}
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div className={`rounded-xl border p-4 ${palette.metaBlock}`}>
              <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#D6AD60]">
                Eligibility
              </span>
              <span className="mt-1.5 inline-flex items-center gap-2 text-sm font-semibold text-[#F4EBD5]">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#F2CC65]" />
                {rendered.eligibility}
              </span>
            </div>

            {rendered.scheduleStatus && (
              <div className={`rounded-xl border p-4 ${palette.metaBlock}`}>
                <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#D6AD60]">
                  Participation Information
                </span>
                <span className="mt-1.5 block text-sm font-semibold text-[#F4EBD5]">
                  {rendered.scheduleStatus}
                </span>
              </div>
            )}
          </div>

          {rendered.accessNote && (
            <div className="rounded-xl border border-[#D6AD60]/25 bg-black/30 px-4 py-3 text-xs leading-relaxed text-[#E8EDF4]/85 sm:text-[13px]">
              {rendered.accessNote}
            </div>
          )}
        </div>

        {/* BOTTOM: Applicable Burgundy Action Buttons */}
        {rendered.actions && rendered.actions.length > 0 && (
          <div className="relative mt-5 flex flex-col gap-2.5 border-t border-[#D6AD60]/25 pt-5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            {rendered.actions.map((action) => (
              <Link
                key={action.href + action.label}
                href={action.href}
                onClick={handleClose}
                className={
                  action.variant === "primary"
                    ? "font-wizarding inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#F2CC65]/70 bg-[#740F20] px-5 py-2.5 text-sm font-bold text-[#F4EBD5] shadow-[0_8px_22px_rgba(116,15,32,0.45)] transition-colors hover:bg-[#9E1B32] sm:w-auto"
                    : "font-wizarding inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#D6AD60]/55 bg-black/35 px-4 py-2.5 text-sm font-medium text-[#F4EBD5] transition-colors hover:border-[#F2CC65] hover:bg-white/10 sm:w-auto"
                }
              >
                <ActionIcon icon={action.icon} />
                <span>{action.label}</span>
              </Link>
            ))}
          </div>
        )}

        {/* RELATED EVENT NAVIGATION: Previous Event / View All Events / Next Event */}
        <div className="relative mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#D6AD60]/25 pt-4">
          <button
            type="button"
            disabled={!hasSiblings}
            onClick={onPrev}
            data-testid="modal-prev-event"
            className="font-wizarding inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#D6AD60]/45 bg-black/30 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-[#F4EBD5] transition-colors hover:border-[#F2CC65] hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#F2CC65]" />
            <span>Previous Event</span>
          </button>

          <button
            type="button"
            onClick={onViewAll}
            data-testid="modal-view-all-events"
            className="font-wizarding inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#D6AD60]/55 bg-[#740F20]/85 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#F4EBD5] transition-colors hover:bg-[#9E1B32]"
          >
            <LayoutGrid className="h-3.5 w-3.5 text-[#F2CC65]" />
            <span>View All Events</span>
          </button>

          <button
            type="button"
            disabled={!hasSiblings}
            onClick={onNext}
            data-testid="modal-next-event"
            className="font-wizarding inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#D6AD60]/45 bg-black/30 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-[#F4EBD5] transition-colors hover:border-[#F2CC65] hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span>Next Event</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#F2CC65]" />
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
