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

/** Shared blue moonlit sky atmosphere, moon orb, and distant horizon ridges. */
export function WizardingSkyBackdrop() {
  return (
    <>
      {/* Subtle atmospheric moonlight source (baked radial halo avoids expensive CSS box-shadow blur) */}
      <div className="absolute right-[6%] top-[10%] h-24 w-24 rounded-full bg-[radial-gradient(circle_at_35%_35%,#EEF4FC_0%,#C6D6EA_46%,#4A668A_92%,transparent_100%)] opacity-50 sm:right-[8%] sm:top-[8%] sm:h-36 sm:w-36 lg:right-[10%] lg:top-[9%]" />

      {/* Atmospheric blue sky depth haze */}
      <div className="absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-[#071222] via-[#0C1F38]/75 to-transparent" />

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
          <linearGradient id={`${idPrefix}-sil-recess`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#040C18" stopOpacity="0.64" />
            <stop offset="100%" stopColor="#030811" stopOpacity="0.82" />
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

        {/* 5 Columns x 4 Floors Minimal Negative-Space Architectural Cutouts */}
        {gridRows.map((row, rIdx) =>
          gridCols.map((col, cIdx) => {
            const tl = mainFrontQuad(col.u0, row.v0);
            const tr = mainFrontQuad(col.u1, row.v0);
            const br = mainFrontQuad(col.u1, row.v1);
            const bl = mainFrontQuad(col.u0, row.v1);

            const revTop = lerp(tl[0], tr[0], 0.86);
            const revBot = lerp(bl[0], br[0], 0.86);

            return (
              <g key={`sil-bay-${rIdx}-${cIdx}`}>
                <path
                  d={quadPath(tl, tr, br, bl)}
                  fill={`url(#${idPrefix}-sil-recess)`}
                />
                <line
                  x1={tr[0]}
                  y1={tr[1]}
                  x2={br[0]}
                  y2={br[1]}
                  stroke="#789EC8"
                  strokeOpacity="0.24"
                  strokeWidth="0.8"
                />
                {rIdx <= 2 && (
                  <line
                    x1={revTop}
                    y1={tl[1] + 2}
                    x2={revBot}
                    y2={br[1] - 2}
                    stroke="#4D7199"
                    strokeOpacity="0.16"
                    strokeWidth="0.7"
                  />
                )}
              </g>
            );
          })
        )}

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

        {/* Subtle Ground-Floor Entrance Columns & Interactive Double Doors Under Awning */}
        {interactivePortal && (
          <g>
            {/* Dark stone threshold steps descending to foreground plaza */}
            <path
              d="M312 430L428 439.5L434 452L306 442Z"
              fill="#071222"
              stroke="#5A7EA6"
              strokeOpacity="0.22"
              strokeWidth="0.65"
            />
            <path
              d="M302 442L438 452.5L442 460H298L302 442Z"
              fill="#040B16"
              stroke="#4B6F96"
              strokeOpacity="0.16"
              strokeWidth="0.6"
            />

            {/* Entrance Jambs & Top Bronze Lintels */}
            <path
              d={quadPath(
                portalQuad(0.35, 0.02),
                portalQuad(0.65, 0.02),
                portalQuad(0.65, 0.98),
                portalQuad(0.35, 0.98)
              )}
              fill="#02060E"
              stroke="#6B8FB8"
              strokeOpacity="0.26"
              strokeWidth="0.85"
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
              fill="#081527"
              stroke="#9C7B47"
              strokeOpacity="0.45"
              strokeWidth="0.7"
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
              fill="#081527"
              stroke="#9C7B47"
              strokeOpacity="0.45"
              strokeWidth="0.7"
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

        {/* Subtle Integrated "LJCCA" Institutional Signboard on Upper Parapet */}
        <g>
          <path
            d={quadPath(
              mainFrontQuad(0.23, 0.018),
              mainFrontQuad(0.77, 0.018),
              mainFrontQuad(0.77, 0.095),
              mainFrontQuad(0.23, 0.095)
            )}
            fill="#071324"
            fillOpacity="0.78"
            stroke="#C5A46D"
            strokeOpacity="0.54"
            strokeWidth="0.95"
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
              fill="#E8E1D3"
              fillOpacity="0.92"
              fontFamily="Inter, system-ui, sans-serif"
              fontWeight="700"
              fontSize="15.5"
              letterSpacing="5.5"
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
          <stop offset="0%" stopColor="#D6E8FA" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#D6E8FA" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-beam-far`} x1="156" y1="98" x2="198" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D6E8FA" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#D6E8FA" stopOpacity="0" />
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
          fill="#D9E9FA"
          fillOpacity="0.7"
        />
        <circle cx="210" cy="87" r="5.6" fill="#06101E" />
        <ellipse
          cx="210.2"
          cy="87"
          rx="3.9"
          ry="4.6"
          transform="rotate(-8 210.2 87)"
          fill="#DCEBFA"
          fillOpacity="0.74"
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

      {/* Flying Ford Anglia Silhouette hovering near LJCCA */}
      <div className="animate-anglia-float absolute bottom-[136px] left-[5%] w-[116px] min-[400px]:bottom-[152px] min-[400px]:w-[128px] sm:bottom-[180px] sm:left-[10%] sm:w-[146px] lg:bottom-auto lg:left-[8.5%] lg:top-[31%] lg:w-[166px] xl:left-[10.5%] xl:top-[30.5%] xl:w-[184px]">
        <div className="relative">
          <div className="pointer-events-none absolute inset-[4%] rounded-full bg-[radial-gradient(ellipse_at_54%_50%,rgba(48,88,136,0.22)_0%,rgba(22,48,82,0.09)_55%,transparent_78%)]" />
          <span className="animate-exhaust-1 absolute left-[11%] top-[71%] h-1.5 w-2.5 rounded-full bg-[radial-gradient(circle,rgba(155,188,224,0.32)_0%,transparent_75%)]" />
          <span className="animate-exhaust-2 absolute left-[8%] top-[74%] h-2 w-3 rounded-full bg-[radial-gradient(circle,rgba(155,188,224,0.25)_0%,transparent_75%)]" />
          <span className="animate-exhaust-3 absolute left-[13%] top-[73%] h-1.5 w-2 rounded-full bg-[radial-gradient(circle,rgba(196,218,242,0.22)_0%,transparent_75%)]" />
          <FordAngliaSilhouetteSvg idPrefix="tw-hero" />
        </div>
      </div>

      <LjccaSilhouetteLayer idPrefix="tw-hero" interactivePortal />
    </div>
  );
}
