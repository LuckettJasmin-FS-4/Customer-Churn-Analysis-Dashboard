export default function MeepMouth({ level = 0 }) {
  const intensity = Math.max(0, Math.min(1, level));
  const mouthHeight = 4 + intensity * 24;

  return (
    <svg
      className="meep-mouth-overlay"
      viewBox="0 0 1536 1024"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="meep-mouth-background">
          <stop offset="75%" stopColor="#151d30" />
          <stop
            offset="100%"
            stopColor="#151d30"
            stopOpacity="0"
          />
        </radialGradient>

        <filter id="meep-mouth-glow">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>

      <ellipse
        cx="808"
        cy="525"
        rx="82"
        ry="55"
        fill="url(#meep-mouth-background)"
      />

      {intensity < 0.06 ? (
        <path
          d="M 766 515 Q 808 553 850 515"
          fill="none"
          stroke="#75fff4"
          strokeWidth="10"
          strokeLinecap="round"
        />
      ) : (
        <>
          <ellipse
            cx="808"
            cy="525"
            rx={32 + intensity * 10}
            ry={mouthHeight}
            fill="#75fff4"
            filter="url(#meep-mouth-glow)"
          />

          <ellipse
            cx="808"
            cy="525"
            rx={32 + intensity * 10}
            ry={mouthHeight}
            fill="#75fff4"
          />
        </>
      )}
    </svg>
  );
}