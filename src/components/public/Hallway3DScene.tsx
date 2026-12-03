"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import * as THREE from "three";

export interface CorridorBoardMeta {
  id: string;
  chamberLabel: string;
  boardTitle: string;
  teaserEyebrow: string;
  teaserHighlight: string;
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

// Weathered warm sandstone texture with baked mortar & subtle ambient occlusion
function createWeatheredSandstoneTexture(isFloor = false): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = isFloor ? "#382c21" : "#564433";
  ctx.fillRect(0, 0, 512, 512);

  const rows = 8;
  const cols = 4;
  const rh = 512 / rows;
  const cw = 512 / cols;

  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : cw * 0.5;
    for (let c = -1; c <= cols; c++) {
      const x = c * cw + offset;
      const y = r * rh;
      const v = ((r * 13 + c * 19) & 15) * 1.8;
      ctx.fillStyle = isFloor
        ? `rgb(${54 + v}, ${43 + v * 0.85}, ${32 + v * 0.65})`
        : `rgb(${84 + v}, ${67 + v * 0.85}, ${50 + v * 0.65})`;
      ctx.fillRect(x + 2, y + 2, cw - 4, rh - 4);

      ctx.strokeStyle = "rgba(255, 226, 178, 0.08)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 3, y + 3, cw - 6, rh - 6);
      ctx.strokeStyle = "rgba(18, 13, 9, 0.68)";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(x + 1, y + 1, cw - 2, rh - 2);
    }
  }

  // Baked vertical ambient-occlusion gradient at wall base
  if (!isFloor) {
    const ao = ctx.createLinearGradient(0, 380, 0, 512);
    ao.addColorStop(0, "rgba(0,0,0,0)");
    ao.addColorStop(1, "rgba(10,7,5,0.45)");
    ctx.fillStyle = ao;
    ctx.fillRect(0, 380, 512, 132);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Rich antique walnut wood texture
function createWalnutTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, "#26150c");
  grad.addColorStop(0.5, "#422616");
  grad.addColorStop(1, "#21120a");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);

  ctx.strokeStyle = "rgba(18, 9, 4, 0.42)";
  for (let x = 6; x < 256; x += 9) {
    ctx.lineWidth = x % 18 === 0 ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + Math.sin(x * 0.7) * 3, 512);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Rich burgundy & antique-gold woven carpet texture
function createCarpetTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#5c1120";
  ctx.fillRect(0, 0, 256, 512);

  ctx.fillStyle = "#cfa152";
  ctx.fillRect(8, 0, 9, 512);
  ctx.fillRect(239, 0, 9, 512);
  ctx.fillStyle = "rgba(242, 204, 101, 0.42)";
  ctx.fillRect(22, 0, 3, 512);
  ctx.fillRect(231, 0, 3, 512);

  ctx.strokeStyle = "rgba(214, 173, 96, 0.2)";
  ctx.lineWidth = 1.5;
  for (let y = 32; y < 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(128, y - 22);
    ctx.lineTo(156, y);
    ctx.lineTo(128, y + 22);
    ctx.lineTo(100, y);
    ctx.closePath();
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Reference-accurate 3-parchment Notice Board texture on deep burgundy felt inside antique gold border
function createNoticeBoardTexture(meta: CorridorBoardMeta): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  // Deep burgundy-mahogany backing behind the 3 parchment sheets
  ctx.fillStyle = "#3a1216";
  ctx.fillRect(0, 0, 768, 512);

  ctx.strokeStyle = "#d6ad60";
  ctx.lineWidth = 5;
  ctx.strokeRect(14, 14, 740, 484);

  // Three aged cream parchment sheets pinned side-by-side (matching Image 2!)
  const sheets = [
    { x: 34, w: 214, label: meta.chamberLabel.toUpperCase(), body: meta.teaserEyebrow },
    { x: 277, w: 214, label: meta.boardTitle, body: meta.teaserHighlight },
    { x: 520, w: 214, label: "CHAMBER ENTRY", body: "Scroll forward to inspect full interactive details." },
  ];

  for (let s = 0; s < sheets.length; s++) {
    const sh = sheets[s];
    const pGrad = ctx.createLinearGradient(sh.x, 42, sh.x, 468);
    pGrad.addColorStop(0, "#ede0c4");
    pGrad.addColorStop(0.5, "#e2d0ad");
    pGrad.addColorStop(1, "#cbb58c");
    ctx.fillStyle = pGrad;
    ctx.fillRect(sh.x, 44, sh.w, 424);

    ctx.strokeStyle = "rgba(90, 62, 32, 0.45)";
    ctx.lineWidth = 2;
    ctx.strokeRect(sh.x, 44, sh.w, 424);

    // Brass pin
    ctx.fillStyle = "#b8842e";
    ctx.beginPath();
    ctx.arc(sh.x + sh.w / 2, 62, 5, 0, Math.PI * 2);
    ctx.fill();

    // Sheet heading
    ctx.fillStyle = "#2b190d";
    ctx.font = s === 1 ? "bold 20px Georgia, serif" : "bold 15px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(sh.label.slice(0, 26), sh.x + sh.w / 2, 118);

    // Decorative rule
    ctx.strokeStyle = "rgba(120, 82, 36, 0.5)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(sh.x + 24, 136);
    ctx.lineTo(sh.x + sh.w - 24, 136);
    ctx.stroke();

    // Wrapped text lines
    ctx.fillStyle = "#3f2918";
    ctx.font = "14px Georgia, serif";
    const words = sh.body.split(" ");
    let line = "";
    let y = 172;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > sh.w - 32) {
        ctx.fillText(line, sh.x + sh.w / 2, y);
        line = w;
        y += 22;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, sh.x + sh.w / 2, y);

    // Faint calligraphy lines at bottom of parchment
    ctx.strokeStyle = "rgba(90, 62, 32, 0.2)";
    for (let ly = 290; ly <= 420; ly += 22) {
      ctx.beginPath();
      ctx.moveTo(sh.x + 26, ly);
      ctx.lineTo(sh.x + sh.w - 26, ly);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Pointed Gothic arch rib geometry (reused via InstancedMesh)
function createGothicArchGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-5.3, 0);
  shape.lineTo(-5.3, 7.8);
  shape.lineTo(5.3, 7.8);
  shape.lineTo(5.3, 0);
  shape.lineTo(4.35, 0);
  shape.lineTo(4.35, 4.4);
  shape.quadraticCurveTo(3.85, 6.65, 0, 7.35);
  shape.quadraticCurveTo(-3.85, 6.65, -4.35, 4.4);
  shape.lineTo(-4.35, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.55,
    bevelEnabled: false,
    curveSegments: 12,
  });
  geo.translate(0, 0, -0.275);
  return geo;
}

