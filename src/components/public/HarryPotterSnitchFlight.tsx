"use client";

import { useEffect, useRef } from "react";

type FlightDirection =
  | "left-to-right"
  | "right-to-left"
  | "top-to-bottom"
  | "bottom-to-top"
  | "top-left-to-bottom-right"
  | "top-right-to-bottom-left"
  | "bottom-left-to-top-right"
  | "bottom-right-to-top-left";

const ALL_DIRECTIONS: readonly FlightDirection[] = [
  "left-to-right",
  "right-to-left",
  "top-to-bottom",
  "bottom-to-top",
  "top-left-to-bottom-right",
  "top-right-to-bottom-left",
  "bottom-left-to-top-right",
  "bottom-right-to-top-left",
];

interface NormPoint {
  nx: number;
  ny: number;
}

interface ReachWindow {
  startS: number;
  peakS: number;
  endS: number;
  isCatch: boolean;
}

interface FlightPlan {
  direction: FlightDirection;
  facing: 1 | -1;
  points: [NormPoint, NormPoint, NormPoint, NormPoint];
  waveAmpNorm: number;
  waveFreq: number;
  wavePhase: number;
  speedModA: number;
  speedModB: number;
  durationMs: number;
  leadArcFactor: number;
  reaches: ReachWindow[];
  catchAtS: number | null;
}

interface TrailParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  maxLife: number;
  alpha: number;
  kind: "snitch" | "broom" | "burst";
}

interface ArcTable {
  samplesX: Float32Array;
  samplesY: Float32Array;
  cumLen: Float32Array;
  totalLen: number;
}

const SPLINE_SAMPLES = 120;
const MAX_PARTICLES = 44;

function randRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function catmullRom(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

function createShuffledBag(prevDirection: FlightDirection | null): FlightDirection[] {
  const bag = [...ALL_DIRECTIONS];
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[i], bag[j]] = [bag[j]!, bag[i]!];
  }
  if (prevDirection && bag[0] === prevDirection && bag.length > 1) {
    const swapIdx = 1 + Math.floor(Math.random() * (bag.length - 1));
    [bag[0], bag[swapIdx]] = [bag[swapIdx]!, bag[0]!];
  }
  return bag;
}

