"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
}

export function GoldenParticlesCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 7 : 22;

    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const particles: Particle[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -0.15 - Math.random() * 0.25,
      size: 1.2 + Math.random() * 1.8,
      alpha: 0.25 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
    }));

    let rafId = 0;
    let isVisible = true;
    let lastTime = 0;

    const resizeObserver = new ResizeObserver(() => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    });
    resizeObserver.observe(canvas);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(canvas);

    let isHeroSectionActive = true;
    const heroSection = canvas.closest("section");
    const onNavTint = (e: Event) => {
      const detail = (e as CustomEvent<{ scrolled?: boolean }>).detail;
      if (typeof detail?.scrolled === "boolean") {
        isHeroSectionActive = !detail.scrolled;
      }
    };
    const onStation = (e: Event) => {
      const detail = (e as CustomEvent<{ id?: string; scrolled?: boolean }>).detail;
      if (detail?.id) {
        isHeroSectionActive = detail.id === "home" && !detail.scrolled;
      }
    };
    window.addEventListener("tw:scroll-nav-tint", onNavTint);
    window.addEventListener("tw:active-station", onStation);

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (
        !isVisible ||
        document.hidden ||
        !isHeroSectionActive ||
        (heroSection && heroSection.style.visibility === "hidden")
      ) {
        return;
      }
      if (now - lastTime < 33) return; // Cap ~30fps for subtle sparkle efficiency
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.phase += 0.03;

        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        const twinkle = p.alpha * (0.65 + 0.35 * Math.sin(p.phase));
        ctx.fillStyle = `rgba(242, 204, 101, ${twinkle.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      io.disconnect();
      window.removeEventListener("tw:scroll-nav-tint", onNavTint);
      window.removeEventListener("tw:active-station", onStation);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

export function FlyingBroomsticks() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Primary Broomstick Wizard (desktop + mobile) */}
      <div
        className="animate-broom-ltr absolute top-[22%] left-0 opacity-80"
        style={{ animationDelay: "-4s" }}
      >
        <BroomstickSvg className="h-9 w-20 text-[#091220] sm:h-11 sm:w-24" />
      </div>

      {/* Secondary Distant Broomstick (desktop/tablet only for mobile optimization) */}
      <div
        className="animate-broom-rtl absolute top-[34%] left-0 hidden opacity-65 sm:block"
        style={{ animationDelay: "-12s" }}
      >
        <BroomstickSvg className="h-7 w-16 text-[#0A172B]" />
      </div>
    </div>
  );
}

function BroomstickSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 54"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Broomstick shaft & bristles */}
      <path
        d="M14 34L96 24"
        stroke="#A87545"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M6 37L24 30L26 37L9 41L6 37Z"
        fill="#D6AD60"
        fillOpacity="0.85"
      />
      {/* Wizard silhouette */}
      <path
        d="M58 14C61 14 63 16 63 19C63 21 61 23 59 23L65 30L56 33L46 37L49 27L55 21C55 17 56 14 58 14Z"
        fill="currentColor"
      />
      {/* Trailing scarf */}
      <path
        d="M54 20C47 18 41 21 35 19"
        stroke="#E4B83F"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Sparkle dots */}
      <circle cx="10" cy="34" r="1.4" fill="#F2CC65" />
      <circle cx="4" cy="39" r="1" fill="#F2CC65" />
      <circle cx="17" cy="41" r="1.2" fill="#D6AD60" />
    </svg>
  );
}

export function FloatingCandles({
  variant = "hero",
}: {
  variant?: "hero" | "about";
}) {
  const candles =
    variant === "hero"
      ? [
          { left: "8%", top: "24%", delay: "0s", hideMobile: false },
          { left: "16%", top: "48%", delay: "-1.8s", hideMobile: true },
          { left: "83%", top: "28%", delay: "-3.1s", hideMobile: false },
          { left: "90%", top: "52%", delay: "-0.9s", hideMobile: true },
          { left: "74%", top: "18%", delay: "-2.5s", hideMobile: true },
        ]
      : [
          { left: "2%", top: "6%", delay: "-1.2s", hideMobile: true },
          { left: "95.5%", top: "8%", delay: "-2.7s", hideMobile: true },
        ];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {candles.map((c, idx) => (
        <div
          key={idx}
          className={`animate-candle-float absolute ${
            c.hideMobile
              ? variant === "about"
                ? "hidden lg:block"
                : "hidden md:block"
              : "block"
          }`}
          style={{
            left: c.left,
            top: c.top,
            animationDelay: c.delay,
          }}
        >
          <div className="flex flex-col items-center">
            {/* Restrained flame */}
            <div className="animate-flame h-3.5 w-2 rounded-full bg-gradient-to-t from-[#E4B83F] via-[#F2CC65] to-[#FFFDF5] opacity-90 shadow-[0_0_12px_rgba(242,204,101,0.7)]" />
            {/* Wax cylinder */}
            <div className="mt-0.5 h-8 w-2 rounded-b-sm bg-gradient-to-b from-[#F4EBD5] to-[#C8BA9E] opacity-85" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function CastleHorizonBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Full Moon */}
      <div className="absolute right-[10%] top-[12%] h-32 w-32 rounded-full bg-[radial-gradient(circle_at_35%_35%,#FFF7DC_0%,#F2CC65_42%,#A87545_95%)] opacity-85 shadow-[0_0_70px_rgba(242,204,101,0.3)] sm:h-44 sm:w-44 md:right-[14%] md:top-[14%]" />

      {/* Distant mist gradient */}
      <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#0B1A2E] via-[#102B4C]/70 to-transparent" />

      {/* Wizarding Castle Silhouette SVG */}
      <svg
        viewBox="0 0 1440 340"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-x-0 bottom-0 h-52 w-full text-[#081322] sm:h-72"
      >
        {/* Mountain ridge */}
        <path
          d="M0 340V270L140 235L290 265L460 220L640 250L860 210L1060 245L1240 205L1440 240V340H0Z"
          fill="#0C2038"
          fillOpacity="0.65"
        />
        {/* Castle Keep & Spires */}
        <path
          d="M910 270V175L928 135L946 175V205H968V150L990 95L1012 150V195H1036V122L1060 58L1084 122V188H1106V142L1124 102L1142 142V210H1168V165L1185 128L1202 165V270H910Z"
          fill="currentColor"
        />
        {/* Warm Castle Windows */}
        <rect x="985" y="168" width="5" height="9" rx="2" fill="#E4B83F" fillOpacity="0.8" />
        <rect x="1056" y="142" width="6" height="11" rx="2" fill="#F2CC65" fillOpacity="0.85" />
        <rect x="1056" y="172" width="6" height="11" rx="2" fill="#D6AD60" fillOpacity="0.7" />
        <rect x="1120" y="170" width="5" height="9" rx="2" fill="#E4B83F" fillOpacity="0.75" />
        <rect x="924" y="195" width="4" height="8" rx="1.5" fill="#D6AD60" fillOpacity="0.65" />
        {/* Foreground cliffs */}
        <path
          d="M0 340V295C180 280 340 308 540 292C760 274 960 260 1200 268C1310 272 1380 282 1440 288V340H0Z"
          fill="#07111F"
        />
      </svg>
    </div>
  );
}