const BOARD_Z_POSITIONS = [-18, -38, -58, -78, -98];

export function Hallway3DScene({
  boards,
  renderFnRef,
}: {
  boards: readonly CorridorBoardMeta[];
  renderFnRef: MutableRefObject<((u: number) => void) | null>;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let vw = container.clientWidth || window.innerWidth || 1440;
    let vh = container.clientHeight || window.innerHeight || 900;
    let isMobile = vw < 640;

    type QualityTier = "high" | "balanced" | "performance";
    const navInfo = navigator as Navigator & { deviceMemory?: number };
    const hwCores = navInfo.hardwareConcurrency || 8;
    const devMem = navInfo.deviceMemory || 8;
    let qualityTier: QualityTier =
      hwCores <= 2 || devMem <= 2
        ? "performance"
        : isMobile || hwCores <= 4 || devMem <= 4
          ? "balanced"
          : "high";

    const tierConfig = (tier: QualityTier) => {
      if (tier === "performance") {
        return { maxDpr: 0.85, far: 68, showAtmosphere: false };
      }
      if (tier === "balanced") {
        return { maxDpr: 1.0, far: 82, showAtmosphere: true };
      }
      return { maxDpr: isMobile ? 1 : 1.25, far: 96, showAtmosphere: true };
    };

    const initCfg = tierConfig(qualityTier);

    // 1. Optimized WebGLRenderer (adaptive DPR for locked 55-60fps during scroll)
    const renderer = new THREE.WebGLRenderer({
      antialias: !isMobile && qualityTier === "high",
      powerPreference: "high-performance",
      alpha: false,
    });
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, initCfg.maxDpr)
    );
    renderer.setSize(vw, vh);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x211912);
    scene.fog = new THREE.FogExp2(0x261c13, 0.013);

    const camera = new THREE.PerspectiveCamera(54, vw / vh, 0.1, initCfg.far);

    // 2. Shared Textures & Lightweight Shaders (Lambert/Phong instead of heavy PBR)
    const wallTex = createWeatheredSandstoneTexture(false);
    wallTex.repeat.set(18, 2);
    const floorTex = createWeatheredSandstoneTexture(true);
    floorTex.repeat.set(3, 28);
    const walnutTex = createWalnutTexture();
    const carpetTex = createCarpetTexture();
    carpetTex.repeat.set(1, 22);

    const wallMat = new THREE.MeshLambertMaterial({
      map: wallTex,
    });
    const archStoneMat = new THREE.MeshLambertMaterial({
      color: 0x67523e,
    });
    const floorMat = new THREE.MeshPhongMaterial({
      map: floorTex,
      specular: new THREE.Color(0x5a442a),
      shininess: 42,
    });
    const ceilingMat = new THREE.MeshLambertMaterial({
      color: 0x35291e,
    });
    const walnutMat = new THREE.MeshPhongMaterial({
      map: walnutTex,
      specular: new THREE.Color(0x3a2818),
      shininess: 26,
    });
    const goldMat = new THREE.MeshPhongMaterial({
      color: 0xd6ad60,
      specular: new THREE.Color(0xffe7ab),
      shininess: 78,
    });
    const carpetMat = new THREE.MeshLambertMaterial({
      map: carpetTex,
    });
    const burgundyMat = new THREE.MeshLambertMaterial({
      color: 0x5c0f1d,
    });
    const lanternGlowMat = new THREE.MeshBasicMaterial({
      color: 0xffe8ad,
    });
    const endWindowMat = new THREE.MeshBasicMaterial({
      color: 0xfff0cc,
    });
    const windowGlassMat = new THREE.MeshBasicMaterial({
      color: 0xc2d8ee,
      transparent: true,
      opacity: 0.72,
    });
    const sunbeamMat = new THREE.MeshBasicMaterial({
      color: 0xffdfa0,
      transparent: true,
      opacity: 0.085,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const floorSunPoolMat = new THREE.MeshBasicMaterial({
      color: 0xffd98e,
      transparent: true,
      opacity: 0.18,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const foliageMat = new THREE.MeshLambertMaterial({
      color: 0x26482a,
    });

    // 3. Corridor Shell (Floor, Carpet, Walls, Vaulted Ceiling, Sunlit End Window)
    const corridorLen = 136;
    const corridorCenterZ = -56;

    const floorMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(10.6, corridorLen),
      floorMat
    );
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.set(0, 0, corridorCenterZ);
    scene.add(floorMesh);

    const carpetMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.7, corridorLen),
      carpetMat
    );
    carpetMesh.rotation.x = -Math.PI / 2;
    carpetMesh.position.set(-0.25, 0.015, corridorCenterZ);
    scene.add(carpetMesh);

    const ceilingMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(10.6, corridorLen),
      ceilingMat
    );
    ceilingMesh.rotation.x = Math.PI / 2;
    ceilingMesh.position.set(0, 7.65, corridorCenterZ);
    scene.add(ceilingMesh);

    const leftWall = new THREE.Mesh(
      new THREE.PlaneGeometry(corridorLen, 7.65),
      wallMat
    );
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-5.05, 3.825, corridorCenterZ);
    scene.add(leftWall);

    const rightWall = new THREE.Mesh(
      new THREE.PlaneGeometry(corridorLen, 7.65),
      wallMat
    );
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(5.05, 3.825, corridorCenterZ);
    scene.add(rightWall);

    // Distant sunlit Gothic window at the central vanishing point (Image 2 focal light!)
    const endWall = new THREE.Mesh(
      new THREE.PlaneGeometry(10.6, 7.8),
      archStoneMat
    );
    endWall.position.set(0, 3.9, -121);
    scene.add(endWall);

    const endWindow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 5.2),
      endWindowMat
    );
    endWindow.position.set(0, 3.6, -120.8);
    scene.add(endWindow);

    // 4. INSTANCED ARCHITECTURE (Minimal draw calls for locked 60fps!)
    const bayZList: number[] = [];
    for (let z = 4; z >= -116; z -= 10) bayZList.push(z);
    const numBays = bayZList.length; // 13 bays
    const dummy = new THREE.Object3D();

    // 4a. Instanced Gothic Pointed Arches + Fluted Stone Columns
    const gothicArchGeo = createGothicArchGeometry();
    const archInst = new THREE.InstancedMesh(gothicArchGeo, archStoneMat, numBays);
    const pillarGeo = new THREE.CylinderGeometry(0.32, 0.36, 4.6, 10);
    const pillarInst = new THREE.InstancedMesh(
      pillarGeo,
      archStoneMat,
      numBays * 2
    );

    bayZList.forEach((z, idx) => {
      dummy.position.set(0, 0, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      archInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(-4.35, 2.3, z);
      dummy.updateMatrix();
      pillarInst.setMatrixAt(idx * 2, dummy.matrix);

      dummy.position.set(4.35, 2.3, z);
      dummy.updateMatrix();
      pillarInst.setMatrixAt(idx * 2 + 1, dummy.matrix);
    });
    archInst.instanceMatrix.needsUpdate = true;
    pillarInst.instanceMatrix.needsUpdate = true;
    scene.add(archInst, pillarInst);

    // 4b. Instanced Antique Golden Wall Lanterns (26 instances -> 1 draw call)
    const lanternGeo = new THREE.BoxGeometry(0.24, 0.42, 0.24);
    const lanternInst = new THREE.InstancedMesh(
      lanternGeo,
      lanternGlowMat,
      numBays * 2
    );
    bayZList.forEach((z, idx) => {
      dummy.position.set(-4.15, 3.85, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      lanternInst.setMatrixAt(idx * 2, dummy.matrix);

      dummy.position.set(4.15, 3.85, z);
      dummy.updateMatrix();
      lanternInst.setMatrixAt(idx * 2 + 1, dummy.matrix);
    });
    lanternInst.instanceMatrix.needsUpdate = true;
    scene.add(lanternInst);

    // 4c. Instanced Hanging Brass Chandeliers along Nave
    const chandelierZ = [-8, -28, -48, -68, -88, -108];
    const chandRingGeo = new THREE.TorusGeometry(0.95, 0.06, 8, 20);
    chandRingGeo.rotateX(Math.PI / 2);
    const chandInst = new THREE.InstancedMesh(
      chandRingGeo,
      goldMat,
      chandelierZ.length
    );
    const chandBulbGeo = new THREE.SphereGeometry(0.11, 6, 6);
    const chandBulbInst = new THREE.InstancedMesh(
      chandBulbGeo,
      lanternGlowMat,
      chandelierZ.length * 4
    );
    chandelierZ.forEach((z, idx) => {
      dummy.position.set(0, 5.75, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      chandInst.setMatrixAt(idx, dummy.matrix);

      const offsets: Array<[number, number]> = [
        [0.95, 0],
        [-0.95, 0],
        [0, 0.95],
        [0, -0.95],
      ];
      offsets.forEach(([ox, oz], bIdx) => {
        dummy.position.set(ox, 5.88, z + oz);
        dummy.updateMatrix();
        chandBulbInst.setMatrixAt(idx * 4 + bIdx, dummy.matrix);
      });
    });
    chandInst.instanceMatrix.needsUpdate = true;
    chandBulbInst.instanceMatrix.needsUpdate = true;
    scene.add(chandInst, chandBulbInst);

    // 4d. Left-wall Gothic Windows, Floor Sunlight Pools, Doors, Cabinets, Benches, Portraits & Ferns
    const doorPositions: Array<{ x: number; z: number; rotY: number }> = [];
    const shelfPositions: Array<{ x: number; z: number }> = [];
    const windowZList: number[] = [];
    const cabinetZList: number[] = [];
    const benchZList: number[] = [];

    for (let i = 0; i < numBays - 1; i++) {
      const midZ = bayZList[i] - 5;
      const hasNoticeBoardOnRight = BOARD_Z_POSITIONS.some(
        (bz) => Math.abs(bz - midZ) < 4.5
      );

      if (i % 2 === 0) {
        windowZList.push(midZ);
        cabinetZList.push(midZ);
      } else {
        doorPositions.push({ x: -4.92, z: midZ, rotY: 0 });
      }

      if (!hasNoticeBoardOnRight) {
        if (i % 2 === 1) {
          doorPositions.push({ x: 4.92, z: midZ, rotY: Math.PI });
        } else {
          shelfPositions.push({ x: 4.65, z: midZ });
          benchZList.push(midZ + 2.2);
        }
      }
    }

    // Instanced Tall Gothic Windows + Sunbeams + Floor Sunlight Pools
    const winGeo = new THREE.PlaneGeometry(2.8, 4.6);
    winGeo.rotateY(Math.PI / 2);
    const winInst = new THREE.InstancedMesh(
      winGeo,
      windowGlassMat,
      windowZList.length
    );
    const rayGeo = new THREE.PlaneGeometry(3.0, 7.4);
    const rayInst = new THREE.InstancedMesh(
      rayGeo,
      sunbeamMat,
      windowZList.length
    );
    const poolGeo = new THREE.PlaneGeometry(2.6, 2.8);
    poolGeo.rotateX(-Math.PI / 2);
    const poolInst = new THREE.InstancedMesh(
      poolGeo,
      floorSunPoolMat,
      windowZList.length
    );

    windowZList.forEach((wz, idx) => {
      dummy.position.set(-4.98, 4.35, wz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      winInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(-2.2, 2.75, wz);
      dummy.rotation.set(0, Math.PI / 2, -0.54);
      dummy.updateMatrix();
      rayInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(-1.4, 0.025, wz);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      poolInst.setMatrixAt(idx, dummy.matrix);
    });
    winInst.instanceMatrix.needsUpdate = true;
    rayInst.instanceMatrix.needsUpdate = true;
    poolInst.instanceMatrix.needsUpdate = true;
    scene.add(winInst, rayInst, poolInst);

    // Instanced Side Cabinets under Left Windows with Glowing Candles
    if (cabinetZList.length > 0) {
      const cabGeo = new THREE.BoxGeometry(0.95, 1.35, 2.2);
      const cabInst = new THREE.InstancedMesh(
        cabGeo,
        walnutMat,
        cabinetZList.length
      );
      const candleGeo = new THREE.CylinderGeometry(0.05, 0.06, 0.25, 6);
      const candleInst = new THREE.InstancedMesh(
        candleGeo,
        lanternGlowMat,
        cabinetZList.length
      );
      cabinetZList.forEach((cz, idx) => {
        dummy.position.set(-4.5, 0.675, cz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        cabInst.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(-4.45, 1.48, cz - 0.5);
        dummy.updateMatrix();
        candleInst.setMatrixAt(idx, dummy.matrix);
      });
      cabInst.instanceMatrix.needsUpdate = true;
      candleInst.instanceMatrix.needsUpdate = true;
      scene.add(cabInst, candleInst);
    }

    // Instanced Classroom Doors + Brass Knobs + Hanging Burgundy Banners
    const doorGeo = new THREE.BoxGeometry(0.18, 4.3, 2.2);
    const doorInst = new THREE.InstancedMesh(
      doorGeo,
      walnutMat,
      doorPositions.length
    );
    const knobGeo = new THREE.SphereGeometry(0.08, 6, 6);
    const knobInst = new THREE.InstancedMesh(
      knobGeo,
      goldMat,
      doorPositions.length
    );
    const bannerGeo = new THREE.PlaneGeometry(0.9, 1.9);
    const bannerInst = new THREE.InstancedMesh(
      bannerGeo,
      burgundyMat,
      doorPositions.length
    );
    doorPositions.forEach((d, idx) => {
      dummy.position.set(d.x, 2.15, d.z);
      dummy.rotation.set(0, d.rotY, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      doorInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(d.x > 0 ? d.x - 0.14 : d.x + 0.14, 2.0, d.z + 0.72);
      dummy.updateMatrix();
      knobInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(d.x > 0 ? 4.88 : -4.88, 5.1, d.z);
      dummy.rotation.set(0, d.x > 0 ? -Math.PI / 2 : Math.PI / 2, 0);
      dummy.updateMatrix();
      bannerInst.setMatrixAt(idx, dummy.matrix);
    });
    doorInst.instanceMatrix.needsUpdate = true;
    knobInst.instanceMatrix.needsUpdate = true;
    bannerInst.instanceMatrix.needsUpdate = true;
    scene.add(doorInst, knobInst, bannerInst);

    // Instanced Walnut Bookshelves, Burgundy Benches, Brass Urns & Potted Ferns
    if (shelfPositions.length > 0) {
      const shelfGeo = new THREE.BoxGeometry(0.68, 3.3, 2.4);
      const shelfInst = new THREE.InstancedMesh(
        shelfGeo,
        walnutMat,
        shelfPositions.length
      );
      const potGeo = new THREE.CylinderGeometry(0.28, 0.18, 0.55, 8);
      const potInst = new THREE.InstancedMesh(
        potGeo,
        goldMat,
        shelfPositions.length
      );
      const plantGeo = new THREE.DodecahedronGeometry(0.48, 0);
      const plantInst = new THREE.InstancedMesh(
        plantGeo,
        foliageMat,
        shelfPositions.length
      );

      shelfPositions.forEach((sp, idx) => {
        dummy.position.set(sp.x, 1.65, sp.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        shelfInst.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(sp.x - 0.35, 0.275, sp.z + 1.6);
        dummy.updateMatrix();
        potInst.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(sp.x - 0.35, 0.92, sp.z + 1.6);
        dummy.updateMatrix();
        plantInst.setMatrixAt(idx, dummy.matrix);
      });
      shelfInst.instanceMatrix.needsUpdate = true;
      potInst.instanceMatrix.needsUpdate = true;
      plantInst.instanceMatrix.needsUpdate = true;
      scene.add(shelfInst, potInst, plantInst);
    }

    if (benchZList.length > 0) {
      const benchSeatGeo = new THREE.BoxGeometry(0.85, 0.55, 2.1);
      const benchInst = new THREE.InstancedMesh(
        benchSeatGeo,
        burgundyMat,
        benchZList.length
      );
      benchZList.forEach((bz, idx) => {
        dummy.position.set(4.35, 0.42, bz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        benchInst.setMatrixAt(idx, dummy.matrix);
      });
      benchInst.instanceMatrix.needsUpdate = true;
      scene.add(benchInst);
    }

    // 5. Physically Mounted 3D Walnut & Gold Notice Boards (3-Parchment Design!)
    const boardTextures: THREE.CanvasTexture[] = [];
    for (let i = 0; i < Math.min(boards.length, BOARD_Z_POSITIONS.length); i++) {
      const bz = BOARD_Z_POSITIONS[i];
      const meta = boards[i];
      const boardGroup = new THREE.Group();
      boardGroup.position.set(4.82, 2.75, bz);
      boardGroup.rotation.y = -Math.PI / 2;

      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(5.2, 3.55, 0.34),
        walnutMat
      );
      boardGroup.add(frame);

      const goldTrim = new THREE.Mesh(
        new THREE.BoxGeometry(4.86, 3.2, 0.37),
        goldMat
      );
      boardGroup.add(goldTrim);

      const tex = createNoticeBoardTexture(meta);
      boardTextures.push(tex);
      const surface = new THREE.Mesh(
        new THREE.PlaneGeometry(4.68, 3.04),
        new THREE.MeshLambertMaterial({
          map: tex,
          emissive: new THREE.Color(0x281b0c),
          emissiveIntensity: 0.28,
        })
      );
      surface.position.z = 0.195;
      boardGroup.add(surface);

      // Twin brass picture-lights mounted above each board (like Image 2)
      for (const lx of [-1.25, 1.25]) {
        const sconce = new THREE.Mesh(
          new THREE.BoxGeometry(0.48, 0.14, 0.28),
          lanternGlowMat
        );
        sconce.position.set(lx, 1.98, 0.26);
        boardGroup.add(sconce);
      }

      scene.add(boardGroup);
    }

    // 6. Lightweight Floating Dust Motes in Sunbeams (single Points draw call)
    const dustCount = isMobile ? 28 : 75;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = ((i * 37) % 80) / 10 - 4;
      dustPositions[i * 3 + 1] = ((i * 53) % 55) / 10 + 0.6;
      dustPositions[i * 3 + 2] = -((i * 19) % 110);
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xffe4a0,
      size: isMobile ? 0.055 : 0.07,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // 7. Articulated 3D Student Character (dark robe with gold hem, burgundy hood/scarf, wand)
    const charGroup = new THREE.Group();
    const robeMat = new THREE.MeshLambertMaterial({
      color: 0x12151f,
    });
    const scarfBurgundyMat = new THREE.MeshLambertMaterial({
      color: 0x741022,
    });
    const skinMat = new THREE.MeshLambertMaterial({
      color: 0xdcb99a,
    });
    const hairMat = new THREE.MeshLambertMaterial({
      color: 0x17110d,
    });

    const legGeo = new THREE.BoxGeometry(0.19, 0.86, 0.21);
    const leftLegPivot = new THREE.Group();
    leftLegPivot.position.set(-0.16, 0.86, 0);
    const leftLegMesh = new THREE.Mesh(legGeo, robeMat);
    leftLegMesh.position.y = -0.43;
    leftLegPivot.add(leftLegMesh);
    charGroup.add(leftLegPivot);

    const rightLegPivot = new THREE.Group();
    rightLegPivot.position.set(0.16, 0.86, 0);
    const rightLegMesh = new THREE.Mesh(legGeo, robeMat);
    rightLegMesh.position.y = -0.43;
    rightLegPivot.add(rightLegMesh);
    charGroup.add(rightLegPivot);

    const bodyGroup = new THREE.Group();
    const skirt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.48, 1.0, 12),
      robeMat
    );
    skirt.position.y = 0.78;
    bodyGroup.add(skirt);

    const robeGoldHem = new THREE.Mesh(
      new THREE.TorusGeometry(0.47, 0.025, 6, 16),
      goldMat
    );
    robeGoldHem.rotation.x = Math.PI / 2;
    robeGoldHem.position.y = 0.29;
    bodyGroup.add(robeGoldHem);

    const torso = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.3, 0.74, 12),
      robeMat
    );
    torso.position.y = 1.48;
    bodyGroup.add(torso);

    // Burgundy & Gold Hooded Collar (like Image 2)
    const scarfCollar = new THREE.Mesh(
      new THREE.TorusGeometry(0.23, 0.07, 8, 16),
      scarfBurgundyMat
    );
    scarfCollar.rotation.x = Math.PI / 2;
    scarfCollar.position.y = 1.82;
    bodyGroup.add(scarfCollar);

    const hoodBack = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 0.36, 8),
      scarfBurgundyMat
    );
    hoodBack.position.set(0, 1.66, 0.22);
    hoodBack.rotation.x = Math.PI * 0.92;
    bodyGroup.add(hoodBack);

    const headGroup = new THREE.Group();
    headGroup.position.y = 2.04;
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.19, 12, 12),
      skinMat
    );
    headGroup.add(head);

    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.205, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.65),
      hairMat
    );
    hair.position.set(0, 0.02, 0.02);
    hair.rotation.x = -0.35;
    headGroup.add(hair);
    bodyGroup.add(headGroup);

    const armGeo = new THREE.BoxGeometry(0.14, 0.66, 0.14);
    const leftArmPivot = new THREE.Group();
    leftArmPivot.position.set(-0.33, 1.75, 0);
    const leftArmMesh = new THREE.Mesh(armGeo, robeMat);
    leftArmMesh.position.y = -0.3;
    leftArmPivot.add(leftArmMesh);
    bodyGroup.add(leftArmPivot);

    const rightArmPivot = new THREE.Group();
    rightArmPivot.position.set(0.33, 1.75, 0);
    const rightArmMesh = new THREE.Mesh(armGeo, robeMat);
    rightArmMesh.position.y = -0.3;
    rightArmPivot.add(rightArmMesh);

    const wand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.02, 0.42, 6),
      walnutMat
    );
    wand.rotation.x = -Math.PI / 2.6;
    wand.position.set(0, -0.64, -0.18);
    rightArmPivot.add(wand);

    const wandTip = new THREE.Mesh(
      new THREE.SphereGeometry(0.04, 8, 8),
      lanternGlowMat
    );
    wandTip.position.set(0, -0.72, -0.38);
    rightArmPivot.add(wandTip);

    bodyGroup.add(rightArmPivot);
    charGroup.add(bodyGroup);
    scene.add(charGroup);

    // 8. Warm Sunlit Cathedral Lighting (Image 2 atmosphere)
    const hemiLight = new THREE.HemisphereLight(0xffe5bd, 0x362618, 1.55);
    scene.add(hemiLight);

    const sunDirLight = new THREE.DirectionalLight(0xffe4b0, 1.1);
    sunDirLight.position.set(-4, 7, 2);
    scene.add(sunDirLight);

    const warmLightAhead = new THREE.PointLight(0xffcf70, 34, 32, 1.45);
    const warmLightBoard = new THREE.PointLight(0xffe29e, 40, 26, 1.4);
    const warmLightBehind = new THREE.PointLight(0xe8a63a, 22, 26, 1.45);
    scene.add(warmLightAhead, warmLightBoard, warmLightBehind);

    const applyQualityTier = (tier: QualityTier) => {
      qualityTier = tier;
      const cfg = tierConfig(tier);
      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, cfg.maxDpr)
      );
      renderer.setSize(vw, vh);
      camera.far = cfg.far;
      camera.updateProjectionMatrix();
      rayInst.visible = cfg.showAtmosphere;
      dustPoints.visible = cfg.showAtmosphere;
    };

    applyQualityTier(qualityTier);

    const onResize = () => {
      vw = container.clientWidth || window.innerWidth || 1440;
      vh = container.clientHeight || window.innerHeight || 900;
      isMobile = vw < 640;
      const cfg = tierConfig(qualityTier);
      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, cfg.maxDpr)
      );
      renderer.setSize(vw, vh);
      camera.aspect = vw / vh;
      camera.updateProjectionMatrix();
      if (lastU >= 3.0) render(lastU, true);
    };

    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    let lastU = -1;
    let slowFrames = 0;
    const lookTarget = new THREE.Vector3();
    const stations: Array<{ uStart: number; uEnd: number; z: number }> = [
      { uStart: 4.0, uEnd: 5.0, z: BOARD_Z_POSITIONS[0] },
      { uStart: 6.0, uEnd: 7.0, z: BOARD_Z_POSITIONS[1] },
      { uStart: 8.0, uEnd: 9.0, z: BOARD_Z_POSITIONS[2] },
      { uStart: 10.0, uEnd: 11.0, z: BOARD_Z_POSITIONS[3] },
      { uStart: 12.0, uEnd: 13.0, z: BOARD_Z_POSITIONS[4] },
    ];

    const render = (u: number, force = false, isWarmup = false) => {
      if (u < 3.0 && !isWarmup) {
        lastU = u;
        return;
      }
      if (!force && !isWarmup && Math.abs(u - lastU) < 0.0004) return;
      if (!isWarmup) {
        lastU = u;
      }

      let charZ = -4;
      let boardFocusIdx = -1;
      let dollyAmt = 0;

      if (u < 4.0) {
        const t = smoothstep(3.05, 4.0, u);
        charZ = lerp(-4, BOARD_Z_POSITIONS[0] + 3.0, t);
      } else {
        for (let i = 0; i < stations.length; i++) {
          const st = stations[i];
          if (u >= st.uStart && u <= st.uEnd + 0.5) {
            boardFocusIdx = i;
            charZ = st.z + 3.0;
            if (u <= st.uEnd) {
              dollyAmt = smoothstep(st.uStart + 0.12, st.uEnd - 0.06, u);
            } else {
              dollyAmt = 1 - smoothstep(st.uEnd + 0.02, st.uEnd + 0.48, u);
            }
            break;
          }
          if (
            i + 1 < stations.length &&
            u > st.uEnd + 0.5 &&
            u < stations[i + 1].uStart
          ) {
            const walkT = smoothstep(st.uEnd + 0.5, stations[i + 1].uStart, u);
            charZ = lerp(st.z + 3.0, stations[i + 1].z + 3.0, walkT);
            break;
          }
          if (i === stations.length - 1 && u > st.uEnd + 0.5) {
            charZ = st.z + 3.0;
          }
        }
      }

      if (!force && !isWarmup && dollyAmt >= 0.96) return;

      charGroup.position.set(-0.35, 0, charZ);
      const strideWeight = 1 - smoothstep(0.02, 0.2, dollyAmt);
      const walkPhase = charZ * 1.15;
      const swing = prefersReduced
        ? 0
        : Math.sin(walkPhase) * 0.44 * strideWeight;
      const bob = prefersReduced
        ? 0
        : Math.abs(Math.sin(walkPhase)) * 0.055 * strideWeight;

      leftLegPivot.rotation.x = swing;
      rightLegPivot.rotation.x = -swing;
      leftArmPivot.rotation.x = -swing * 0.68;
      rightArmPivot.rotation.x =
        -swing * 0.68 + smoothstep(0.05, 0.35, dollyAmt) * 0.85;
      bodyGroup.position.y = bob;
      bodyGroup.rotation.y = Math.sin(walkPhase) * 0.045 * strideWeight;
      skirt.rotation.z = Math.sin(walkPhase) * 0.04 * strideWeight;

      const turnAmt = smoothstep(0.04, 0.42, dollyAmt);
      charGroup.rotation.y = -turnAmt * 0.58;
      headGroup.rotation.y =
        (prefersReduced ? 0 : Math.sin(charZ * 0.28) * 0.14 * strideWeight) -
        turnAmt * 0.32;
      wandTip.scale.setScalar(0.6 + smoothstep(0.05, 0.4, dollyAmt) * 1.1);

      const flicker = 1 + Math.sin(u * 14) * 0.05;
      warmLightAhead.intensity = 34 * flicker;
      warmLightBoard.intensity = 40 * flicker;
      if (dustPoints.visible) {
        dustPoints.position.y = Math.sin(u * 1.8) * 0.22;
      }

      const baseCamX = -0.18;
      const baseCamY = 2.48 + bob * 0.5;
      const baseCamZ = charZ + 4.5;
      const baseLookX = 0.18;
      const baseLookY = 2.4;
      const baseLookZ = charZ - 12;

      if (boardFocusIdx >= 0 && dollyAmt > 0.005) {
        const bz = BOARD_Z_POSITIONS[boardFocusIdx];
        const dollyCamX = isMobile ? 0.4 : 0.95;
        const dollyCamY = 2.75;
        const dollyCamZ = bz;
        const boardLookX = 4.82;
        const boardLookY = 2.75;
        const boardLookZ = bz;

        camera.position.set(
          lerp(baseCamX, dollyCamX, dollyAmt),
          lerp(baseCamY, dollyCamY, dollyAmt),
          lerp(baseCamZ, dollyCamZ, dollyAmt)
        );
        lookTarget.set(
          lerp(baseLookX, boardLookX, dollyAmt),
          lerp(baseLookY, boardLookY, dollyAmt),
          lerp(baseLookZ, boardLookZ, dollyAmt)
        );
        camera.lookAt(lookTarget);
      } else {
        camera.position.set(baseCamX, baseCamY, baseCamZ);
        lookTarget.set(baseLookX, baseLookY, baseLookZ);
        camera.lookAt(lookTarget);
      }

      warmLightAhead.position.set(0, 4.4, charZ - 8);
      warmLightBoard.position.set(
        2.6,
        3.2,
        boardFocusIdx >= 0 ? BOARD_Z_POSITIONS[boardFocusIdx] : charZ - 4
      );
      warmLightBehind.position.set(0, 4.4, charZ + 3);

      const t0 = isWarmup ? 0 : performance.now();
      renderer.render(scene, camera);
      if (!isWarmup) {
        const dt = performance.now() - t0;
        if (dt > 20) {
          slowFrames += 1;
          if (slowFrames >= 4) {
            slowFrames = 0;
            if (qualityTier === "high") applyQualityTier("balanced");
            else if (qualityTier === "balanced") applyQualityTier("performance");
          }
        } else {
          slowFrames = 0;
        }
      }
    };

    renderFnRef.current = (u: number) => render(u);

    // Pre-compile WebGL shaders & upload textures during idle before entering the door
    let warmupCanceled = false;
    let idleHandle: number | null = null;
    let timeoutHandle: ReturnType<typeof setTimeout> | null = null;
    const runWarmup = () => {
      if (warmupCanceled) return;
      renderer.compile(scene, camera);
      render(3.2, true, true);
    };
    if (typeof window.requestIdleCallback === "function") {
      idleHandle = window.requestIdleCallback(runWarmup, { timeout: 900 });
    } else {
      timeoutHandle = setTimeout(runWarmup, 450);
    }

    return () => {
      warmupCanceled = true;
      if (
        idleHandle !== null &&
        typeof window.cancelIdleCallback === "function"
      ) {
        window.cancelIdleCallback(idleHandle);
      }
      if (timeoutHandle !== null) clearTimeout(timeoutHandle);
      renderFnRef.current = null;
      ro.disconnect();
      wallTex.dispose();
      floorTex.dispose();
      walnutTex.dispose();
      carpetTex.dispose();
      dustGeo.dispose();
      gothicArchGeo.dispose();
      for (const t of boardTextures) t.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [boards, renderFnRef]);

  return (
    <div
      ref={containerRef}
      data-testid="walking-wizard-character"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
