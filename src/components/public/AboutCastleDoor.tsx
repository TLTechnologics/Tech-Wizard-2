"use client";

import type { RefObject } from "react";

interface AboutCastleDoorProps {
  stageRef: RefObject<HTMLDivElement | null>;
  headerRef: RefObject<HTMLDivElement | null>;
  leftLeafRef: RefObject<HTMLDivElement | null>;
  rightLeafRef: RefObject<HTMLDivElement | null>;
}

const IMAGE_SRC = "/assets/images/about-door.jpg";
const MOBILE_IMAGE_SRC = "/assets/images/about-door-mobile.jpg";

// Outer stone archway, ivy, lanterns, banners, pillars, and stone steps with the center double-doorway cut out
const OUTER_FRAME_CLIP =
  "polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 23% 89%, 23% 34%, 27% 23%, 36% 16%, 50% 13%, 64% 16%, 73% 23%, 77% 34%, 77% 89%, 23% 89%)";

// Exact left and right halves of the double door split at the 50% center seam
const LEFT_DOOR_CLIP =
  "polygon(23% 89%, 23% 34%, 27% 23%, 36% 16%, 50% 13%, 50% 89%)";

const RIGHT_DOOR_CLIP =
  "polygon(50% 89%, 50% 13%, 64% 16%, 73% 23%, 77% 34%, 77% 89%)";

const MOBILE_OUTER_FRAME_CLIP =
  "polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 21% 84%, 21% 37%, 26% 26%, 36% 20%, 50% 18%, 64% 20%, 74% 26%, 79% 37%, 79% 84%, 21% 84%)";

const MOBILE_LEFT_DOOR_CLIP =
  "polygon(21% 84%, 21% 37%, 26% 26%, 36% 20%, 50% 18%, 50% 84%)";

const MOBILE_RIGHT_DOOR_CLIP =
  "polygon(50% 84%, 50% 18%, 64% 20%, 74% 26%, 79% 37%, 79% 84%)";

export function AboutCastleDoor({
  stageRef,
  headerRef,
  leftLeafRef,
  rightLeafRef,
}: AboutCastleDoorProps) {
  return (
    <div
      ref={stageRef}
      id="about"
      data-testid="about-castle-door-stage"
      aria-label="About TECH WIZARD 2027"
      className="tw-svh-screen pointer-events-none fixed inset-0 z-[36] min-h-[100dvh] w-screen overflow-hidden bg-transparent"
      style={{
        opacity: 0,
        visibility: "hidden",
        perspective: "1600px",
      }}
    >
      {/* Unused header ref anchor kept for compatibility with scroll controller */}
      <div ref={headerRef} className="hidden" aria-hidden="true" />

      {/* Dedicated Full-Screen Edge-to-Edge Mobile Portrait About Us Artwork with 3D-Hinged Door Leaves (< 768px) */}
      <div
        className="relative h-full min-h-[100dvh] w-screen overflow-hidden md:hidden"
        style={{
          perspective: "1400px",
          transformStyle: "preserve-3d",
        }}
      >
        {/* Mobile Layer 1: Outer Stone Archway, Banners, Ivy & Steps */}
        <img
          src={MOBILE_IMAGE_SRC}
          alt="About TECH WIZARD 2027 — Hosted by LJCCA and AiRA Lab"
          data-testid="mobile-about-door-image"
          draggable={false}
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-center"
          style={{ clipPath: MOBILE_OUTER_FRAME_CLIP }}
        />

        {/* Warm Golden Interior Light Streaming Through Parting Door Seam */}
        <div
          aria-hidden="true"
          style={{ opacity: "var(--tw-door-seam-glow, 0)" }}
          className="pointer-events-none absolute inset-x-[22%] bottom-[16%] top-[20%] bg-[radial-gradient(ellipse_at_50%_50%,rgba(255,224,138,0.65)_0%,rgba(214,173,96,0.22)_45%,transparent_75%)]"
        />

        {/* Mobile Layer 2: Left Door Leaf (swings inward on 21% jamb hinge) */}
        <div
          data-testid="mobile-about-door-left-leaf"
          className="pointer-events-none absolute inset-0 will-change-transform"
          style={{
            transformOrigin: "21% 52%",
            transform: "rotateY(var(--tw-door-deg, 0deg))",
            clipPath: MOBILE_LEFT_DOOR_CLIP,
          }}
        >
          <img
            src={MOBILE_IMAGE_SRC}
            alt="About TECH WIZARD 2027 — Left Door"
            draggable={false}
            className="h-full w-full select-none object-cover object-center"
          />
        </div>

        {/* Mobile Layer 3: Right Door Leaf (swings inward on 79% jamb hinge) */}
        <div
          data-testid="mobile-about-door-right-leaf"
          className="pointer-events-none absolute inset-0 will-change-transform"
          style={{
            transformOrigin: "79% 52%",
            transform: "rotateY(calc(var(--tw-door-deg, 0deg) * -1))",
            clipPath: MOBILE_RIGHT_DOOR_CLIP,
          }}
        >
          <img
            src={MOBILE_IMAGE_SRC}
            alt="About TECH WIZARD 2027 — Right Door"
            draggable={false}
            className="h-full w-full select-none object-cover object-center"
          />
        </div>
      </div>

      {/* Desktop Full-bleed edge-to-edge architectural 3D-hinged doorway (>= 768px, unchanged) */}
      <div
        className="relative hidden h-full w-full md:block"
        style={{
          perspective: "1600px",
          transformStyle: "preserve-3d",
        }}
      >
        {/* Layer 1: Continuous Stone Archway, Pillars, Banners, Ivy & Steps (cutout reveals Corridor behind) */}
        <img
          src={IMAGE_SRC}
          alt="TECH WIZARD 2027 Castle Archway"
          draggable={false}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center select-none"
          style={{ clipPath: OUTER_FRAME_CLIP }}
        />

        {/* Layer 2: Left Door Leaf (swings INWARD into the corridor on its 23% stone jamb hinge) */}
        <div
          ref={leftLeafRef}
          className="pointer-events-none absolute inset-0 will-change-transform"
          style={{
            transformOrigin: "23% 52%",
            transform: "rotateY(0deg)",
            clipPath: LEFT_DOOR_CLIP,
          }}
        >
          <img
            src={IMAGE_SRC}
            alt="About TECH WIZARD 2027 — Left Door"
            draggable={false}
            className="h-full w-full object-cover object-center select-none"
          />
        </div>

        {/* Layer 3: Right Door Leaf (swings INWARD into the corridor on its 77% stone jamb hinge) */}
        <div
          ref={rightLeafRef}
          className="pointer-events-none absolute inset-0 will-change-transform"
          style={{
            transformOrigin: "77% 52%",
            transform: "rotateY(0deg)",
            clipPath: RIGHT_DOOR_CLIP,
          }}
        >
          <img
            src={IMAGE_SRC}
            alt="About TECH WIZARD 2027 — Right Door"
            draggable={false}
            className="h-full w-full object-cover object-center select-none"
          />
        </div>
      </div>
    </div>
  );
}
