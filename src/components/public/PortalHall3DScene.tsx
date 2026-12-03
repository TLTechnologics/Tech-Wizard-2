"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import * as THREE from "three";

export type PortalId =
  | "schedule"
  | "workshops"
  | "hackathons"
  | "tech-gallery"
  | "tickets";

export interface PortalConfig {
  id: PortalId;
  numberLabel: string;
  title: string;
  subtitle: string;
  colorHex: string;
  glowHex: string;
  angle: number;
}

export const PORTAL_CONFIGS: readonly PortalConfig[] = [
  {
    id: "schedule",
    numberLabel: "Portal I",
    title: "The Official Schedule",
    subtitle: "7-Day Timeline • 18–24 Jan",
    colorHex: "#E8A838",
    glowHex: "#FFE08A",
    angle: -0.58,
  },
  {
    id: "workshops",
    numberLabel: "Portal II",
    title: "Workshops",
    subtitle: "Bhavesh & Thakkar Streams",
    colorHex: "#2B8AFF",
    glowHex: "#8CE0FF",
    angle: -0.29,
  },
  {
    id: "hackathons",
    numberLabel: "Portal III",
    title: "Hackathons",
    subtitle: "Build Sprints & Closing",
    colorHex: "#8B3DFF",
    glowHex: "#D8B4FE",
    angle: 0,
  },
  {
    id: "tech-gallery",
    numberLabel: "Portal IV",
    title: "Tech Gallery",
    subtitle: "Showcase & Visitor Passes",
    colorHex: "#10B981",
    glowHex: "#6EE7B7",
    angle: 0.29,
  },
  {
    id: "tickets",
    numberLabel: "Portal V",
    title: "Get Tickets",
    subtitle: "Visitor QR Entry Passes",
    colorHex: "#E11D48",
    glowHex: "#FDA4AF",
    angle: 0.58,
  },
] as const;

export interface PortalHallController {
  setActive: (active: boolean) => void;
  setHovered: (id: PortalId | null) => void;
  enterPortal: (id: PortalId) => void;
  returnToHall: () => void;
}

function createStoneFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.fillStyle = "#16120e";
  ctx.fillRect(0, 0, 512, 512);

  // Dark polished slate slabs with subtle warm mineral variation
  const tile = 64;
  for (let y = 0; y < 512; y += tile) {
    for (let x = 0; x < 512; x += tile) {
      const n = (((x * 13 + y * 29) % 17) - 8) * 1.1;
      const r = Math.max(12, Math.min(38, 24 + n));
      const g = Math.max(10, Math.min(32, 20 + n * 0.8));
      const b = Math.max(8, Math.min(28, 16 + n * 0.7));
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(x + 2, y + 2, tile - 4, tile - 4);
    }
  }

  ctx.strokeStyle = "rgba(8, 6, 4, 0.85)";
  ctx.lineWidth = 3;
  for (let i = 0; i <= 512; i += tile) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWallStoneTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.fillStyle = "#2b2118";
  ctx.fillRect(0, 0, 512, 512);

  const rows = 8;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : 64;
    for (let x = -64; x < 576; x += 128) {
      const shade = ((r * 19 + x * 7) % 15) - 7;
      ctx.fillStyle = `rgb(${48 + shade}, ${37 + shade}, ${27 + shade})`;
      ctx.fillRect(x + offset + 2, r * rowH + 2, 124, rowH - 4);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFloorSigilTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const cx = 512;
  const cy = 512;
  ctx.clearRect(0, 0, 1024, 1024);

  // Soft warm radial aura
  const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, 480);
  grad.addColorStop(0, "rgba(255, 224, 138, 0.42)");
  grad.addColorStop(0.35, "rgba(214, 173, 96, 0.16)");
  grad.addColorStop(0.75, "rgba(214, 173, 96, 0.05)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Concentric antique-gold arcane rings
  const rings = [440, 412, 330, 308, 195, 110];
  rings.forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle =
      idx % 2 === 0
        ? "rgba(242, 204, 101, 0.72)"
        : "rgba(214, 173, 96, 0.45)";
    ctx.lineWidth = idx === 0 ? 5 : 2.5;
    ctx.stroke();
  });

  // 8-point star & radial spokes
  ctx.strokeStyle = "rgba(245, 211, 118, 0.55)";
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 110, cy + Math.sin(a) * 110);
    ctx.lineTo(cx + Math.cos(a) * 412, cy + Math.sin(a) * 412);
    ctx.stroke();
  }

  // Inscribed square rotated 0 and 45 deg
  for (const rot of [0, Math.PI / 4]) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.strokeStyle = "rgba(242, 204, 101, 0.45)";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-220, -220, 440, 440);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPortalArchGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-2.15, 0);
  shape.lineTo(-2.15, 6.2);
  shape.lineTo(2.15, 6.2);
  shape.lineTo(2.15, 0);
  shape.lineTo(1.58, 0);
  shape.lineTo(1.58, 3.6);
  shape.quadraticCurveTo(1.42, 5.25, 0, 5.75);
  shape.quadraticCurveTo(-1.42, 5.25, -1.58, 3.6);
  shape.lineTo(-1.58, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.72,
    bevelEnabled: false,
    curveSegments: 16,
  });
  geo.translate(0, 0, -0.36);
  return geo;
}

