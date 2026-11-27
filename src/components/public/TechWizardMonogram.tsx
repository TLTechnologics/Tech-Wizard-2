export function TechWizardMonogram({
  className = "h-11 w-12",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 72 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient
          id="tw-monogram-gold"
          x1="12"
          y1="8"
          x2="60"
          y2="48"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#F5E4B2" />
          <stop offset="42%" stopColor="#D6AD60" />
          <stop offset="78%" stopColor="#C5A46D" />
          <stop offset="100%" stopColor="#947039" />
        </linearGradient>
        <linearGradient
          id="tw-monogram-trim"
          x1="6"
          y1="6"
          x2="66"
          y2="50"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#E6C78A" stopOpacity="0.8" />
          <stop offset="50%" stopColor="#C5A46D" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#E6C78A" stopOpacity="0.75" />
        </linearGradient>
        <linearGradient
          id="tw-monogram-bg"
          x1="36"
          y1="4"
          x2="36"
          y2="52"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#0E223D" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#081425" stopOpacity="0.95" />
        </linearGradient>
      </defs>

      {/* Architectural wizarding medallion frame */}
      <path
        d="M36 3.5L63.5 11.5C65.5 12.1 66.8 14 66.5 16.1L63.5 36.2C62.8 41.2 59.6 45.6 55 47.9L37.5 52.8C36.5 53.1 35.5 53.1 34.5 52.8L17 47.9C12.4 45.6 9.2 41.2 8.5 36.2L5.5 16.1C5.2 14 6.5 12.1 8.5 11.5L36 3.5Z"
        fill="url(#tw-monogram-bg)"
        stroke="url(#tw-monogram-trim)"
        strokeWidth="1.15"
      />

      {/* Delicate inner hairline border */}
      <path
        d="M36 6.8L60.2 13.8C61.6 14.2 62.5 15.6 62.3 17L59.6 35.2C59 39.2 56.4 42.8 52.7 44.6L36 49.4L19.3 44.6C15.6 42.8 13 39.2 12.4 35.2L9.7 17C9.5 15.6 10.4 14.2 11.8 13.8L36 6.8Z"
        stroke="#C5A46D"
        strokeOpacity="0.28"
        strokeWidth="0.7"
      />

      {/* Tiny 4-point celestial star crowning the monogram */}
      <path
        d="M36 8.6L36.85 11.15L39.4 12L36.85 12.85L36 15.4L35.15 12.85L32.6 12L35.15 11.15L36 8.6Z"
        fill="#F2CC65"
        fillOpacity="0.92"
      />

      {/* Subtle top-corner ornamental flourishes */}
      <path
        d="M15.5 15.8C17.8 14.5 20.5 14.2 22.8 14.8M56.5 15.8C54.2 14.5 51.5 14.2 49.2 14.8"
        stroke="#C5A46D"
        strokeOpacity="0.5"
        strokeWidth="0.85"
        strokeLinecap="round"
      />

      {/* LETTER T: sweeping serif crossbar + central chiseled stem */}
      <path
        d="M21.5 17.8C26.2 16.9 31.2 16.6 36 16.6C40.8 16.6 45.8 16.9 50.5 17.8L49.2 22.2C48.8 20.4 47.4 19.6 44.8 19.3L37.8 18.8V41.6L41.4 43.2H30.6L34.2 41.6V18.8L27.2 19.3C24.6 19.6 23.2 20.4 22.8 22.2L21.5 17.8Z"
        fill="url(#tw-monogram-gold)"
      />

      {/* Dark halo cutout where the W interlocks over the T stem */}
      <path
        d="M26 42.4L36 25.5L46 42.4"
        stroke="#09182C"
        strokeWidth="4.6"
        strokeLinejoin="round"
      />

      {/* LETTER W: interlocking wizarding serif geometry */}
      <path
        d="M15.5 24.2H22.2L20.5 25.6L26.5 38.6L34.8 24.4H37.2L45.5 38.6L51.5 25.6L49.8 24.2H56.5L54.3 25.8L46.4 43.2H44.1L36 29.2L27.9 43.2H25.6L17.7 25.8L15.5 24.2Z"
        fill="url(#tw-monogram-gold)"
      />

      {/* Delicate bottom filigree flourish beneath the monogram */}
      <path
        d="M29 45.8C32 46.8 34.4 47.2 36 47.2C37.6 47.2 40 46.8 43 45.8"
        stroke="#C5A46D"
        strokeOpacity="0.55"
        strokeWidth="0.85"
        strokeLinecap="round"
      />
    </svg>
  );
}