function buildFlightPlan(direction: FlightDirection): FlightPlan {
  let points: [NormPoint, NormPoint, NormPoint, NormPoint];
  let facing: 1 | -1 = 1;

  switch (direction) {
    case "left-to-right": {
      facing = 1;
      const y0 = randRange(0.16, 0.84);
      const y3 = randRange(0.16, 0.84);
      const bend1 = randRange(-0.26, 0.26);
      const bend2 = randRange(-0.26, 0.26);
      points = [
        { nx: -0.18, ny: y0 },
        { nx: randRange(0.28, 0.38), ny: clamp(lerp(y0, y3, 0.34) + bend1, 0.12, 0.88) },
        { nx: randRange(0.62, 0.74), ny: clamp(lerp(y0, y3, 0.68) + bend2, 0.12, 0.88) },
        { nx: 1.18, ny: y3 },
      ];
      break;
    }
    case "right-to-left": {
      facing = -1;
      const y0 = randRange(0.16, 0.84);
      const y3 = randRange(0.16, 0.84);
      const bend1 = randRange(-0.26, 0.26);
      const bend2 = randRange(-0.26, 0.26);
      points = [
        { nx: 1.18, ny: y0 },
        { nx: randRange(0.62, 0.72), ny: clamp(lerp(y0, y3, 0.34) + bend1, 0.12, 0.88) },
        { nx: randRange(0.26, 0.38), ny: clamp(lerp(y0, y3, 0.68) + bend2, 0.12, 0.88) },
        { nx: -0.18, ny: y3 },
      ];
      break;
    }
    case "top-to-bottom": {
      const dir = Math.random() < 0.5 ? 1 : -1;
      facing = dir;
      const x0 = dir === 1 ? randRange(0.18, 0.45) : randRange(0.55, 0.82);
      const x3 = dir === 1 ? randRange(0.52, 0.84) : randRange(0.16, 0.48);
      const curveShift = dir * randRange(0.08, 0.2);
      points = [
        { nx: x0, ny: -0.2 },
        { nx: clamp(lerp(x0, x3, 0.35) + curveShift, 0.14, 0.86), ny: randRange(0.26, 0.36) },
        { nx: clamp(lerp(x0, x3, 0.68) - curveShift * 0.45, 0.14, 0.86), ny: randRange(0.62, 0.74) },
        { nx: x3, ny: 1.2 },
      ];
      break;
    }
    case "bottom-to-top": {
      const dir = Math.random() < 0.5 ? 1 : -1;
      facing = dir;
      const x0 = dir === 1 ? randRange(0.18, 0.45) : randRange(0.55, 0.82);
      const x3 = dir === 1 ? randRange(0.52, 0.84) : randRange(0.16, 0.48);
      const curveShift = dir * randRange(0.08, 0.2);
      points = [
        { nx: x0, ny: 1.2 },
        { nx: clamp(lerp(x0, x3, 0.35) + curveShift, 0.14, 0.86), ny: randRange(0.64, 0.74) },
        { nx: clamp(lerp(x0, x3, 0.68) - curveShift * 0.45, 0.14, 0.86), ny: randRange(0.26, 0.38) },
        { nx: x3, ny: -0.2 },
      ];
      break;
    }
    case "top-left-to-bottom-right": {
      facing = 1;
      const fromTop = Math.random() < 0.5;
      const p0: NormPoint = fromTop
        ? { nx: randRange(0.04, 0.28), ny: -0.18 }
        : { nx: -0.18, ny: randRange(0.05, 0.32) };
      const p3: NormPoint = fromTop
        ? { nx: 1.18, ny: randRange(0.65, 0.94) }
        : { nx: randRange(0.7, 0.96), ny: 1.18 };
      points = [
        p0,
        { nx: randRange(0.28, 0.42), ny: randRange(0.22, 0.48) },
        { nx: randRange(0.58, 0.74), ny: randRange(0.48, 0.78) },
        p3,
      ];
      break;
    }
    case "top-right-to-bottom-left": {
      facing = -1;
      const fromTop = Math.random() < 0.5;
      const p0: NormPoint = fromTop
        ? { nx: randRange(0.72, 0.96), ny: -0.18 }
        : { nx: 1.18, ny: randRange(0.05, 0.32) };
      const p3: NormPoint = fromTop
        ? { nx: -0.18, ny: randRange(0.65, 0.94) }
        : { nx: randRange(0.04, 0.3), ny: 1.18 };
      points = [
        p0,
        { nx: randRange(0.58, 0.72), ny: randRange(0.22, 0.48) },
        { nx: randRange(0.26, 0.42), ny: randRange(0.48, 0.78) },
        p3,
      ];
      break;
    }
    case "bottom-left-to-top-right": {
      facing = 1;
      const fromBottom = Math.random() < 0.5;
      const p0: NormPoint = fromBottom
        ? { nx: randRange(0.04, 0.28), ny: 1.18 }
        : { nx: -0.18, ny: randRange(0.68, 0.95) };
      const p3: NormPoint = fromBottom
        ? { nx: 1.18, ny: randRange(0.06, 0.34) }
        : { nx: randRange(0.7, 0.96), ny: -0.18 };
      points = [
        p0,
        { nx: randRange(0.28, 0.42), ny: randRange(0.52, 0.78) },
        { nx: randRange(0.58, 0.74), ny: randRange(0.22, 0.5) },
        p3,
      ];
      break;
    }
    case "bottom-right-to-top-left": {
      facing = -1;
      const fromBottom = Math.random() < 0.5;
      const p0: NormPoint = fromBottom
        ? { nx: randRange(0.72, 0.96), ny: 1.18 }
        : { nx: 1.18, ny: randRange(0.68, 0.95) };
      const p3: NormPoint = fromBottom
        ? { nx: -0.18, ny: randRange(0.06, 0.34) }
        : { nx: randRange(0.04, 0.3), ny: -0.18 };
      points = [
        p0,
        { nx: randRange(0.58, 0.72), ny: randRange(0.52, 0.78) },
        { nx: randRange(0.26, 0.42), ny: randRange(0.22, 0.5) },
        p3,
      ];
      break;
    }
  }

  const willCatch = Math.random() < 0.58;
  const reaches: ReachWindow[] = [];
  let catchAtS: number | null = null;

  if (willCatch) {
    // Optional early near-miss lunge before the actual catch
    if (Math.random() < 0.55) {
      reaches.push({
        startS: 0.24,
        peakS: 0.34,
        endS: 0.43,
        isCatch: false,
      });
    }
    const catchS = randRange(0.54, 0.72);
    catchAtS = catchS;
    reaches.push({
      startS: catchS - 0.12,
      peakS: catchS,
      endS: 1.05,
      isCatch: true,
    });
  } else {
    reaches.push({
      startS: randRange(0.26, 0.36),
      peakS: randRange(0.4, 0.48),
      endS: randRange(0.54, 0.62),
      isCatch: false,
    });
    if (Math.random() < 0.6) {
      reaches.push({
        startS: 0.65,
        peakS: 0.74,
        endS: 0.84,
        isCatch: false,
      });
    }
  }

  return {
    direction,
    facing,
    points,
    waveAmpNorm: randRange(0.015, 0.042) * (Math.random() < 0.5 ? 1 : -1),
    waveFreq: randRange(1.5, 2.8),
    wavePhase: randRange(0, Math.PI * 2),
    // Keep derivative positive so speed varies smoothly without reversing
    speedModA: randRange(-0.04, 0.04),
    speedModB: randRange(-0.018, 0.018),
    durationMs: randRange(6000, 10000),
    leadArcFactor: randRange(0.06, 0.085),
    reaches,
    catchAtS,
  };
}

