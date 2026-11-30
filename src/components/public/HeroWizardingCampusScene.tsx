function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function quadPath(
  tl: [number, number],
  tr: [number, number],
  br: [number, number],
  bl: [number, number]
): string {
  return `M${tl[0].toFixed(1)} ${tl[1].toFixed(1)} L${tr[0].toFixed(1)} ${tr[1].toFixed(1)} L${br[0].toFixed(1)} ${br[1].toFixed(1)} L${bl[0].toFixed(1)} ${bl[1].toFixed(1)} Z`;
}

// Perspective coordinates for the dominant LJCCA foreground silhouette (viewBox 640x460):
// Scaled to occupy ~60-70% of the hero section while preserving exact reference proportions.
function mainFrontQuad(u: number, v: number): [number, number] {
  const x = lerp(228, 510, u);
  const topY = lerp(84, 38, u);
  const botY = lerp(424, 449, u);
  return [x, lerp(topY, botY, v)];
}

function rightWingQuad(u: number, v: number): [number, number] {
  const x = lerp(510, 638, u);
  const topY = lerp(182, 206, u);
  const botY = lerp(449, 426, u);
  return [x, lerp(topY, botY, v)];
}

function leftCampusQuad(u: number, v: number): [number, number] {
  const x = lerp(12, 228, u);
  const topY = lerp(314, 294, u);
  const botY = lerp(433, 424, u);
  return [x, lerp(topY, botY, v)];
}

/** Shared responsive width helpers so Hero and CinematicLoader match pixel-for-pixel. */
export function getHogwartsWidthPx(vw: number): number {
  if (vw >= 1280) return 385;
  if (vw >= 1024) return 340;
  if (vw >= 640) return 256;
  return Math.round(Math.max(155, Math.min(210, vw * 0.48)));
}

export function getLjccaWidthPx(vw: number): number {
  if (vw >= 1280) return Math.min(vw * 0.65, 955);
  if (vw >= 1024) return Math.min(vw * 0.63, 955);
  if (vw >= 640) return Math.min(vw * 0.7, 575);
  return Math.min(vw * 0.84, 365);
}

/** Exact viewport pixel center of LJCCA's ground-floor entrance under the awning. */
export function getLjccaPortalAnchor(
  vw: number,
  vh: number
): { doorX: number; doorY: number } {
  const w = getLjccaWidthPx(vw);
  const h = w * (460 / 640);
  const rightPct = vw < 640 ? -0.04 : -0.015;
  const left = vw * (1 - rightPct) - w;
  const top = vh - h;
  return {
    doorX: left + (370 / 640) * w,
    doorY: top + (424 / 460) * h,
  };
}