function createPortalInnerShapeGeometry(): THREE.ShapeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-1.58, 0);
  shape.lineTo(1.58, 0);
  shape.lineTo(1.58, 3.6);
  shape.quadraticCurveTo(1.42, 5.25, 0, 5.75);
  shape.quadraticCurveTo(-1.42, 5.25, -1.58, 3.6);
  shape.closePath();
  return new THREE.ShapeGeometry(shape, 18);
}

const PORTAL_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PORTAL_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform vec3 uGlowColor;
  uniform float uHover;
  uniform float uFocus;
  uniform float uDim;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    // Normalize inner arch coordinates (~x: -1.58..1.58, y: 0..5.75)
    vec2 p = vec2(vUv.x / 1.58, (vUv.y - 2.65) / 2.95);
    float dist = length(vec2(p.x * 1.15, p.y));
    float angle = atan(p.y, p.x);

    float speed = 0.7 + uHover * 0.45 + uFocus * 0.9;
    float swirl = noise(vec2(dist * 4.5 - uTime * speed, angle * 2.2 + uTime * 0.35));
    float verticalRibbon = noise(vec2(p.x * 5.0, p.y * 2.6 - uTime * (0.9 + uHover * 0.5)));

    // Glowing central core & vertical arcane pillar
    float core = exp(-dist * (2.6 - uHover * 0.45 - uFocus * 0.8));
    float pillar = exp(-abs(p.x) * (4.4 - uHover * 0.9)) * smoothstep(1.1, -0.3, abs(p.y));
    float edgeRim = smoothstep(0.55, 1.05, dist) * 0.45;

    float intensity =
      (0.28 + swirl * 0.42 + verticalRibbon * 0.25) * (1.0 - dist * 0.32) +
      core * (0.95 + uHover * 0.55 + uFocus * 1.1) +
      pillar * 0.55;

    vec3 col = mix(uColor * 0.42, uColor, clamp(intensity, 0.0, 1.0));
    col = mix(col, uGlowColor, clamp(core * 0.85 + pillar * 0.45 + uFocus * 0.35, 0.0, 1.0));
    col += uGlowColor * edgeRim * (0.35 + uHover * 0.35);

    float brightness = (0.85 + uHover * 0.42 + uFocus * 0.75) * (1.0 - uDim * 0.72);
    float alpha = clamp(0.76 + core * 0.24 + uFocus * 0.2, 0.0, 1.0);

    gl_FragColor = vec4(col * brightness, alpha);
  }