function buildArcTable(
  plan: FlightPlan,
  vw: number,
  vh: number
): ArcTable {
  const marginX = Math.max(220, vw * 0.16);
  const marginY = Math.max(200, vh * 0.18);

  const mapPt = (p: NormPoint) => ({
    x:
      p.nx < 0
        ? (p.nx / 0.18) * marginX
        : p.nx > 1
          ? vw + ((p.nx - 1) / 0.18) * marginX
          : p.nx * vw,
    y:
      p.ny < 0
        ? (p.ny / 0.18) * marginY
        : p.ny > 1
          ? vh + ((p.ny - 1) / 0.18) * marginY
          : p.ny * vh,
  });

  const p0 = mapPt(plan.points[0]);
  const p1 = mapPt(plan.points[1]);
  const p2 = mapPt(plan.points[2]);
  const p3 = mapPt(plan.points[3]);

  // Phantom control endpoints for smooth entry & exit tangents
  const pPrev = { x: 2 * p0.x - p1.x, y: 2 * p0.y - p1.y };
  const pNext = { x: 2 * p3.x - p2.x, y: 2 * p3.y - p2.y };
  const chain = [pPrev, p0, p1, p2, p3, pNext];

  const samplesX = new Float32Array(SPLINE_SAMPLES + 1);
  const samplesY = new Float32Array(SPLINE_SAMPLES + 1);
  const cumLen = new Float32Array(SPLINE_SAMPLES + 1);

  let total = 0;
  for (let i = 0; i <= SPLINE_SAMPLES; i++) {
    const u = i / SPLINE_SAMPLES;
    const scaled = u * 3;
    const seg = Math.min(2, Math.floor(scaled));
    const localT = scaled - seg;

    const a = chain[seg]!;
    const b = chain[seg + 1]!;
    const c = chain[seg + 2]!;
    const d = chain[seg + 3]!;

    const bx = catmullRom(a.x, b.x, c.x, d.x, localT);
    const by = catmullRom(a.y, b.y, c.y, d.y, localT);

    // Subtle organic sinusoidal curve perturbation (vanishes at endpoints)
    const env = Math.sin(Math.PI * u);
    const offset =
      env *
      plan.waveAmpNorm *
      Math.min(vw, vh) *
      Math.sin(plan.waveFreq * Math.PI * u + plan.wavePhase);

    const dx = c.x - b.x;
    const dy = c.y - b.y;
    const segLen = Math.hypot(dx, dy) || 1;
    const nx = -dy / segLen;
    const ny = dx / segLen;

    const x = bx + nx * offset;
    const y = by + ny * offset;

    samplesX[i] = x;
    samplesY[i] = y;
    if (i > 0) {
      total += Math.hypot(x - samplesX[i - 1]!, y - samplesY[i - 1]!);
    }
    cumLen[i] = total;
  }

  return { samplesX, samplesY, cumLen, totalLen: total || 1 };
}

function sampleArcTable(table: ArcTable, s: number): { x: number; y: number } {
  const clamped = clamp(s, 0, 1);
  const target = clamped * table.totalLen;

  let lo = 0;
  let hi = SPLINE_SAMPLES;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (table.cumLen[mid]! < target) lo = mid + 1;
    else hi = mid;
  }

  const idx = Math.max(1, lo);
  const lenPrev = table.cumLen[idx - 1]!;
  const lenCurr = table.cumLen[idx]!;
  const frac = lenCurr > lenPrev ? (target - lenPrev) / (lenCurr - lenPrev) : 0;

  return {
    x: lerp(table.samplesX[idx - 1]!, table.samplesX[idx]!, frac),
    y: lerp(table.samplesY[idx - 1]!, table.samplesY[idx]!, frac),
  };
}