/** Shared blue moonlit sky atmosphere, stars, drifting clouds, moon orb, and distant horizon ridges. */
export function WizardingSkyBackdrop() {
  return (
    <>
      {/* Deep midnight sky vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_38%,rgba(19,46,82,0.42)_0%,rgba(6,15,28,0.88)_65%,rgba(3,8,18,1)_100%)]" />

      {/* Subtle night starfield */}
      <svg
        viewBox="0 0 1440 540"
        preserveAspectRatio="xMidYMin slice"
        className="pointer-events-none absolute inset-x-0 top-0 h-[68%] w-full opacity-75"
      >
        {[
          [90, 62, 1.1, 0.6],
          [165, 118, 0.9, 0.45],
          [240, 44, 1.3, 0.75],
          [310, 148, 0.8, 0.4],
          [420, 72, 1.2, 0.65],
          [515, 36, 0.9, 0.5],
          [590, 128, 1.0, 0.45],
          [685, 58, 1.4, 0.8],
          [780, 96, 0.9, 0.5],
          [870, 42, 1.2, 0.7],
          [960, 118, 0.8, 0.4],
          [1045, 64, 1.3, 0.65],
          [1130, 140, 1.0, 0.5],
          [1220, 48, 1.1, 0.6],
          [1340, 92, 1.2, 0.55],
          [180, 210, 0.8, 0.35],
          [380, 195, 1.0, 0.4],
          [640, 175, 0.9, 0.35],
          [920, 188, 1.1, 0.45],
        ].map(([cx, cy, r, op], i) => (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={r}
            fill="#E8F1FC"
            fillOpacity={op}
          />
        ))}
      </svg>

      {/* Large realistic textured full moon on upper-right behind LJCCA */}
      <div className="pointer-events-none absolute right-[4%] top-[6%] h-28 w-28 sm:right-[7%] sm:top-[7%] sm:h-40 sm:w-40 lg:right-[8.5%] lg:top-[7.5%] lg:h-48 lg:w-48">
        <div className="absolute -inset-10 rounded-full bg-[radial-gradient(circle,rgba(196,218,245,0.28)_0%,rgba(116,154,200,0.12)_48%,transparent_72%)]" />
        <svg viewBox="0 0 160 160" className="relative h-full w-full opacity-90">
          <defs>
            <radialGradient id="tw-moon-surface" cx="38%" cy="34%" r="68%">
              <stop offset="0%" stopColor="#F5F8FD" />
              <stop offset="52%" stopColor="#D7E3F2" />
              <stop offset="86%" stopColor="#9DB3CE" />
              <stop offset="100%" stopColor="#7289A8" />
            </radialGradient>
          </defs>
          <circle cx="80" cy="80" r="68" fill="url(#tw-moon-surface)" />
          {/* Subtle lunar maria / crater shading */}
          <ellipse cx="62" cy="58" rx="18" ry="13" fill="#8BA1BE" fillOpacity="0.24" />
          <ellipse cx="102" cy="74" rx="15" ry="19" fill="#7D94B3" fillOpacity="0.2" />
          <circle cx="74" cy="104" r="11" fill="#8299B8" fillOpacity="0.2" />
          <circle cx="52" cy="90" r="6.5" fill="#788FAD" fillOpacity="0.18" />
          <circle cx="96" cy="48" r="5.5" fill="#8CA3C0" fillOpacity="0.18" />
        </svg>
      </div>

      {/* Drifting dark storm clouds across the upper midnight sky */}
      <svg
        viewBox="0 0 1440 360"
        preserveAspectRatio="xMidYMin slice"
        className="animate-cloud-drift pointer-events-none absolute inset-x-0 top-0 h-56 w-[106%] -left-[3%] opacity-80 sm:h-72 lg:h-80"
      >
        <defs>
          <linearGradient id="tw-cloud-dark" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#081426" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#0D213B" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="tw-cloud-rim" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#1B365A" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#2B4E7C" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#142946" stopOpacity="0.12" />
          </linearGradient>
        </defs>
        <path
          d="M0 110C110 82 185 118 285 96C385 74 445 106 555 88C675 68 760 112 875 94C995 76 1085 112 1210 92C1315 76 1385 96 1440 88V0H0V110Z"
          fill="url(#tw-cloud-dark)"
        />
        <path
          d="M120 154C168 128 242 130 296 148C344 124 415 130 462 152C412 168 205 172 120 154Z"
          fill="url(#tw-cloud-rim)"
        />
        <path
          d="M840 138C910 108 995 114 1062 134C1125 104 1228 110 1302 142C1220 162 935 162 840 138Z"
          fill="url(#tw-cloud-rim)"
        />
      </svg>

      {/* Atmospheric blue sky depth haze */}
      <div className="absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-[#050E1B] via-[#0A1C33]/80 to-transparent" />

      {/* Distant mountain ridge across the full horizon */}
      <svg
        viewBox="0 0 1440 320"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-x-0 bottom-0 h-44 w-full sm:h-56 lg:h-64"
      >
        <defs>
          <linearGradient id="tw-far-ridge" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#132946" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#091628" stopOpacity="0.94" />
          </linearGradient>
          <linearGradient id="tw-mid-ridge" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0E2038" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#071221" stopOpacity="1" />
          </linearGradient>
        </defs>
        <path
          d="M0 320V214L125 182L265 210L430 185L610 218L790 194L975 224L1175 188L1330 208L1440 196V320H0Z"
          fill="url(#tw-far-ridge)"
        />
        <path
          d="M0 320V254C190 236 355 262 560 246C780 228 970 236 1210 246C1320 250 1390 256 1440 260V320H0Z"
          fill="url(#tw-mid-ridge)"
        />
      </svg>
    </>
  );
}

/** Shared enlarged distant Hogwarts Castle grounded in mountain mist. */
export function HogwartsCastleLayer({ idPrefix = "tw" }: { idPrefix?: string }) {
  return (
    <div className="absolute bottom-0 left-0 w-[48vw] min-w-[155px] max-w-[210px] opacity-90 sm:w-[256px] sm:min-w-0 sm:max-w-none sm:opacity-85 lg:w-[340px] xl:w-[385px]">
      <svg
        viewBox="0 0 380 285"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-auto w-full"
      >
        <defs>
          <linearGradient
            id={`${idPrefix}-hogwarts-body`}
            x1="175"
            y1="26"
            x2="175"
            y2="165"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#28466A" stopOpacity="0.64" />
            <stop offset="62%" stopColor="#162D49" stopOpacity="0.76" />
            <stop offset="100%" stopColor="#0D1E34" stopOpacity="0.9" />
          </linearGradient>
          <linearGradient
            id={`${idPrefix}-hogwarts-mountain`}
            x1="160"
            y1="138"
            x2="160"
            y2="285"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#132944" />
            <stop offset="48%" stopColor="#0B192C" />
            <stop offset="100%" stopColor="#071221" />
          </linearGradient>
          <linearGradient
            id={`${idPrefix}-hogwarts-ridge-front`}
            x1="180"
            y1="190"
            x2="180"
            y2="285"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#0B1B30" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#071221" stopOpacity="1" />
          </linearGradient>
          <linearGradient
            id={`${idPrefix}-hogwarts-mist`}
            x1="0"
            y1="126"
            x2="0"
            y2="238"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#183559" stopOpacity="0" />
            <stop offset="45%" stopColor="#173354" stopOpacity="0.48" />
            <stop offset="78%" stopColor="#0F233C" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#081526" stopOpacity="0" />
          </linearGradient>
        </defs>

        <path
          d="M66 164V132L73 114L80 132V143H96V110L108 76L120 110V138H134V97L146 62L158 97V135H172V82L186 34L200 82V130H214V100L226 70L238 100V140H254V118L264 94L274 118V164H66Z"
          fill={`url(#${idPrefix}-hogwarts-body)`}
        />
        <path
          d="M108 76L120 110M146 62L158 97M186 34L200 82M226 70L238 100"
          stroke="#6A8FB8"
          strokeOpacity="0.24"
          strokeWidth="1"
        />
        <rect x="105.5" y="117" width="2.2" height="4.2" rx="0.8" fill="#D9BC7E" fillOpacity="0.26" />
        <rect x="143.5" y="108" width="2.4" height="4.6" rx="0.8" fill="#E3C88E" fillOpacity="0.32" />
        <rect x="183.5" y="96" width="2.6" height="5.2" rx="0.9" fill="#E3C88E" fillOpacity="0.36" />
        <rect x="183.5" y="112" width="2.4" height="4.6" rx="0.9" fill="#C9AB6D" fillOpacity="0.25" />
        <rect x="223.5" y="110" width="2.2" height="4.2" rx="0.8" fill="#D9BC7E" fillOpacity="0.26" />

        {/* Rocky mountain ridge physically grounding Hogwarts */}
        <path
          d="M0 285V212L34 184L64 156L90 145L136 143L196 142L250 148L286 164L326 194L374 234L380 285H0Z"
          fill={`url(#${idPrefix}-hogwarts-mountain)`}
        />
        <path
          d="M64 156L90 145L136 143L196 142L250 148L286 164"
          stroke="#355780"
          strokeOpacity="0.3"
          strokeWidth="0.95"
        />
        {/* Atmospheric valley mist partially blending the stone foundation */}
        <path
          d="M0 160C68 148 138 172 220 158C280 148 330 166 380 182V238H0V160Z"
          fill={`url(#${idPrefix}-hogwarts-mist)`}
        />
        <path
          d="M0 285V228C75 212 145 224 225 234C295 242 340 248 380 254V285H0Z"
          fill={`url(#${idPrefix}-hogwarts-ridge-front)`}
        />
      </svg>
    </div>
  );
}