`;

export function PortalHall3DScene({
  controllerRef,
  onPortalClick,
  onPortalHover,
}: {
  controllerRef: MutableRefObject<PortalHallController | null>;
  onPortalClick?: (id: PortalId) => void;
  onPortalHover?: (id: PortalId | null) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const onPortalClickRef = useRef(onPortalClick);
  const onPortalHoverRef = useRef(onPortalHover);
  onPortalClickRef.current = onPortalClick;
  onPortalHoverRef.current = onPortalHover;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let vw = container.clientWidth || window.innerWidth || 1440;
    let vh = container.clientHeight || window.innerHeight || 900;
    let isMobile = vw < 768;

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

    const getMaxDpr = (tier: QualityTier) =>
      tier === "performance" ? 0.85 : tier === "balanced" ? 1.0 : isMobile ? 1.0 : 1.25;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isMobile && qualityTier === "high",
      powerPreference: "high-performance",
      alpha: false,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, getMaxDpr(qualityTier)));
    renderer.setSize(vw, vh);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0908);
    scene.fog = new THREE.FogExp2(0x110d09, 0.022);

    const camera = new THREE.PerspectiveCamera(isMobile ? 58 : 50, vw / vh, 0.1, 65);
    const defaultCamPos = new THREE.Vector3(0, 2.95, isMobile ? 11.2 : 9.2);
    const defaultLookAt = new THREE.Vector3(0, 3.05, -6.5);
    camera.position.copy(defaultCamPos);
    camera.lookAt(defaultLookAt);

    // Shared Materials & Textures
    const floorTex = createStoneFloorTexture();
    const wallTex = createWallStoneTexture();
    const sigilTex = createFloorSigilTexture();

    const floorMat = new THREE.MeshPhongMaterial({
      map: floorTex,
      specular: new THREE.Color(0x705636),
      shininess: 48,
    });
    const stoneWallMat = new THREE.MeshLambertMaterial({
      map: wallTex,
    });
    const carvedStoneMat = new THREE.MeshLambertMaterial({
      color: 0x3b2f24,
    });
    const goldMat = new THREE.MeshPhongMaterial({
      color: 0xd6ad60,
      specular: new THREE.Color(0xffe7ab),
      shininess: 80,
    });
    const burgundyMat = new THREE.MeshLambertMaterial({
      color: 0x5c0f1d,
    });
    const lanternGlowMat = new THREE.MeshBasicMaterial({
      color: 0xffe4a0,
    });

    // Rotunda Floor + Central Circular Magical Emblem
    const floorMesh = new THREE.Mesh(new THREE.CircleGeometry(24, 48), floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    scene.add(floorMesh);

    const sigilMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(10.5, 10.5),
      new THREE.MeshBasicMaterial({
        map: sigilTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    sigilMesh.rotation.x = -Math.PI / 2;
    sigilMesh.position.set(0, 0.015, 0.5);
    scene.add(sigilMesh);

    // Outer Rotunda Back Wall & Vaulted Dome Ribs
    const rotundaRadius = 12.6;
    const backWall = new THREE.Mesh(
      new THREE.CylinderGeometry(
        rotundaRadius + 1.2,
        rotundaRadius + 1.2,
        13,
        36,
        1,
        true,
        Math.PI * 0.62,
        Math.PI * 0.76
      ),
      new THREE.MeshLambertMaterial({
        map: wallTex,
        side: THREE.BackSide,
      })
    );
    backWall.position.y = 6.5;
    scene.add(backWall);

    const ceilingCap = new THREE.Mesh(
      new THREE.SphereGeometry(rotundaRadius + 1.4, 28, 12, 0, Math.PI * 2, 0, Math.PI * 0.45),
      new THREE.MeshLambertMaterial({ color: 0x16110d, side: THREE.BackSide })
    );
    ceilingCap.position.y = 6.2;
    scene.add(ceilingCap);

    // Build 5 Monumental Portals in Semicircular Arcade
    const archGeo = createPortalArchGeometry();
    const innerShapeGeo = createPortalInnerShapeGeometry();
    const daisGeo = new THREE.CylinderGeometry(2.35, 2.55, 0.36, 20);
    const poolGeo = new THREE.PlaneGeometry(4.2, 6.4);

    interface PortalRuntime {
      id: PortalId;
      worldPos: THREE.Vector3;
      lookTarget: THREE.Vector3;
      camTarget: THREE.Vector3;
      uniforms: {
        uTime: { value: number };
        uColor: { value: THREE.Color };
        uGlowColor: { value: THREE.Color };
        uHover: { value: number };
        uFocus: { value: number };
        uDim: { value: number };
      };
      hitMesh: THREE.Mesh;
      poolMat: THREE.MeshBasicMaterial;
      hoverVal: number;
      focusVal: number;
      dimVal: number;
    }

    const portalRuntimes: PortalRuntime[] = [];
    const hitMeshes: THREE.Mesh[] = [];

    for (const cfg of PORTAL_CONFIGS) {
      const px = Math.sin(cfg.angle) * rotundaRadius;
      const pz = -Math.cos(cfg.angle) * rotundaRadius;
      const rotY = -cfg.angle;

      const group = new THREE.Group();
      group.position.set(px, 0, pz);
      group.rotation.y = rotY;

      // Stepped Stone Dais
      const dais = new THREE.Mesh(daisGeo, carvedStoneMat);
      dais.position.y = 0.18;
      group.add(dais);

      // Stone Gothic Arch Frame
      const arch = new THREE.Mesh(archGeo, stoneWallMat);
      arch.position.y = 0.36;
      group.add(arch);

      // Ornate Gold Crest Medallion at Arch Crown
      const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), goldMat);
      crown.position.set(0, 6.25, 0.38);
      group.add(crown);

      // Animated Magical Energy Surface
      const uniforms = {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(cfg.colorHex) },
        uGlowColor: { value: new THREE.Color(cfg.glowHex) },
        uHover: { value: 0 },
        uFocus: { value: 0 },
        uDim: { value: 0 },
      };

      const energyMat = new THREE.ShaderMaterial({
        vertexShader: PORTAL_VERTEX_SHADER,
        fragmentShader: PORTAL_FRAGMENT_SHADER,
        uniforms,
        transparent: true,
        side: THREE.DoubleSide,
      });

      const energyMesh = new THREE.Mesh(innerShapeGeo, energyMat);
      energyMesh.position.set(0, 0.36, -0.05);
      energyMesh.userData.portalId = cfg.id;
      group.add(energyMesh);
      hitMeshes.push(energyMesh);

      // Floor Reflection Glow Pool in front of Portal
      const poolMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(cfg.colorHex),
        transparent: true,
        opacity: 0.2,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const poolMesh = new THREE.Mesh(poolGeo, poolMat);
      poolMesh.rotation.x = -Math.PI / 2;
      poolMesh.position.set(0, 0.025, 3.4);
      group.add(poolMesh);

      scene.add(group);

      const worldPos = new THREE.Vector3(px, 3.05, pz);
      const inwardDir = new THREE.Vector3(-Math.sin(cfg.angle), 0, Math.cos(cfg.angle));
      const camTarget = new THREE.Vector3(px, 2.85, pz).addScaledVector(inwardDir, 3.1);

      portalRuntimes.push({
        id: cfg.id,
        worldPos,
        lookTarget: worldPos.clone(),
        camTarget,
        uniforms,
        hitMesh: energyMesh,
        poolMat,
        hoverVal: 0,
        focusVal: 0,
        dimVal: 0,
      });
    }

    // 6 Massive Fluted Gothic Pillars with Warm Lanterns & Burgundy Banners
    const pillarAngles = [-0.725, -0.435, -0.145, 0.145, 0.435, 0.725];
    const pillarGeo = new THREE.CylinderGeometry(0.46, 0.56, 7.6, 12);
    const baseGeo = new THREE.BoxGeometry(1.4, 0.9, 1.4);
    const capitalGeo = new THREE.BoxGeometry(1.35, 0.45, 1.35);
    const lanternGeo = new THREE.BoxGeometry(0.32, 0.52, 0.32);
    const bannerGeo = new THREE.PlaneGeometry(0.85, 2.4);

    const pillarInst = new THREE.InstancedMesh(pillarGeo, carvedStoneMat, pillarAngles.length);
    const baseInst = new THREE.InstancedMesh(baseGeo, carvedStoneMat, pillarAngles.length);
    const capInst = new THREE.InstancedMesh(capitalGeo, goldMat, pillarAngles.length);
    const lanternInst = new THREE.InstancedMesh(lanternGeo, lanternGlowMat, pillarAngles.length);
    const bannerInst = new THREE.InstancedMesh(bannerGeo, burgundyMat, pillarAngles.length);

    const dummy = new THREE.Object3D();
    pillarAngles.forEach((ang, idx) => {
      const r = rotundaRadius - 0.15;
      const x = Math.sin(ang) * r;
      const z = -Math.cos(ang) * r;

      dummy.position.set(x, 3.8, z);
      dummy.rotation.set(0, -ang, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      pillarInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(x, 0.45, z);
      dummy.updateMatrix();
      baseInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(x, 7.6, z);
      dummy.updateMatrix();
      capInst.setMatrixAt(idx, dummy.matrix);

      const lx = Math.sin(ang) * (r - 0.75);
      const lz = -Math.cos(ang) * (r - 0.75);
      dummy.position.set(lx, 4.15, lz);
      dummy.updateMatrix();
      lanternInst.setMatrixAt(idx, dummy.matrix);

      const bx = Math.sin(ang) * (r - 0.55);
      const bz = -Math.cos(ang) * (r - 0.55);
      dummy.position.set(bx, 6.2, bz);
      dummy.updateMatrix();
      bannerInst.setMatrixAt(idx, dummy.matrix);
    });
    pillarInst.instanceMatrix.needsUpdate = true;
    baseInst.instanceMatrix.needsUpdate = true;
    capInst.instanceMatrix.needsUpdate = true;
    lanternInst.instanceMatrix.needsUpdate = true;
    bannerInst.instanceMatrix.needsUpdate = true;
    scene.add(pillarInst, baseInst, capInst, lanternInst, bannerInst);

    // Subtle Floating Golden Dust Motes
    const dustCount = isMobile ? 24 : 56;
    const dustArr = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustArr[i * 3] = (((i * 37) % 100) / 100 - 0.5) * 18;
      dustArr[i * 3 + 1] = ((i * 53) % 60) / 10 + 0.8;
      dustArr[i * 3 + 2] = -(((i * 29) % 100) / 100) * 13 + 3;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustArr, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xffe4a0,
      size: isMobile ? 0.06 : 0.08,
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // Warm Cathedral Lighting
    const hemiLight = new THREE.HemisphereLight(0xffe1b0, 0x241810, 1.35);
    scene.add(hemiLight);

    const centerWarmLight = new THREE.PointLight(0xffcf70, 42, 32, 1.3);
    centerWarmLight.position.set(0, 6.5, 1.5);
    scene.add(centerWarmLight);

    const leftLanternLight = new THREE.PointLight(0xffb84d, 24, 22, 1.4);
    leftLanternLight.position.set(-7.5, 4.4, -4);
    const rightLanternLight = new THREE.PointLight(0xffb84d, 24, 22, 1.4);
    rightLanternLight.position.set(7.5, 4.4, -4);
    scene.add(leftLanternLight, rightLanternLight);

    // Animation & Camera State
    let isActive = false;
    let hoveredId: PortalId | null = null;
    let selectedId: PortalId | null = null;
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let slowFrames = 0;

    const camCurrentPos = defaultCamPos.clone();
    const camCurrentLook = defaultLookAt.clone();
    const camTargetPos = defaultCamPos.clone();
    const camTargetLook = defaultLookAt.clone();

    const animate = (now: number) => {
      rafId = 0;
      if (!isActive) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      if (!prefersReduced) {
        elapsed += dt;
      }

      const blend = Math.min(1, dt * 6.5);

      if (selectedId) {
        const targetPortal = portalRuntimes.find((p) => p.id === selectedId);
        if (targetPortal) {
          camTargetPos.copy(targetPortal.camTarget);
          camTargetLook.copy(targetPortal.lookTarget);
        }
      } else {
        camTargetPos.copy(defaultCamPos);
        camTargetLook.copy(defaultLookAt);
      }

      camCurrentPos.lerp(camTargetPos, blend);
      camCurrentLook.lerp(camTargetLook, blend);
      camera.position.copy(camCurrentPos);
      camera.lookAt(camCurrentLook);

      for (const p of portalRuntimes) {
        const targetHover = !selectedId && hoveredId === p.id ? 1 : 0;
        const targetFocus = selectedId === p.id ? 1 : 0;
        const targetDim = selectedId && selectedId !== p.id ? 1 : 0;

        p.hoverVal += (targetHover - p.hoverVal) * Math.min(1, dt * 8);
        p.focusVal += (targetFocus - p.focusVal) * Math.min(1, dt * 5);
        p.dimVal += (targetDim - p.dimVal) * Math.min(1, dt * 5);

        p.uniforms.uTime.value = elapsed;
        p.uniforms.uHover.value = p.hoverVal;
        p.uniforms.uFocus.value = p.focusVal;
        p.uniforms.uDim.value = p.dimVal;
        p.poolMat.opacity =
          (0.18 + p.hoverVal * 0.14 + p.focusVal * 0.25) * (1 - p.dimVal * 0.7);
      }

      if (dustPoints.visible && !prefersReduced) {
        dustPoints.position.y = Math.sin(elapsed * 0.6) * 0.18;
      }

      const t0 = performance.now();
      renderer.render(scene, camera);
      const renderMs = performance.now() - t0;
      if (renderMs > 22) {
        slowFrames += 1;
        if (slowFrames >= 5) {
          slowFrames = 0;
          if (qualityTier === "high") {
            qualityTier = "balanced";
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, getMaxDpr("balanced")));
          } else if (qualityTier === "balanced") {
            qualityTier = "performance";
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, getMaxDpr("performance")));
            dustPoints.visible = false;
          }
        }
      } else {
        slowFrames = 0;
      }

      rafId = window.requestAnimationFrame(animate);
    };

    const startLoop = () => {
      if (!rafId && isActive) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(animate);
      }
    };

    controllerRef.current = {
      setActive: (active: boolean) => {
        isActive = active;
        if (active) {
          startLoop();
        } else if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      setHovered: (id: PortalId | null) => {
        hoveredId = id;
      },
      enterPortal: (id: PortalId) => {
        selectedId = id;
      },
      returnToHall: () => {
        selectedId = null;
      },
    };

    // Raycasting on the 3D Canvas so clicking directly on any 3D portal works too
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const getHitPortal = (clientX: number, clientY: number): PortalId | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return null;
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        return (hits[0].object.userData.portalId as PortalId) ?? null;
      }
      return null;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isActive || selectedId) return;
      const hit = getHitPortal(e.clientX, e.clientY);
      if (hit !== hoveredId) {
        hoveredId = hit;
        renderer.domElement.style.cursor = hit ? "pointer" : "default";
        onPortalHoverRef.current?.(hit);
      }
    };

    const onClick = (e: MouseEvent) => {
      if (!isActive || selectedId) return;
      const hit = getHitPortal(e.clientX, e.clientY);
      if (hit) {
        onPortalClickRef.current?.(hit);
      }
    };

    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("click", onClick);

    const onResize = () => {
      vw = container.clientWidth || window.innerWidth || 1440;
      vh = container.clientHeight || window.innerHeight || 900;
      isMobile = vw < 768;
      defaultCamPos.set(0, 2.95, isMobile ? 11.2 : 9.2);
      camera.fov = isMobile ? 58 : 50;
      camera.aspect = vw / vh;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, getMaxDpr(qualityTier))
      );
      renderer.setSize(vw, vh);
      if (isActive) renderer.render(scene, camera);
    };

    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    // Pre-compile shaders during idle so entering from the About Door is instantaneous
    let warmupCanceled = false;
    let idleHandle: number | null = null;
    let timeoutHandle: ReturnType<typeof setTimeout> | null = null;
    const runWarmup = () => {
      if (warmupCanceled) return;
      renderer.compile(scene, camera);
      renderer.render(scene, camera);
    };
    if (typeof window.requestIdleCallback === "function") {
      idleHandle = window.requestIdleCallback(runWarmup, { timeout: 900 });
    } else {
      timeoutHandle = setTimeout(runWarmup, 450);
    }

    return () => {
      warmupCanceled = true;
      if (idleHandle !== null && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleHandle);
      }
      if (timeoutHandle !== null) clearTimeout(timeoutHandle);
      if (rafId) window.cancelAnimationFrame(rafId);
      controllerRef.current = null;
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("click", onClick);
      ro.disconnect();
      floorTex.dispose();
      wallTex.dispose();
      sigilTex.dispose();
      archGeo.dispose();
      innerShapeGeo.dispose();
      daisGeo.dispose();
      poolGeo.dispose();
      dustGeo.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [controllerRef]);

  return (
    <div
      ref={containerRef}
      data-testid="portal-hall-3d-canvas"
      className="absolute inset-0 h-full w-full"
    />
  );
}