export function HarryPotterSnitchFlight() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const harryRigRef = useRef<HTMLDivElement | null>(null);
  const harryBankRef = useRef<HTMLDivElement | null>(null);
  const snitchRigRef = useRef<HTMLDivElement | null>(null);

  const reachArmRef = useRef<SVGGElement | null>(null);
  const capeRef = useRef<SVGGElement | null>(null);
  const scarfRef = useRef<SVGGElement | null>(null);
  const wingLeftRef = useRef<SVGGElement | null>(null);
  const wingRightRef = useRef<SVGGElement | null>(null);
  const snitchAuraRef = useRef<SVGCircleElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let viewportW = window.innerWidth;
    let viewportH = window.innerHeight;
    let isCompactViewport = viewportW < 768;
    let dpr = isCompactViewport ? 1 : Math.min(window.devicePixelRatio || 1, 2);

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: true }) ?? null;

    const syncCanvasSize = () => {
      viewportW = window.innerWidth;
      viewportH = window.innerHeight;
      isCompactViewport = viewportW < 768;
      dpr = isCompactViewport ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      if (canvas) {
        canvas.width = Math.round(viewportW * dpr);
        canvas.height = Math.round(viewportH * dpr);
      }
      if (activePlan) {
        activeArc = buildArcTable(activePlan, viewportW, viewportH);
      }
    };

    let rafId = 0;
    let scheduleTimerId: number | null = null;
    let isMounted = true;
    let isReduced = mediaQuery.matches;
    let isHidden = document.hidden;

    let directionBag = createShuffledBag(null);
    let lastDirection: FlightDirection | null = null;

    let activePlan: FlightPlan | null = null;
    let activeArc: ArcTable | null = null;
    let flightStartPerf = 0;
    let flightPausedPerf: number | null = null;
    let catchBurstTriggered = false;
    let lastEmitPerf = 0;
    let smoothedPitchDeg: number | null = null;
    let smoothedBankDeg = 0;

    let nextDelayRemainingMs = randRange(3600, 5200);
    let delaySetPerf = performance.now();

    const particles: TrailParticle[] = [];

    const hideCharacters = () => {
      if (harryRigRef.current) {
        harryRigRef.current.style.opacity = "0";
        harryRigRef.current.style.visibility = "hidden";
      }
      if (snitchRigRef.current) {
        snitchRigRef.current.style.opacity = "0";
        snitchRigRef.current.style.visibility = "hidden";
      }
    };

    const clearCanvas = () => {
      if (ctx && canvas) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const clearScheduleTimer = () => {
      if (scheduleTimerId !== null) {
        window.clearTimeout(scheduleTimerId);
        scheduleTimerId = null;
      }
    };

    const getCharDimensions = () => {
      // Responsive sizing: recognizable yet unobtrusive on mobile, tablet & desktop
      const width = clamp(viewportW * 0.125, 118, 174);
      const height = width * 0.6; // 200x120 aspect
      const scale = width / 200;
      const snitchSize = clamp(width * 0.34, 42, 58);
      return { width, height, scale, snitchSize };
    };

    const spawnParticle = (
      x: number,
      y: number,
      vx: number,
      vy: number,
      radius: number,
      maxLife: number,
      alpha: number,
      kind: TrailParticle["kind"]
    ) => {
      const cap = isCompactViewport ? 14 : MAX_PARTICLES;
      if (particles.length >= cap) {
        particles.shift();
      }
      particles.push({ x, y, vx, vy, radius, life: 0, maxLife, alpha, kind });
    };

    const triggerCatchBurst = (x: number, y: number) => {
      for (let i = 0; i < 16; i++) {
        const angle = (Math.PI * 2 * i) / 16 + randRange(-0.18, 0.18);
        const speed = randRange(36, 118);
        spawnParticle(
          x,
          y,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed - 12,
          randRange(1.4, 3.1),
          randRange(0.45, 0.85),
          randRange(0.75, 1),
          "burst"
        );
      }
    };

    const scheduleNextAppearance = (delayMs: number) => {
      clearScheduleTimer();
      if (!isMounted || isReduced || isHidden) return;
      nextDelayRemainingMs = delayMs;
      delaySetPerf = performance.now();
      scheduleTimerId = window.setTimeout(() => {
        scheduleTimerId = null;
        startNewFlight();
      }, delayMs);
    };

    const startNewFlight = () => {
      if (!isMounted || isReduced || isHidden) return;

      if (directionBag.length === 0) {
        directionBag = createShuffledBag(lastDirection);
      }
      const nextDir = directionBag.shift()!;
      lastDirection = nextDir;

      activePlan = buildFlightPlan(nextDir);
      activeArc = buildArcTable(activePlan, viewportW, viewportH);
      flightStartPerf = performance.now();
      flightPausedPerf = null;
      catchBurstTriggered = false;
      lastEmitPerf = flightStartPerf;
      smoothedPitchDeg = null;
      smoothedBankDeg = 0;

      if (harryRigRef.current) {
        harryRigRef.current.style.visibility = "visible";
      }
      if (snitchRigRef.current) {
        snitchRigRef.current.style.visibility = "visible";
      }

      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    let prevFramePerf = performance.now();

    const tick = (now: number) => {
      rafId = 0;
      if (!isMounted || isReduced || isHidden) return;

      const dtSec = clamp((now - prevFramePerf) / 1000, 0.001, 0.05);
      prevFramePerf = now;

      if (activePlan && activeArc) {
        const elapsed = now - flightStartPerf;
        const rawT = clamp(elapsed / activePlan.durationMs, 0, 1);

        // Smooth variable speed progress (strictly monotonic)
        const progressS = clamp(
          rawT +
            activePlan.speedModA * Math.sin(Math.PI * 2 * rawT) +
            activePlan.speedModB * Math.sin(Math.PI * 4 * rawT),
          0,
          1
        );

        const { width: charW, height: charH, scale: charScale, snitchSize } =
          getCharDimensions();

        const harryPos = sampleArcTable(activeArc, progressS);
        const tangentBack = sampleArcTable(activeArc, progressS - 0.014);
        const tangentAhead = sampleArcTable(activeArc, progressS + 0.014);

        // Evaluate reach & catch state
        let reachAmount = 0;
        let catchBlend = 0;
        for (const rw of activePlan.reaches) {
          if (progressS >= rw.startS && progressS <= rw.endS) {
            if (rw.isCatch) {
              const blend = smoothstep(rw.startS, rw.peakS, progressS);
              reachAmount = Math.max(reachAmount, blend);
              catchBlend = smoothstep(rw.peakS - 0.035, rw.peakS, progressS);
            } else {
              const up = smoothstep(rw.startS, rw.peakS, progressS);
              const down = 1 - smoothstep(rw.peakS, rw.endS, progressS);
              reachAmount = Math.max(reachAmount, Math.min(up, down));
            }
          } else if (rw.isCatch && progressS > rw.endS) {
            reachAmount = 1;
            catchBlend = 1;
          }
        }

        // Compute Snitch free target slightly ahead along the curved path + evasive bobbing
        const leadS = clamp(progressS + activePlan.leadArcFactor, 0, 1);
        const snitchBase = sampleArcTable(activeArc, leadS);
        const evasionPush =
          !activePlan.catchAtS && reachAmount > 0.05 ? reachAmount * 14 * charScale : 0;

        const tangDx = tangentAhead.x - tangentBack.x;
        const tangDy = tangentAhead.y - tangentBack.y;
        const tangMag = Math.hypot(tangDx, tangDy) || 1;
        const perpX = -tangDy / tangMag;
        const perpY = tangDx / tangMag;

        const dartWave =
          Math.sin(now * 0.0068) * 9 * charScale +
          Math.cos(now * 0.0113) * 4.5 * charScale;
        const snitchFreeX =
          snitchBase.x + perpX * dartWave + (tangDx / tangMag) * evasionPush;
        const snitchFreeY =
          snitchBase.y + perpY * dartWave + (tangDy / tangMag) * evasionPush;

        // Smooth pitch angle aligned with direction (no upside-down flipping)
        const dirVx = tangentAhead.x - tangentBack.x;
        const dirVy = tangentAhead.y - tangentBack.y;
        const targetPitchDeg = clamp(
          (Math.atan2(
            dirVy,
            Math.max(Math.abs(dirVx), Math.abs(dirVy) * 0.45)
          ) *
            180) /
            Math.PI,
          -56,
          56
        );

        if (smoothedPitchDeg === null) {
          smoothedPitchDeg = targetPitchDeg;
        } else {
          smoothedPitchDeg = lerp(
            smoothedPitchDeg,
            targetPitchDeg,
            1 - Math.exp(-dtSec * 8)
          );
        }

        // Curvature-driven subtle banking/tilting
        const lookAhead = sampleArcTable(activeArc, progressS + 0.055);
        const aheadAngle = Math.atan2(
          lookAhead.y - harryPos.y,
          Math.max(Math.abs(lookAhead.x - harryPos.x), 24)
        );
        const currAngle = (smoothedPitchDeg * Math.PI) / 180;
        const rawBank = clamp(((aheadAngle - currAngle) * 180) / Math.PI * 1.4, -18, 18);
        smoothedBankDeg = lerp(
          smoothedBankDeg,
          rawBank,
          1 - Math.exp(-dtSec * 6)
        );

        const pitchRad = (smoothedPitchDeg * Math.PI) / 180;

        // Helper mapping Harry SVG coordinates (200x120) to viewport pixels
        const svgToWorld = (px: number, py: number) => {
          const lx = (px - 100) * charScale;
          const ly = (py - 60) * charScale;
          const rx = lx * Math.cos(pitchRad) - ly * Math.sin(pitchRad);
          const ry = lx * Math.sin(pitchRad) + ly * Math.cos(pitchRad);
          return {
            x: harryPos.x + rx * activePlan!.facing,
            y: harryPos.y + ry,
          };
        };

        // Reaching arm transform parameters shared between SVG arm & palm world projection
        const armRotDeg = lerp(16, -12, reachAmount);
        const armTx = lerp(0, 8, reachAmount);
        const armTy = lerp(0, 1, reachAmount);
        const armRotRad = (armRotDeg * Math.PI) / 180;
        const armBaseX = 146 - 112;
        const armBaseY = 45.5 - 46;
        const handSvgX =
          112 +
          armTx +
          armBaseX * Math.cos(armRotRad) -
          armBaseY * Math.sin(armRotRad);
        const handSvgY =
          46 +
          armTy +
          armBaseX * Math.sin(armRotRad) +
          armBaseY * Math.cos(armRotRad);
        const handWorld = svgToWorld(handSvgX, handSvgY);

        const snitchX = lerp(snitchFreeX, handWorld.x, catchBlend);
        const snitchY = lerp(snitchFreeY, handWorld.y, catchBlend);

        if (catchBlend > 0.92 && !catchBurstTriggered) {
          catchBurstTriggered = true;
          triggerCatchBurst(handWorld.x, handWorld.y);
        }

        // Subtle edge fade right outside viewport margins
        const edgeFade =
          smoothstep(0, 0.035, rawT) * (1 - smoothstep(0.965, 1, rawT));

        // Apply GPU transforms to Harry rig
        if (harryRigRef.current) {
          const tx = harryPos.x - charW / 2;
          const ty = harryPos.y - charH / 2;
          harryRigRef.current.style.width = `${charW}px`;
          harryRigRef.current.style.height = `${charH}px`;
          harryRigRef.current.style.opacity = `${(0.95 * edgeFade).toFixed(3)}`;
          harryRigRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scaleX(${activePlan.facing}) rotate(${smoothedPitchDeg.toFixed(2)}deg)`;
        }

        if (harryBankRef.current) {
          harryBankRef.current.style.transform = `perspective(650px) rotateX(${smoothedBankDeg.toFixed(2)}deg) translateY(${(Math.sin(now * 0.005) * 1.8).toFixed(2)}px)`;
        }

        // Reaching arm & wind flutter animations inside SVG
        if (reachArmRef.current) {
          reachArmRef.current.setAttribute(
            "transform",
            `translate(${armTx.toFixed(2)}, ${armTy.toFixed(2)}) rotate(${armRotDeg.toFixed(2)}, 112, 46)`
          );
        }

        if (capeRef.current) {
          const capeFlutter = Math.sin(now * 0.011) * 3.4;
          capeRef.current.setAttribute(
            "transform",
            `rotate(${capeFlutter.toFixed(2)}, 96, 48)`
          );
        }

        if (scarfRef.current) {
          const scarfFlutter = Math.sin(now * 0.014 + 0.8) * 4.5;
          scarfRef.current.setAttribute(
            "transform",
            `rotate(${scarfFlutter.toFixed(2)}, 104, 42)`
          );
        }

        // Apply GPU transforms to Golden Snitch rig
        if (snitchRigRef.current) {
          const snitchH = snitchSize * 0.7;
          const sx = snitchX - snitchSize / 2;
          const sy = snitchY - snitchH / 2;
          const snitchScale = lerp(1, 0.82, catchBlend);
          const snitchTilt = activePlan.facing === 1 ? smoothedPitchDeg * 0.45 : -smoothedPitchDeg * 0.45;
          snitchRigRef.current.style.width = `${snitchSize}px`;
          snitchRigRef.current.style.height = `${snitchH}px`;
          snitchRigRef.current.style.opacity = `${(0.98 * edgeFade).toFixed(3)}`;
          snitchRigRef.current.style.transform = `translate3d(${sx.toFixed(2)}px, ${sy.toFixed(2)}px, 0) scale(${snitchScale.toFixed(3)}) rotate(${snitchTilt.toFixed(2)}deg)`;
        }

        // High-frequency Snitch wing flutter (slows down when caught in hand)
        const wingSpeed = lerp(0.055, 0.018, catchBlend);
        const wingFlap = Math.sin(now * wingSpeed);
        const wingScaleY = lerp(0.32 + 0.68 * Math.abs(wingFlap), 0.28, catchBlend);
        const wingRot = lerp(wingFlap * 22, -12, catchBlend);

        if (wingLeftRef.current) {
          wingLeftRef.current.setAttribute(
            "transform",
            `translate(37, 26) rotate(${(-wingRot).toFixed(2)}) scale(1, ${wingScaleY.toFixed(3)}) translate(-37, -26)`
          );
        }
        if (wingRightRef.current) {
          wingRightRef.current.setAttribute(
            "transform",
            `translate(43, 26) rotate(${wingRot.toFixed(2)}) scale(1, ${wingScaleY.toFixed(3)}) translate(-43, -26)`
          );
        }
        if (snitchAuraRef.current) {
          const pulse = 0.75 + 0.25 * Math.sin(now * 0.009);
          snitchAuraRef.current.setAttribute(
            "opacity",
            (lerp(0.92, 0.45, catchBlend) * pulse).toFixed(3)
          );
        }

        // Emit subtle golden trail particles (Snitch + broom tail)
        const emitIntervalMs = isCompactViewport ? 90 : 45;
        if (now - lastEmitPerf >= emitIntervalMs && rawT > 0.03 && rawT < 0.96) {
          lastEmitPerf = now;
          if (catchBlend < 0.8) {
            spawnParticle(
              snitchX + randRange(-3, 3),
              snitchY + randRange(-3, 3),
              -Math.cos(pitchRad) * activePlan.facing * randRange(12, 26) + randRange(-8, 8),
              -Math.sin(pitchRad) * randRange(12, 26) + randRange(-8, 12),
              randRange(1.0, 2.2),
              randRange(0.45, 0.78),
              randRange(0.42, 0.75),
              "snitch"
            );
          }
          if (Math.random() < 0.65) {
            const tailWorld = svgToWorld(12, 74);
            spawnParticle(
              tailWorld.x + randRange(-4, 4),
              tailWorld.y + randRange(-4, 4),
              -Math.cos(pitchRad) * activePlan.facing * randRange(14, 30) + randRange(-6, 6),
              -Math.sin(pitchRad) * randRange(14, 30) + randRange(-6, 10),
              randRange(0.9, 1.8),
              randRange(0.38, 0.68),
              randRange(0.28, 0.52),
              "broom"
            );
          }
        }

        if (rawT >= 1) {
          activePlan = null;
          activeArc = null;
          hideCharacters();
          // Random 12-25 second pause before next flight
          scheduleNextAppearance(randRange(12000, 25000));
        }
      }

      // Render and update particles on canvas
      if (ctx && canvas) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, viewportW, viewportH);

        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i]!;
          p.life += dtSec;
          if (p.life >= p.maxLife) {
            particles.splice(i, 1);
            continue;
          }
          p.x += p.vx * dtSec;
          p.y += p.vy * dtSec;
          if (p.kind === "burst") {
            p.vy += 32 * dtSec;
            p.vx *= 0.96;
          }
          const t = p.life / p.maxLife;
          const currAlpha = p.alpha * (1 - t) * (1 - t);
          const currRadius = p.radius * (1 - 0.35 * t);

          ctx.fillStyle =
            p.kind === "broom"
              ? `rgba(214, 173, 96, ${currAlpha.toFixed(3)})`
              : `rgba(255, 224, 128, ${currAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.4, currRadius), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Continue rAF only while flight is active or particles are fading out
      if (activePlan || particles.length > 0) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const handleVisibilityChange = () => {
      isHidden = document.hidden;
      if (isHidden) {
        stopLoop();
        clearScheduleTimer();
        if (activePlan) {
          flightPausedPerf = performance.now();
        } else {
          const elapsedDelay = performance.now() - delaySetPerf;
          nextDelayRemainingMs = Math.max(800, nextDelayRemainingMs - elapsedDelay);
        }
      } else if (!isReduced && isMounted) {
        if (activePlan && flightPausedPerf !== null) {
          const pausedDuration = performance.now() - flightPausedPerf;
          flightStartPerf += pausedDuration;
          flightPausedPerf = null;
          prevFramePerf = performance.now();
          if (!rafId) rafId = requestAnimationFrame(tick);
        } else if (!activePlan) {
          scheduleNextAppearance(nextDelayRemainingMs);
        }
      }
    };

    const handleReducedMotionChange = (e: MediaQueryListEvent) => {
      isReduced = e.matches;
      if (isReduced) {
        stopLoop();
        clearScheduleTimer();
        activePlan = null;
        activeArc = null;
        particles.length = 0;
        hideCharacters();
        clearCanvas();
      } else if (!isHidden && isMounted && !activePlan) {
        scheduleNextAppearance(randRange(2500, 4500));
      }
    };

    syncCanvasSize();
    hideCharacters();

    window.addEventListener("resize", syncCanvasSize, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);
    mediaQuery.addEventListener("change", handleReducedMotionChange);

    if (!isReduced && !isHidden) {
      scheduleNextAppearance(nextDelayRemainingMs);
    }

    return () => {
      isMounted = false;
      stopLoop();
      clearScheduleTimer();
      window.removeEventListener("resize", syncCanvasSize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      mediaQuery.removeEventListener("change", handleReducedMotionChange);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-[5] overflow-hidden select-none"
    >
      {/* Lightweight golden trail & sparkle burst canvas */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Golden Snitch leading Harry */}
      <div
        ref={snitchRigRef}
        className="pointer-events-none absolute top-0 left-0 will-change-transform"
        style={{ opacity: 0, visibility: "hidden", transformOrigin: "center center" }}
      >
        <svg
          viewBox="0 0 80 56"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full overflow-visible"
        >
          <defs>
            <radialGradient id="tw-hp-snitch-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF7CC" stopOpacity="0.9" />
              <stop offset="38%" stopColor="#F2CC65" stopOpacity="0.45" />
              <stop offset="72%" stopColor="#D6AD60" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#D6AD60" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="tw-hp-snitch-ball" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFFDF0" />
              <stop offset="32%" stopColor="#F8D878" />
              <stop offset="72%" stopColor="#D6AD60" />
              <stop offset="100%" stopColor="#8C5B19" />
            </radialGradient>
            <linearGradient id="tw-hp-wing" x1="0%" y1="50%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F2CC65" stopOpacity="0.88" />
              <stop offset="55%" stopColor="#FFF8E0" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.35" />
            </linearGradient>
          </defs>

          {/* Subtle golden aura */}
          <circle
            ref={snitchAuraRef}
            cx="40"
            cy="28"
            r="22"
            fill="url(#tw-hp-snitch-glow)"
          />

          {/* Left delicate filigree wing */}
          <g ref={wingLeftRef}>
            <path
              d="M37 26C30 16 17 10 6 12C11 18 16 21 24 22C16 23 11 25 7 27C16 28 27 28 37 27Z"
              fill="url(#tw-hp-wing)"
              stroke="#F2CC65"
              strokeWidth="0.8"
              strokeLinejoin="round"
            />
            <path
              d="M35 26C25 20 17 17 10 15M34 27C25 25 18 25 12 26"
              stroke="#FFF6D6"
              strokeWidth="0.6"
              strokeOpacity="0.7"
            />
          </g>

          {/* Right delicate filigree wing */}
          <g ref={wingRightRef}>
            <path
              d="M43 26C50 16 63 10 74 12C69 18 64 21 56 22C64 23 69 25 73 27C64 28 53 28 43 27Z"
              fill="url(#tw-hp-wing)"
              stroke="#F2CC65"
              strokeWidth="0.8"
              strokeLinejoin="round"
            />
            <path
              d="M45 26C55 20 63 17 70 15M46 27C55 25 62 25 68 26"
              stroke="#FFF6D6"
              strokeWidth="0.6"
              strokeOpacity="0.7"
            />
          </g>

          {/* Golden Snitch sphere */}
          <circle
            cx="40"
            cy="28"
            r="5.8"
            fill="url(#tw-hp-snitch-ball)"
            stroke="#FFF2B2"
            strokeWidth="0.6"
          />
          <path
            d="M35 27.5C38 25.5 42 25.5 45 27.5M36 30C38.5 31.2 41.5 31.2 44 30"
            stroke="#8C5B19"
            strokeWidth="0.65"
            strokeOpacity="0.55"
            strokeLinecap="round"
          />
          <circle cx="38.2" cy="26" r="1.3" fill="#FFFFFF" fillOpacity="0.85" />
        </svg>
      </div>

      {/* Harry Potter riding Nimbus broomstick */}
      <div
        ref={harryRigRef}
        className="pointer-events-none absolute top-0 left-0 will-change-transform"
        style={{ opacity: 0, visibility: "hidden", transformOrigin: "center center" }}
      >
        <div ref={harryBankRef} className="h-full w-full">
          <svg
            viewBox="0 0 200 120"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-full w-full overflow-visible"
          >
            <defs>
              <linearGradient id="tw-hp-broom-shaft" x1="46" y1="72" x2="170" y2="56" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#4F2811" />
                <stop offset="50%" stopColor="#8B4D22" />
                <stop offset="100%" stopColor="#5C2D12" />
              </linearGradient>
              <linearGradient id="tw-hp-bristles" x1="8" y1="75" x2="48" y2="72" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#D6AD60" />
                <stop offset="55%" stopColor="#9C652D" />
                <stop offset="100%" stopColor="#5C3616" />
              </linearGradient>
              <linearGradient id="tw-hp-cloak" x1="36" y1="44" x2="118" y2="66" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#0E1626" />
                <stop offset="60%" stopColor="#17233B" />
                <stop offset="100%" stopColor="#1E2D4A" />
              </linearGradient>
              <linearGradient id="tw-hp-gold-trim" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#A87545" />
                <stop offset="50%" stopColor="#F2CC65" />
                <stop offset="100%" stopColor="#D6AD60" />
              </linearGradient>
            </defs>

            {/* Broomstick swept bristle tail */}
            <g>
              <path
                d="M47 72L10 66C14 70 14 72 8 74C14 76 13 78 10 82L47 75Z"
                fill="url(#tw-hp-bristles)"
              />
              <path
                d="M46 72.5L14 68.5M46 73.5L11 73.8M46 74.5L14 79.5"
                stroke="#F2CC65"
                strokeWidth="0.7"
                strokeOpacity="0.45"
                strokeLinecap="round"
              />
              {/* Brass broom collar bands */}
              <rect x="44" y="69.5" width="3.5" height="6.2" rx="1" transform="rotate(-7 44 69.5)" fill="url(#tw-hp-gold-trim)" />
              <rect x="48.5" y="69" width="2.2" height="6.2" rx="0.8" transform="rotate(-7 48.5 69)" fill="#D6AD60" />
            </g>

            {/* Billowing Hogwarts cloak (animated in wind) */}
            <g ref={capeRef}>
              <path
                d="M96 42C80 41 62 43 44 49C37 51 33 54 36 58C44 59 54 57 62 59C53 62 45 64 41 67C56 67 76 62 94 58Z"
                fill="url(#tw-hp-cloak)"
                stroke="#D6AD60"
                strokeWidth="0.75"
                strokeOpacity="0.35"
              />
              {/* Gryffindor crimson inner cloak lining */}
              <path
                d="M92 52C78 55 61 59 45 64C58 64 76 60 94 57Z"
                fill="#740F20"
                fillOpacity="0.88"
              />
            </g>

            {/* Nimbus broomstick shaft */}
            <path
              d="M48 72.5C86 69 130 63 168 54.5C170 54 171 56 168.5 57C131 66 87 71.5 48 74.8Z"
              fill="url(#tw-hp-broom-shaft)"
              stroke="#D6AD60"
              strokeWidth="0.55"
              strokeOpacity="0.45"
            />
            <path
              d="M52 72C90 68.5 130 63 165 55.2"
              stroke="#E8B98A"
              strokeWidth="0.8"
              strokeOpacity="0.55"
              strokeLinecap="round"
            />

            {/* Harry's legs, knee & boot braced on stirrup */}
            <path
              d="M89 58L102 64L92 75L85 73L92 65L83 60Z"
              fill="#192130"
            />
            {/* Brass stirrup */}
            <path
              d="M88 68L86 78L91 78"
              stroke="#D6AD60"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Leather Quidditch boot */}
            <path
              d="M83 73L92 74L94 78.5L83 77.5Z"
              fill="#141317"
              stroke="#A87545"
              strokeWidth="0.6"
            />

            {/* Gryffindor trailing scarf */}
            <g ref={scarfRef}>
              <path
                d="M104 41C89 37 73 41 56 38C52 37 49 39 51 41C65 44 85 41 103 44Z"
                fill="#8B1528"
              />
              <path
                d="M93 40.5L89 41.5M79 40L75 41M65 39.5L61 40.5"
                stroke="#F2CC65"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
              <path
                d="M103 44C91 45 79 48 64 46C61 45.5 60 47.5 62 49C76 51 90 48 103 46.5Z"
                fill="#740F20"
              />
              <path
                d="M88 46.2L84 47M74 47L70 47.5"
                stroke="#E4B83F"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </g>

            {/* Harry's torso leaning forward aerodynamically */}
            <path
              d="M85 57C87 48 97 41 109 41C114 41 117 45 116 50C114 57 104 62 92 61Z"
              fill="url(#tw-hp-cloak)"
              stroke="#D6AD60"
              strokeWidth="0.7"
              strokeOpacity="0.4"
            />
            {/* Robe collar & Hogwarts sweater V-accent */}
            <path
              d="M103 41C106 39 112 40 115 43L109 46Z"
              fill="#8B1528"
              stroke="#F2CC65"
              strokeWidth="0.8"
            />

            {/* Left arm gripping the broomstick shaft */}
            <path
              d="M109 47L120 56L127 60"
              stroke="#1A263D"
              strokeWidth="5.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="128" cy="60.5" r="2.7" fill="#E6BC9A" />

            {/* Right arm reaching forward toward the Golden Snitch */}
            <g ref={reachArmRef}>
              <path
                d="M111 45.5L127 47.5L143 45.5"
                stroke="#1E2D4A"
                strokeWidth="4.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M111 45.5L127 47.5L143 45.5"
                stroke="#D6AD60"
                strokeWidth="0.6"
                strokeOpacity="0.45"
                strokeLinecap="round"
              />
              {/* Open catching hand */}
              <path
                d="M142 44.5C145 43.2 148 44 148.5 45.8C147 47.2 144.5 47.6 142 46.8Z"
                fill="#E6BC9A"
              />
            </g>

            {/* Harry's head, windswept hair, round glasses & scar */}
            <g>
              {/* Neck */}
              <path d="M109 39L114 36L117 40L111 43Z" fill="#DFB08C" />
              {/* Face */}
              <ellipse cx="118.5" cy="33.5" rx="6.6" ry="7.2" transform="rotate(14 118.5 33.5)" fill="#E6BC9A" />
              {/* Subtle nose & determined jaw */}
              <path
                d="M124.5 32.5L126.2 34L124.2 35.5"
                fill="#E6BC9A"
              />
              {/* Windswept dark hair */}
              <path
                d="M111.5 35C110 29 113.5 23.5 120 24.2C123.5 24.6 125.8 27 125.5 29.8C123.2 28.5 120 28.6 117.5 30.2C115 31.5 113.8 33.5 113.5 35.5C110.5 35.5 107.2 34 105.5 32C107.5 31.8 109.2 31.4 110.5 30.6C107.5 29.8 105.8 28.2 105 26.4C107.8 27.2 110.2 27.1 112 26.2C110 24.8 109 23.5 108.8 22.2C111.5 23.8 114.2 24.2 117.2 24.2Z"
                fill="#14171F"
              />
              {/* Subtle lightning scar glint */}
              <path
                d="M121.6 28.6L122.4 29.5L121.5 30.1L122.2 31"
                stroke="#B56542"
                strokeWidth="0.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Iconic round glasses */}
              <circle
                cx="122.3"
                cy="33.2"
                r="2.9"
                fill="#FFFFFF"
                fillOpacity="0.14"
                stroke="#F2CC65"
                strokeWidth="0.95"
              />
              <path
                d="M119.4 33L114.5 32.6"
                stroke="#D6AD60"
                strokeWidth="0.8"
                strokeLinecap="round"
              />
              <circle cx="121.6" cy="32.4" r="0.6" fill="#FFFFFF" fillOpacity="0.85" />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}
