"use client";

import { useEffect, useRef, type MutableRefObject } from "react";

interface BezierRibbon {
  p0: [number, number];
  p1: [number, number];
  p2: [number, number];
  p3: [number, number];
  delay: number;
  duration: number;
  width: number;
  depth: number; // 0 = far background, 1 = foreground
  hue: "champagne" | "antique" | "amber";
}

interface SpellParticle {
  ribbonIdx: number;
  tOffset: number;
  speed: number;
  spreadAngle: number;
  spreadDist: number;
  size: number;
  alpha: number;
  depth: number;
  color: string;
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function cubicPoint(
  t: number,
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  p3: [number, number]
): [number, number] {
  const u = 1 - t;
  const uu = u * u;
  const tt = t * t;
  const uuu = uu * u;
  const ttt = tt * t;
  return [
    uuu * p0[0] + 3 * uu * t * p1[0] + 3 * u * tt * p2[0] + ttt * p3[0],
    uuu * p0[1] + 3 * uu * t * p1[1] + 3 * u * tt * p2[1] + ttt * p3[1],
  ];
}

function cubicNormal(
  t: number,
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  p3: [number, number]
): [number, number] {
  const u = 1 - t;
  const dx =
    3 * u * u * (p1[0] - p0[0]) +
    6 * u * t * (p2[0] - p1[0]) +
    3 * t * t * (p3[0] - p2[0]);
  const dy =
    3 * u * u * (p1[1] - p0[1]) +
    6 * u * t * (p2[1] - p1[1]) +
    3 * t * t * (p3[1] - p2[1]);
  const len = Math.hypot(dx, dy) || 1;
  return [-dy / len, dx / len];
}

// Choreographed multi-depth normalized Bezier ribbons inspired by the flying car trail
// sweeping across the viewport from lower-left / right into the Grand Spellstorm.
const CHOREOGRAPHED_RIBBONS: readonly BezierRibbon[] = [
  // Background atmospheric ribbons (softer, wider sweep)
  {
    p0: [-0.08, 0.86],
    p1: [0.22, 0.72],
    p2: [0.58, 0.34],
    p3: [1.08, 0.16],
    delay: 0.04,
    duration: 1.05,
    width: 3.2,
    depth: 0.35,
    hue: "antique",
  },
  {
    p0: [1.08, 0.78],
    p1: [0.76, 0.62],
    p2: [0.36, 0.44],
    p3: [-0.08, 0.22],
    delay: 0.14,
    duration: 1.05,
    width: 2.8,
    depth: 0.4,
    hue: "amber",
  },
  {
    p0: [0.16, 0.26],
    p1: [0.34, 0.56],
    p2: [0.68, 0.62],
    p3: [1.06, 0.38],
    delay: 0.08,
    duration: 1.1,
    width: 2.4,
    depth: 0.55,
    hue: "champagne",
  },
  // Midground sweeping spell ribbons
  {
    p0: [-0.06, 0.64],
    p1: [0.28, 0.46],
    p2: [0.64, 0.68],
    p3: [1.06, 0.28],
    delay: 0.22,
    duration: 1.0,
    width: 3.8,
    depth: 0.72,
    hue: "champagne",
  },
  {
    p0: [1.06, 0.52],
    p1: [0.72, 0.28],
    p2: [0.32, 0.62],
    p3: [-0.06, 0.42],
    delay: 0.3,
    duration: 1.0,
    width: 3.4,
    depth: 0.78,
    hue: "antique",
  },
  // Foreground hero-scale ribbons framing the climax veil
  {
    p0: [-0.08, 0.92],
    p1: [0.32, 0.68],
    p2: [0.54, 0.24],
    p3: [1.08, 0.08],
    delay: 0.38,
    duration: 0.96,
    width: 4.5,
    depth: 0.95,
    hue: "champagne",
  },
  {
    p0: [1.08, 0.88],
    p1: [0.66, 0.74],
    p2: [0.42, 0.26],
    p3: [-0.08, 0.14],
    delay: 0.44,
    duration: 0.96,
    width: 4.0,
    depth: 1.0,
    hue: "amber",
  },
];

const PARTICLE_COLORS = [
  "#FFF4CC",
  "#FFE6A3",
  "#F2CC65",
  "#D6AD60",
  "#C8963E",
];

// Deterministic PRNG so particles never jump or re-randomize on frame scrub
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function GrandSpellCanvas({
  renderFnRef,
}: {
  renderFnRef: MutableRefObject<((u: number) => void) | null>;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let vw = window.innerWidth || 1440;
    let vh = window.innerHeight || 900;
    let isMobile = vw < 640;

    const resize = () => {
      vw = window.innerWidth || 1440;
      vh = window.innerHeight || 900;
      isMobile = vw < 640;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 1.5);
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    // Pre-allocate deterministic depth-separated particle streams
    const rand = mulberry32(20270118);
    const totalParticles = prefersReduced ? 45 : isMobile ? 150 : 440;
    const particles: SpellParticle[] = Array.from(
      { length: totalParticles },
      (_, idx) => {
        const ribbonIdx = idx % CHOREOGRAPHED_RIBBONS.length;
        const ribbon = CHOREOGRAPHED_RIBBONS[ribbonIdx];
        const isClusterSpark = idx % 5 === 0;
        return {
          ribbonIdx,
          tOffset: rand() * 0.92,
          speed: 0.65 + rand() * 0.55,
          spreadAngle: (rand() - 0.5) * 2.0,
          spreadDist: isClusterSpark
            ? (rand() - 0.5) * 18
            : (rand() - 0.5) * 78,
          size: isClusterSpark ? 1.8 + rand() * 2.1 : 0.75 + rand() * 1.6,
          alpha: 0.25 + rand() * 0.7,
          depth: ribbon.depth * (0.75 + rand() * 0.35),
          color: PARTICLE_COLORS[idx % PARTICLE_COLORS.length],
        };
      }
    );

    let lastRenderedU = -1;
    let settledHidden = true;

    const render = (u: number) => {
      // Only active across Hero -> Grand Spellstorm -> About Us Reveal (u = 0.02..2.65)
      if (u <= 0.02 || u >= 2.65) {
        if (!settledHidden) {
          settledHidden = true;
          container.style.opacity = "0";
          container.style.visibility = "hidden";
          ctx.clearRect(0, 0, vw, vh);
        }
        lastRenderedU = u;
        return;
      }

      if (Math.abs(u - lastRenderedU) < 0.0005 && !settledHidden) {
        return;
      }
      lastRenderedU = u;

      const stageIn = smoothstep(0.02, 0.16, u);
      const stageOut = 1 - smoothstep(1.92, 2.62, u);
      const masterAlpha = stageIn * stageOut;

      if (masterAlpha <= 0.005) {
        if (!settledHidden) {
          settledHidden = true;
          container.style.opacity = "0";
          container.style.visibility = "hidden";
        }
        return;
      }

      settledHidden = false;
      container.style.opacity = masterAlpha.toFixed(4);
      container.style.visibility = "visible";

      ctx.clearRect(0, 0, vw, vh);

      // Phase weights:
      // Phase 1 (0.04..0.35): Subtle awakening sparks
      // Phase 2 (0.25..0.75): Spell begins (ribbons appear)
      // Phase 3 (0.65..1.55): Grand Spellstorm (full multi-depth ribbons + dense particles)
      // Phase 4 (1.05..1.68): Magical Veil climax
      // Phase 5-6 (1.45..2.62): About Us reveal & gentle particle settle
      const stormIntensity =
        smoothstep(0.18, 1.18, u) * (1 - smoothstep(1.65, 2.38, u));
      const veilClimax = Math.sin(smoothstep(0.88, 1.88, u) * Math.PI);

      // 1. Volumetric antique-gold atmospheric bloom at the climax (no harsh white flash)
      if (veilClimax > 0.01) {
        const cx = vw * 0.5;
        const cy = vh * 0.48;
        const rad = Math.max(vw, vh) * (0.48 + veilClimax * 0.28);
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        grad.addColorStop(
          0,
          `rgba(255, 232, 168, ${(veilClimax * 0.24).toFixed(3)})`
        );
        grad.addColorStop(
          0.42,
          `rgba(214, 173, 96, ${(veilClimax * 0.16).toFixed(3)})`
        );
        grad.addColorStop(
          0.78,
          `rgba(14, 29, 54, ${(veilClimax * 0.18).toFixed(3)})`
        );
        grad.addColorStop(1, "rgba(5, 12, 24, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, vw, vh);
      }

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      // 2. Choreographed Golden Ribbons (drawn incrementally by scroll progress u)
      if (!prefersReduced && stormIntensity > 0.01) {
        const steps = isMobile ? 28 : 42;
        for (let r = 0; r < CHOREOGRAPHED_RIBBONS.length; r++) {
          const rb = CHOREOGRAPHED_RIBBONS[r];
          const headT = clamp((u - rb.delay) / rb.duration, 0, 1.35);
          if (headT <= 0.01) continue;

          // Tail follows behind after climax so ribbons sweep THROUGH the screen and dissolve
          const tailT = clamp((u - (rb.delay + 0.72)) / (rb.duration * 0.95), 0, 1);
          const tStart = Math.min(tailT, 0.98);
          const tEnd = Math.min(headT, 1.0);
          if (tEnd - tStart <= 0.01) continue;

          const p0: [number, number] = [rb.p0[0] * vw, rb.p0[1] * vh];
          const p1: [number, number] = [rb.p1[0] * vw, rb.p1[1] * vh];
          const p2: [number, number] = [rb.p2[0] * vw, rb.p2[1] * vh];
          const p3: [number, number] = [rb.p3[0] * vw, rb.p3[1] * vh];

          const ribbonAlpha =
            stormIntensity * (0.28 + rb.depth * 0.48) * (1 - tailT * 0.65);

          // Outer antique-gold soft ribbon pass
          ctx.beginPath();
          for (let s = 0; s <= steps; s++) {
            const t = tStart + ((tEnd - tStart) * s) / steps;
            const [x, y] = cubicPoint(t, p0, p1, p2, p3);
            if (s === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle =
            rb.hue === "amber"
              ? `rgba(200, 146, 54, ${(ribbonAlpha * 0.45).toFixed(3)})`
              : `rgba(214, 173, 96, ${(ribbonAlpha * 0.5).toFixed(3)})`;
          ctx.lineWidth = rb.width * (isMobile ? 2.1 : 2.8);
          ctx.lineCap = "round";
          ctx.stroke();

          // Inner luminous champagne-gold core
          ctx.strokeStyle = `rgba(255, 240, 189, ${(ribbonAlpha * 0.82).toFixed(3)})`;
          ctx.lineWidth = rb.width * (isMobile ? 0.65 : 0.85);
          ctx.stroke();
        }
      }

      // 3. Depth-Separated Golden Particle Streams & Sparks along choreographed paths
      const settleAmount = smoothstep(1.75, 2.55, u);
      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i];
        const rb = CHOREOGRAPHED_RIBBONS[pt.ribbonIdx];

        // Phase 1 early awakening particles appear gently even before full ribbons
        const earlyAwaken = i % 6 === 0 ? smoothstep(0.03, 0.28, u) * 0.45 : 0;
        const streamActive = smoothstep(
          rb.delay * 0.7,
          rb.delay + 0.45,
          u
        );
        const fadeOut = 1 - settleAmount * (i % 7 === 0 ? 0.65 : 0.96);
        const pAlpha = Math.max(earlyAwaken, streamActive * stormIntensity) * pt.alpha * fadeOut;
        if (pAlpha <= 0.02) continue;

        const travel = clamp(
          ((u - rb.delay * 0.5) / (rb.duration * 1.18)) * pt.speed -
            pt.tOffset * 0.42,
          0,
          1
        );
        if (travel <= 0.005 || travel >= 0.995) continue;

        const p0: [number, number] = [rb.p0[0] * vw, rb.p0[1] * vh];
        const p1: [number, number] = [rb.p1[0] * vw, rb.p1[1] * vh];
        const p2: [number, number] = [rb.p2[0] * vw, rb.p2[1] * vh];
        const p3: [number, number] = [rb.p3[0] * vw, rb.p3[1] * vh];

        const [bx, by] = cubicPoint(travel, p0, p1, p2, p3);
        const [nx, ny] = cubicNormal(travel, p0, p1, p2, p3);

        // Organic radial spread widens slightly near the veil climax
        const spreadScale =
          (0.4 + stormIntensity * 0.95 + veilClimax * 0.7) *
          (isMobile ? 0.65 : 1);
        const px = bx + nx * pt.spreadDist * spreadScale;
        const py =
          by +
          ny * pt.spreadDist * spreadScale +
          Math.sin(travel * Math.PI * 3 + pt.spreadAngle) * 12 * pt.depth;

        const r = pt.size * (0.75 + pt.depth * 0.55) * (1 + veilClimax * 0.25);

        ctx.globalAlpha = clamp(pAlpha, 0, 1);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();

        // Soft champagne micro-halo for larger foreground sparks (no expensive blur)
        if (r > 2.2) {
          ctx.globalAlpha = clamp(pAlpha * 0.26, 0, 1);
          ctx.beginPath();
          ctx.arc(px, py, r * 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    };

    renderFnRef.current = render;
    render(0);

    return () => {
      renderFnRef.current = null;
      ro.disconnect();
    };
  }, [renderFnRef]);

  return (
    <div
      ref={containerRef}
      data-testid="magical-swirl-transition"
      aria-hidden="true"
      className="tw-svh-screen pointer-events-none fixed inset-0 z-25 w-screen overflow-hidden"
      style={{ opacity: 0, visibility: "hidden" }}
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
