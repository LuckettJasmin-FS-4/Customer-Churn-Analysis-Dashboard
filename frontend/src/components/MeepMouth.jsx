export default function MeepMouth({ level = 0 }) {
  const intensity = Math.max(0, Math.min(1, level));

  const centerX = 808;
  const centerY = 520;

  const width = 28 + intensity * 19;
  const upperCurve = 3 + intensity * 12;
  const lowerCurve = 8 + intensity * 45;

  const mouthPath = `
    M ${centerX - width} ${centerY}
    Q ${centerX} ${centerY - upperCurve}
      ${centerX + width} ${centerY}
    Q ${centerX} ${centerY + lowerCurve}
      ${centerX - width} ${centerY}
    Z
  `;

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
          <path
            d={mouthPath}
            fill="#75fff4"
            filter="url(#meep-mouth-glow)"
          />

          <path
            d={mouthPath}
            fill="#75fff4"
          />
        </>
      )}
    </svg>
  );
}