/** Shared dominant LJCCA architectural silhouette (60-70% hero visual weight). */
export function LjccaSilhouetteLayer({
  idPrefix = "tw",
  interactivePortal = false,
}: {
  idPrefix?: string;
  interactivePortal?: boolean;
}) {
  // Ground-floor double entrance quad directly beneath the curved barrel-vault awning
  const portalQuad = (u: number, v: number): [number, number] => {
    const x = lerp(224, 516, u);
    const yTop = lerp(403, 427, u);
    const yBot = lerp(423, 449, u);
    return [x, lerp(yTop, yBot, v)];
  };
  // Exact 5 columns x 4 floors waffle-grid bays from the LJCCA reference photograph
  const gridCols = [0, 1, 2, 3, 4].map((i) => ({
    u0: 0.032 + i * 0.19,
    u1: 0.032 + i * 0.19 + 0.162,
  }));
  const gridRows = [0, 1, 2, 3].map((r) => ({
    v0: 0.11 + r * 0.205,
    v1: 0.11 + r * 0.205 + 0.172,
  }));

  const signCenter = mainFrontQuad(0.5, 0.056);
  const signAngleDeg = (Math.atan2(38 - 84, 510 - 228) * 180) / Math.PI;

  return (
    <div className="absolute bottom-0 right-[-4%] w-[84vw] max-w-[365px] sm:right-[-1.5%] sm:w-[70vw] sm:max-w-[575px] lg:right-[-1.5%] lg:w-[63vw] xl:w-[65vw] lg:max-w-[955px]">
      {/* Soft atmospheric backlight & depth glow behind the silhouette (radial gradient avoids expensive blur-3xl GPU pass) */}
      <div className="absolute inset-x-[2%] bottom-0 top-[2%] rounded-full bg-[radial-gradient(ellipse_at_60%_52%,rgba(54,98,148,0.28)_0%,rgba(22,48,82,0.12)_52%,transparent_78%)]" />

      <svg
        viewBox="0 0 640 460"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative h-auto w-full"
      >
        <defs>
          <linearGradient id={`${idPrefix}-sil-main`} x1="228" y1="38" x2="510" y2="449" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#193458" />
            <stop offset="35%" stopColor="#0F233D" />
            <stop offset="76%" stopColor="#081426" />
            <stop offset="100%" stopColor="#040B16" />
          </linearGradient>
          <linearGradient id={`${idPrefix}-sil-wing`} x1="510" y1="182" x2="638" y2="426" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0F213B" />
            <stop offset="60%" stopColor="#081426" />
            <stop offset="100%" stopColor="#040A14" />
          </linearGradient>
          <linearGradient id={`${idPrefix}-sil-left-campus`} x1="12" y1="294" x2="228" y2="433" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0B192E" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#040B16" />
          </linearGradient>
          <linearGradient id={`${idPrefix}-sil-canopy`} x1="218" y1="358" x2="518" y2="418" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1D3A60" />
            <stop offset="55%" stopColor="#112744" />
            <stop offset="100%" stopColor="#071324" />
          </linearGradient>
          <linearGradient id={`${idPrefix}-sil-recess`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFE7A6" stopOpacity="0.88" />
            <stop offset="48%" stopColor="#E6A43A" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#6D3F12" stopOpacity="0.82" />
          </linearGradient>
          <linearGradient id={`${idPrefix}-sil-recess-dim`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F5CF7B" stopOpacity="0.58" />
            <stop offset="55%" stopColor="#B87624" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#2A190A" stopOpacity="0.78" />
          </linearGradient>
          <linearGradient id={`${idPrefix}-banner-burgundy`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7C1124" />
            <stop offset="70%" stopColor="#560B18" />
            <stop offset="100%" stopColor="#3B0710" />
          </linearGradient>
          <linearGradient id={`${idPrefix}-edge-rim`} x1="228" y1="84" x2="510" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#85ABD4" stopOpacity="0.36" />
            <stop offset="65%" stopColor="#B2CFF0" stopOpacity="0.54" />
            <stop offset="100%" stopColor="#CCE0F5" stopOpacity="0.58" />
          </linearGradient>
          <linearGradient id={`${idPrefix}-spine-rim`} x1="510" y1="38" x2="510" y2="449" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#CCE0F5" stopOpacity="0.55" />
            <stop offset="55%" stopColor="#7DA4CE" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#43658C" stopOpacity="0.08" />
          </linearGradient>
        </defs>

        {/* Ground shadow grounding the silhouette */}
        <path
          d="M0 435L228 424L510 450L640 426V460H0V435Z"
          fill="#040A15"
          fillOpacity="0.94"
        />

        {/* Stepped rooftop penthouse silhouette peeking behind terrace */}
        <path
          d="M510 66L602 92V196L510 182Z"
          fill="#09172B"
          fillOpacity="0.9"
        />

        {/* Left low adjacent campus wing silhouette */}
        <path
          d={quadPath(
            leftCampusQuad(0, 0),
            leftCampusQuad(1, 0),
            leftCampusQuad(1, 1),
            leftCampusQuad(0, 1)
          )}
          fill={`url(#${idPrefix}-sil-left-campus)`}
        />
        <line
          x1="12"
          y1="314"
          x2="228"
          y2="294"
          stroke="#6C92BA"
          strokeOpacity="0.26"
          strokeWidth="0.95"
        />
        {[0.22, 0.50, 0.76].map((u) => (
          <path
            key={`lw-${u}`}
            d={quadPath(
              leftCampusQuad(u, 0.28),
              leftCampusQuad(u + 0.14, 0.28),
              leftCampusQuad(u + 0.14, 0.62),
              leftCampusQuad(u, 0.62)
            )}
            fill="#040B16"
            fillOpacity="0.65"
          />
        ))}

        {/* Main 5x4 LJCCA Building Silhouette */}
        <path
          d={quadPath(
            mainFrontQuad(0, 0),
            mainFrontQuad(1, 0),
            mainFrontQuad(1, 1),
            mainFrontQuad(0, 1)
          )}
          fill={`url(#${idPrefix}-sil-main)`}
        />

        {/* 5 Columns x 4 Floors Warm Glowing Architectural Windows */}
        {gridRows.map((row, rIdx) =>
          gridCols.map((col, cIdx) => {
            const tl = mainFrontQuad(col.u0, row.v0);
            const tr = mainFrontQuad(col.u1, row.v0);
            const br = mainFrontQuad(col.u1, row.v1);
            const bl = mainFrontQuad(col.u0, row.v1);

            // Ground-floor center bay sits behind the entrance portico
            const isPorticoBay = rIdx === 3 && (cIdx === 1 || cIdx === 2 || cIdx === 3);
            const isDimWindow = (rIdx + cIdx) % 3 === 0;
            const mullionXTop = lerp(tl[0], tr[0], 0.5);
            const mullionXBot = lerp(bl[0], br[0], 0.5);
            const mullionYLeft = lerp(tl[1], bl[1], 0.48);
            const mullionYRight = lerp(tr[1], br[1], 0.48);

            return (
              <g key={`sil-bay-${rIdx}-${cIdx}`}>
                <path
                  d={quadPath(tl, tr, br, bl)}
                  fill={
                    isPorticoBay
                      ? "#061121"
                      : isDimWindow
                        ? `url(#${idPrefix}-sil-recess-dim)`
                        : `url(#${idPrefix}-sil-recess)`
                  }
                  fillOpacity={isPorticoBay ? 0.88 : 1}
                />
                {!isPorticoBay && (
                  <>
                    <line
                      x1={mullionXTop}
                      y1={tl[1]}
                      x2={mullionXBot}
                      y2={br[1]}
                      stroke="#141922"
                      strokeOpacity="0.72"
                      strokeWidth="1.05"
                    />
                    <line
                      x1={tl[0]}
                      y1={mullionYLeft}
                      x2={tr[0]}
                      y2={mullionYRight}
                      stroke="#141922"
                      strokeOpacity="0.65"
                      strokeWidth="0.95"
                    />
                  </>
                )}
                <path
                  d={quadPath(tl, tr, br, bl)}
                  fill="none"
                  stroke="#D6AD60"
                  strokeOpacity={isPorticoBay ? 0.16 : 0.34}
                  strokeWidth="0.75"
                />
              </g>
            );
          })
        )}

        {/* Hanging Burgundy & Gold Crest Banner on Center Facade */}
        <g>
          <path
            d={quadPath(
              mainFrontQuad(0.455, 0.25),
              mainFrontQuad(0.545, 0.25),
              mainFrontQuad(0.545, 0.52),
              mainFrontQuad(0.455, 0.52)
            )}
            fill={`url(#${idPrefix}-banner-burgundy)`}
            stroke="#D6AD60"
            strokeWidth="1.05"
          />
          <path
            d={`M${mainFrontQuad(0.455, 0.52)[0]} ${mainFrontQuad(0.455, 0.52)[1]} L${mainFrontQuad(0.5, 0.575)[0]} ${mainFrontQuad(0.5, 0.575)[1]} L${mainFrontQuad(0.545, 0.52)[0]} ${mainFrontQuad(0.545, 0.52)[1]} Z`}
            fill="#4A0915"
            stroke="#D6AD60"
            strokeWidth="1.05"
          />
          <circle
            cx={mainFrontQuad(0.5, 0.4)[0]}
            cy={mainFrontQuad(0.5, 0.4)[1]}
            r="6.2"
            fill="#1D120D"
            stroke="#D6AD60"
            strokeWidth="0.9"
          />
          <text
            x={mainFrontQuad(0.5, 0.4)[0]}
            y={mainFrontQuad(0.5, 0.4)[1]}
            textAnchor="middle"
            dominantBaseline="central"
            fill="#F2CC65"
            fontSize="5.6"
            fontWeight="700"
            fontFamily="serif"
          >
            TW
          </text>
        </g>

        {/* Curved Barrel-Vault Entrance Awning Silhouette */}
        <path
          d="M220 403C218 379 224 368 234 366L512 385C522 388 524 405 520 427L220 403Z"
          fill={`url(#${idPrefix}-sil-canopy)`}
        />
        <path
          d="M234 366L512 385"
          stroke="#94B9E0"
          strokeOpacity="0.38"
          strokeWidth="1.1"
        />
        <path
          d="M224 403L516 427V449L224 423Z"
          fill="#030812"
          fillOpacity="0.88"
        />

        {/* Subtle Ground-Floor Entrance Columns, Warm Lanterns & Interactive Double Doors Under Awning */}
        {interactivePortal && (
          <g>
            {/* Dark stone threshold steps descending to foreground plaza */}
            <path
              d="M308 426L432 436L442 454L298 444Z"
              fill="#0E1B2E"
              stroke="#C5A46D"
              strokeOpacity="0.32"
              strokeWidth="0.7"
            />
            <path
              d="M294 440L444 451L452 460H288L294 440Z"
              fill="#081220"
              stroke="#9C7B47"
              strokeOpacity="0.22"
              strokeWidth="0.65"
            />

            {/* Classic Portico Columns flanking the entrance */}
            {[0.25, 0.32, 0.68, 0.75].map((uCol, idx) => (
              <path
                key={`portico-col-${idx}`}
                d={quadPath(
                  portalQuad(uCol - 0.012, 0.0),
                  portalQuad(uCol + 0.012, 0.0),
                  portalQuad(uCol + 0.012, 1.0),
                  portalQuad(uCol - 0.012, 1.0)
                )}
                fill="#1D2C42"
                stroke="#8EAAD0"
                strokeOpacity="0.28"
                strokeWidth="0.55"
              />
            ))}

            {/* Warm glowing porch lanterns flanking the doors */}
            {[0.335, 0.665].map((uLantern, idx) => {
              const [lx, ly] = portalQuad(uLantern, 0.42);
              return (
                <g key={`porch-lantern-${idx}`}>
                  <circle cx={lx} cy={ly} r="8" fill="#F2CC65" fillOpacity="0.22" />
                  <circle cx={lx} cy={ly} r="2.6" fill="#FFE8A3" />
                </g>
              );
            })}

            {/* Entrance Jambs & Top Bronze Lintels */}
            <path
              d={quadPath(
                portalQuad(0.35, 0.02),
                portalQuad(0.65, 0.02),
                portalQuad(0.65, 0.98),
                portalQuad(0.35, 0.98)
              )}
              fill="#1E130B"
              stroke="#D6AD60"
              strokeOpacity="0.48"
              strokeWidth="0.95"
            />

            {/* Warm Interior Golden Lobby Spill Revealed as Doors Part */}
            <g
              style={{
                opacity: "var(--tw-door-glow, 0)",
              }}
            >
              <defs>
                <radialGradient id={`${idPrefix}-portal-warmth`} cx="50%" cy="62%" r="60%">
                  <stop offset="0%" stopColor="#FFE9AE" stopOpacity="0.96" />
                  <stop offset="38%" stopColor="#E6B95A" stopOpacity="0.78" />
                  <stop offset="76%" stopColor="#7A5220" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#091526" stopOpacity="0" />
                </radialGradient>
              </defs>
              <path
                d={quadPath(
                  portalQuad(0.365, 0.06),
                  portalQuad(0.635, 0.06),
                  portalQuad(0.635, 0.96),
                  portalQuad(0.365, 0.96)
                )}
                fill={`url(#${idPrefix}-portal-warmth)`}
              />
              {/* Warm golden light pool across entrance stone steps */}
              <path
                d="M324 429L416 436.5L448 458L292 446Z"
                fill={`url(#${idPrefix}-portal-warmth)`}
                fillOpacity="0.52"
              />
            </g>

            {/* Left Sliding / Parting Entrance Leaf */}
            <path
              d={quadPath(
                portalQuad(0.365, 0.06),
                portalQuad(0.50, 0.06),
                portalQuad(0.50, 0.96),
                portalQuad(0.365, 0.96)
              )}
              fill="#5C3B1A"
              fillOpacity="0.88"
              stroke="#E6C37A"
              strokeOpacity="0.72"
              strokeWidth="0.75"
              style={{
                transform: "translate3d(calc(var(--tw-door-open, 0) * -28px), 0, 0)",
              }}
            />

            {/* Right Sliding / Parting Entrance Leaf */}
            <path
              d={quadPath(
                portalQuad(0.50, 0.06),
                portalQuad(0.635, 0.06),
                portalQuad(0.635, 0.96),
                portalQuad(0.50, 0.96)
              )}
              fill="#5C3B1A"
              fillOpacity="0.88"
              stroke="#E6C37A"
              strokeOpacity="0.72"
              strokeWidth="0.75"
              style={{
                transform: "translate3d(calc(var(--tw-door-open, 0) * 28px), 0, 0)",
              }}
            />
          </g>
        )}

        {/* Stepped-Down Right Annex Wing Silhouette */}
        <path
          d={quadPath(
            rightWingQuad(0, 0),
            rightWingQuad(1, 0),
            rightWingQuad(1, 1),
            rightWingQuad(0, 1)
          )}
          fill={`url(#${idPrefix}-sil-wing)`}
        />
        <path
          d={quadPath(
            rightWingQuad(0.20, 0.16),
            rightWingQuad(0.38, 0.16),
            rightWingQuad(0.38, 0.34),
            rightWingQuad(0.20, 0.34)
          )}
          fill="#030914"
          fillOpacity="0.72"
        />
        {[0.56, 0.78].map((uStart, idx) => (
          <path
            key={`sil-wing-bay-${idx}`}
            d={quadPath(
              rightWingQuad(uStart, 0.14),
              rightWingQuad(uStart + 0.16, 0.14),
              rightWingQuad(uStart + 0.16, 0.56),
              rightWingQuad(uStart, 0.56)
            )}
            fill="#030914"
            fillOpacity="0.65"
          />
        ))}

        {/* Restrained Rooftop Terrace Guardrail Silhouette on Right Wing */}
        {[0, 0.38, 0.76].map((barOffset) => {
          const yL = 164 + barOffset * 18;
          const yR = 188 + barOffset * 18;
          return (
            <line
              key={`sil-rail-${barOffset}`}
              x1="510"
              y1={yL}
              x2="636"
              y2={yR}
              stroke="#7298C0"
              strokeOpacity={barOffset === 0 ? "0.44" : "0.24"}
              strokeWidth={barOffset === 0 ? "1" : "0.75"}
            />
          );
        })}
        {[0.02, 0.28, 0.54, 0.80, 0.96].map((u) => {
          const px = lerp(510, 636, u);
          const pyTop = lerp(164, 188, u);
          const pyBot = lerp(182, 206, u);
          return (
            <line
              key={`sil-post-${u}`}
              x1={px}
              y1={pyTop}
              x2={px}
              y2={pyBot}
              stroke="#6489B2"
              strokeOpacity="0.3"
              strokeWidth="0.85"
            />
          );
        })}

        {/* Elegant architectural edge lighting along roof crest & corner spine */}
        <path
          d="M228 84L510 38"
          stroke={`url(#${idPrefix}-edge-rim)`}
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          d="M510 38L510 449"
          stroke={`url(#${idPrefix}-spine-rim)`}
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <line
          x1="510"
          y1="182"
          x2="638"
          y2="206"
          stroke="#7398C0"
          strokeOpacity="0.34"
          strokeWidth="0.95"
        />

        {/* Integrated "LJCCA" Institutional Signboard on Upper Parapet */}
        <g>
          <path
            d={quadPath(
              mainFrontQuad(0.22, 0.015),
              mainFrontQuad(0.78, 0.015),
              mainFrontQuad(0.78, 0.095),
              mainFrontQuad(0.22, 0.095)
            )}
            fill="#06101F"
            fillOpacity="0.92"
            stroke="#D6AD60"
            strokeOpacity="0.78"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
          <g
            transform={`translate(${signCenter[0].toFixed(1)}, ${signCenter[1].toFixed(1)}) rotate(${signAngleDeg.toFixed(2)})`}
          >
            <text
              x="0"
              y="0"
              textAnchor="middle"
              dominantBaseline="central"
              fill="#F4EBD5"
              fillOpacity="0.96"
              fontFamily="Cinzel, Georgia, serif"
              fontWeight="700"
              fontSize="16"
              letterSpacing="6"
            >
              LJCCA
            </text>
          </g>
        </g>
      </svg>
    </div>
  );
}

/**
 * Pure cohesive flying Ford Anglia silhouette:
 * 100% opaque pitch-black windows (#02060D), zero interior/characters/transparency,
 * deep midnight & steel-blue body gradients with restrained moonlit edge catchlights.
 */
export function FordAngliaSilhouetteSvg({
  idPrefix = "tw",
  pitchDeg = -22,
}: {
  idPrefix?: string;
  pitchDeg?: number;
}) {
  return (
    <svg
      viewBox="0 0 260 170"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="relative h-auto w-full"
    >
      <defs>
        <linearGradient id={`${idPrefix}-car-flank`} x1="34" y1="54" x2="140" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1D3D64" />
          <stop offset="52%" stopColor="#102540" />
          <stop offset="100%" stopColor="#050F1E" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-car-hood`} x1="134" y1="62" x2="218" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22456F" />
          <stop offset="50%" stopColor="#132A48" />
          <stop offset="100%" stopColor="#061121" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-car-roof`} x1="70" y1="30" x2="154" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#244874" />
          <stop offset="100%" stopColor="#112744" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-car-rim`} x1="70" y1="31" x2="217" y2="84" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#92B8E2" stopOpacity="0.46" />
          <stop offset="55%" stopColor="#B8D4F4" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#88AED8" stopOpacity="0.36" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-beam-near`} x1="212" y1="86" x2="254" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE5A0" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#FFE5A0" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-beam-far`} x1="156" y1="98" x2="198" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE5A0" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#FFE5A0" stopOpacity="0" />
        </linearGradient>
      </defs>

      <g transform={`rotate(${pitchDeg} 130 88)`}>
        {/* Restrained moonlit headlamp beams ahead of upward flight vector */}
        <path d="M210 85L254 78L250 100L207 91Z" fill={`url(#${idPrefix}-beam-near)`} />
        <path d="M155 96L198 91L194 111L152 101Z" fill={`url(#${idPrefix}-beam-far)`} />

        {/* Subtle rear tailpipe silhouette */}
        <path
          d="M27 83L34 84"
          stroke="#436790"
          strokeOpacity="0.6"
          strokeWidth="2.1"
          strokeLinecap="round"
        />

        {/* Farther tucked underside tires */}
        <ellipse cx="66" cy="96" rx="7" ry="9" fill="#02060D" />
        <ellipse cx="166" cy="112" rx="8" ry="10.5" fill="#02060D" />

        {/* Solid pitch-black opaque cabin base — zero transparency to sky/background */}
        <path
          d="M66 60L72 39C79 32 106 31 138 33L153 39L179 67L136 73L66 60Z"
          fill="#02060D"
        />

        {/* Strictly 100% BLACK & OPAQUE windows (reverse-rake rear glass + side door + windshield) */}
        <path d="M72 40L95 40.5L92 64.5L68.5 58.5Z" fill="#02060D" />
        <path d="M99 40.5L125 41.5L131 69.5L95.5 65Z" fill="#02060D" />
        <path d="M129 41.5L149 40.5L176 66L136 70Z" fill="#02060D" />

        {/* Vintage Ford Anglia Curved Roof Silhouette */}
        <path
          d="M69 39.5C77 32 104 30.5 136 32C149 32.8 154 35.8 154 40L128 42L69 39.5Z"
          fill={`url(#${idPrefix}-car-roof)`}
        />

        {/* Crisp Midnight A/B/C Window Pillars separating pure black glass panes */}
        <path
          d="M72 39.5L68 58.5M97 40.5L93 65M126.5 41.5L134 70M151 39.5L179 66.5"
          stroke="#0D223C"
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        {/* Sculpted Left Flank, Tailfin & Flared Wheel Arches */}
        <path
          d="M34 62.5C37 59 49 58 68 58.5L137 70L137 104L117.5 101C116 86 96 84 93 98.5L63.5 92.5C62.5 79 44 77 42 89.5L32.5 86.5C30 78 30.5 68 34 62.5Z"
          fill={`url(#${idPrefix}-car-flank)`}
        />

        {/* Sculpted Ford Anglia Bonnet, Dual Fender Cowls & Nose */}
        <path
          d="M137 70C156 67.5 170 66.5 179 66.5C198 67.5 215 73.5 219 85.5C220 92 219 98 217 103C200 109.5 166 115.5 144 114.5L137 104V70Z"
          fill={`url(#${idPrefix}-car-hood)`}
        />

        {/* Restrained Horizontal Vintage Grille Silhouette */}
        <path
          d="M166 95.5C180 92.8 193 90 202 88.5L201.5 99.5C191 102.5 178 105 166 106.5Z"
          fill="#030812"
        />

        {/* Signature Twin Circular Headlamps */}
        <circle cx="154" cy="98.5" r="6.4" fill="#06101E" />
        <ellipse
          cx="154.2"
          cy="98.5"
          rx="4.6"
          ry="5.2"
          transform="rotate(-8 154.2 98.5)"
          fill="#FFE8A6"
          fillOpacity="0.92"
        />
        <circle cx="210" cy="87" r="5.6" fill="#06101E" />
        <ellipse
          cx="210.2"
          cy="87"
          rx="3.9"
          ry="4.6"
          transform="rotate(-8 210.2 87)"
          fill="#FFF0BD"
          fillOpacity="0.95"
        />

        {/* Subtle Curved Front Bumper */}
        <path
          d="M142 112.5C166 114 198 107.5 220 98"
          stroke="#112744"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <path
          d="M143 111.5C167 113 198 106.5 219.5 97.2"
          stroke="#85ABD4"
          strokeOpacity="0.34"
          strokeWidth="0.95"
          strokeLinecap="round"
        />

        {/* Sculpted Vintage Tires & Subtle Wheel Rims */}
        <ellipse cx="52.5" cy="90" rx="8.8" ry="10.8" transform="rotate(-6 52.5 90)" fill="#02060D" />
        <ellipse
          cx="52.8"
          cy="90"
          rx="4.4"
          ry="5.6"
          transform="rotate(-6 52.8 90)"
          stroke="#5F86B0"
          strokeOpacity="0.28"
          strokeWidth="0.9"
        />
        <ellipse cx="105" cy="99" rx="10" ry="12.5" transform="rotate(-6 105 99)" fill="#02060D" />
        <ellipse
          cx="105.4"
          cy="99"
          rx="5"
          ry="6.6"
          transform="rotate(-6 105.4 99)"
          stroke="#5F86B0"
          strokeOpacity="0.3"
          strokeWidth="0.95"
        />

        {/* Elegant Steel-Blue Silhouette Catchlights along Roof Crest, Window Frame, Bonnet & Shoulder */}
        <path
          d="M69 39.5C77 32 104 30.5 136 32C148 32.8 153 35 154 39.5"
          stroke={`url(#${idPrefix}-car-rim)`}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M137 70C156 67 180 65.5 198 69C208 71 215 75.5 218.5 83"
          stroke="#95BBE3"
          strokeOpacity="0.38"
          strokeWidth="1"
          strokeLinecap="round"
        />
        <path
          d="M34 62.5L68 58.5L137 70"
          stroke="#82A9D2"
          strokeOpacity="0.32"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export function HeroWizardingCampusScene() {
  return (
    <div
      data-hero-scene="true"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-visible select-none will-change-transform"
      style={
        {
          "--tw-door-open": "0",
          "--tw-door-glow": "0",
        } as React.CSSProperties
      }
    >
      {/* Seamless dark courtyard plaza apron extending below bottom edge during deep ground-floor camera zoom */}
      <div className="pointer-events-none absolute -bottom-[260px] inset-x-[-25%] h-[265px] bg-gradient-to-b from-[#040A15] to-[#02060E]" />

      <WizardingSkyBackdrop />
      <HogwartsCastleLayer idPrefix="tw-hero" />

      {/* Flying Ford Anglia Silhouette hovering near LJCCA with faint golden magical trail */}
      <div className="animate-anglia-float absolute bottom-[148px] left-[5%] w-[116px] min-[400px]:bottom-[162px] min-[400px]:w-[128px] sm:bottom-[195px] sm:left-[9%] sm:w-[148px] lg:bottom-auto lg:left-[8%] lg:top-[22%] lg:w-[168px] xl:left-[9.5%] xl:top-[21.5%] xl:w-[186px]">
        <div className="relative">
          {/* Curved golden sparkle trail behind the flying car */}
          <svg
            viewBox="0 0 220 120"
            fill="none"
            className="pointer-events-none absolute -left-[62%] top-[36%] h-auto w-[90%] opacity-85"
          >
            <defs>
              <linearGradient id="tw-car-trail" x1="180" y1="30" x2="10" y2="105" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFE49E" stopOpacity="0.68" />
                <stop offset="45%" stopColor="#D6AD60" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#D6AD60" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M196 28C152 62 96 86 16 102"
              stroke="url(#tw-car-trail)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M188 35C142 66 86 92 24 108"
              stroke="url(#tw-car-trail)"
              strokeWidth="1.1"
              strokeDasharray="2 5"
              strokeLinecap="round"
            />
          </svg>
          <div className="pointer-events-none absolute inset-[4%] rounded-full bg-[radial-gradient(ellipse_at_54%_50%,rgba(62,108,162,0.24)_0%,rgba(22,48,82,0.1)_55%,transparent_78%)]" />
          <span className="animate-exhaust-1 absolute left-[11%] top-[71%] h-1.5 w-2.5 rounded-full bg-[radial-gradient(circle,rgba(242,204,101,0.45)_0%,transparent_75%)]" />
          <span className="animate-exhaust-2 absolute left-[8%] top-[74%] h-2 w-3 rounded-full bg-[radial-gradient(circle,rgba(242,204,101,0.34)_0%,transparent_75%)]" />
          <span className="animate-exhaust-3 absolute left-[13%] top-[73%] h-1.5 w-2 rounded-full bg-[radial-gradient(circle,rgba(255,232,163,0.28)_0%,transparent_75%)]" />
          <FordAngliaSilhouetteSvg idPrefix="tw-hero" />
        </div>
      </div>

      <LjccaSilhouetteLayer idPrefix="tw-hero" interactivePortal />

      {/* Foreground Stone Plaza Balustrade, Vintage Lanterns & Left Pillar Depth */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 sm:h-24">
        <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#040914] via-[#071120]/85 to-transparent" />
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="xMidYMax slice"
          className="absolute inset-x-0 bottom-0 h-full w-full"
        >
          {/* Low stone parapet wall across bottom foreground */}
          <path
            d="M0 96H1440V120H0V96Z"
            fill="#0B1626"
            fillOpacity="0.92"
          />
          <line
            x1="0"
            y1="96"
            x2="1440"
            y2="96"
            stroke="#C5A46D"
            strokeOpacity="0.28"
            strokeWidth="1.2"
          />
          {/* Warm vintage courtyard lanterns along the promenade */}
          {[305, 585, 845].map((lx, idx) => (
            <g key={`plaza-lantern-${idx}`}>
              <rect x={lx - 2} y="66" width="4" height="30" fill="#0D192B" />
              <circle cx={lx} cy="62" r="14" fill="#F2CC65" fillOpacity="0.16" />
              <circle cx={lx} cy="62" r="3.4" fill="#FFE6A3" />
            </g>
          ))}
        </svg>
      </div>

      {/* Left Foreground Stone Pillar & Hanging Burgundy Banner (Desktop/Tablet) */}
      <div className="pointer-events-none absolute bottom-0 left-0 hidden h-[68%] w-24 sm:block lg:w-32">
        <svg viewBox="0 0 140 520" preserveAspectRatio="xMinYMax slice" className="h-full w-full">
          <rect x="0" y="120" width="38" height="400" fill="#0B1626" />
          <line x1="38" y1="120" x2="38" y2="520" stroke="#7A96BA" strokeOpacity="0.24" strokeWidth="1.2" />
          {/* Left foreground hanging burgundy & gold banner */}
          <path d="M0 30H44V210L22 232L0 210V30Z" fill="#5A0B1A" stroke="#D6AD60" strokeWidth="1.5" />
          <circle cx="22" cy="118" r="13" fill="#1D120D" stroke="#D6AD60" strokeWidth="1" />
          <text x="22" y="118" textAnchor="middle" dominantBaseline="central" fill="#F2CC65" fontSize="11" fontWeight="700" fontFamily="serif">
            TW
          </text>
          {/* Dark foreground corner foliage */}
          <path
            d="M0 520V410C22 426 42 448 64 470C86 492 108 504 134 520H0Z"
            fill="#050D18"
          />
        </svg>
      </div>
    </div>
  );
}
