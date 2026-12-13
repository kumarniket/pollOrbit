type BrandLogoProps = {
  animated?: boolean;
  className?: string;
};

export function BrandLogo({ animated = false, className }: BrandLogoProps) {
  const idPrefix = animated ? 'animated-logo' : 'static-logo';

  return (
    <svg
      className={className}
      width="260"
      height="104"
      viewBox="0 8 260 104"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {animated && (
        <style>
          {`
            @keyframes brand-pulse-orbit {
              0% { transform: rotate(0deg) scale(1); opacity: 0.4; }
              50% { transform: rotate(180deg) scale(1.05); opacity: 0.7; }
              100% { transform: rotate(360deg) scale(1); opacity: 0.4; }
            }
            @keyframes brand-bar-grow-1 {
              0%, 100% { height: 16px; y: 44px; }
              50% { height: 24px; y: 36px; }
            }
            @keyframes brand-bar-grow-2 {
              0%, 100% { height: 22px; y: 38px; }
              50% { height: 12px; y: 48px; }
            }
            @keyframes brand-bar-grow-3 {
              0%, 100% { height: 12px; y: 48px; }
              50% { height: 20px; y: 40px; }
            }
            .brand-logo-orbit {
              transform-box: view-box;
              transform-origin: 23.0769% 50%;
              animation: brand-pulse-orbit 12s linear infinite;
            }
            .brand-logo-bar-1 { animation: brand-bar-grow-1 3s ease-in-out infinite; }
            .brand-logo-bar-2 { animation: brand-bar-grow-2 3.5s ease-in-out infinite; }
            .brand-logo-bar-3 { animation: brand-bar-grow-3 2.5s ease-in-out infinite; }
            @media (prefers-reduced-motion: reduce) {
              .brand-logo-orbit, .brand-logo-bar-1, .brand-logo-bar-2, .brand-logo-bar-3 {
                animation: none;
              }
            }
          `}
        </style>
      )}
      <defs>
        <linearGradient id={`${idPrefix}-voice-grad`} x1="0" y1="0" x2="60" y2="60" gradientUnits="userSpaceOnUse">
          <stop stopColor="#38bdf8" />
          <stop offset="1" stopColor="#6366f1" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-bar-grad-1`} x1="0" y1="0" x2="0" y2="40">
          <stop stopColor="#34d399" />
          <stop offset="1" stopColor="#059669" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-bar-grad-2`} x1="0" y1="0" x2="0" y2="55">
          <stop stopColor="#38bdf8" />
          <stop offset="1" stopColor="#0284c7" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-bar-grad-3`} x1="0" y1="0" x2="0" y2="30">
          <stop stopColor="#f43f5e" />
          <stop offset="1" stopColor="#e11d48" />
        </linearGradient>
      </defs>
      {animated && (
        <g className="brand-logo-orbit">
          <ellipse
            cx="60"
            cy="60"
            rx="45"
            ry="20"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="4 4"
            className="text-slate-400 dark:text-slate-700"
            transform="rotate(-15 60 60)"
          />
        </g>
      )}
      {!animated && (
        <ellipse
          cx="60"
          cy="60"
          rx="45"
          ry="20"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="4 4"
          className="text-slate-400 dark:text-slate-700"
          transform="rotate(-15 60 60)"
        />
      )}
      <path
        d="M40 38C40 31.3726 45.3726 26 52 26H78C84.6274 26 90 31.3726 90 38V56C90 62.6274 84.6274 68 78 68H66L53 78V68H52C45.3726 68 40 62.6274 40 56V38Z"
        fill={`url(#${idPrefix}-voice-grad)`}
        opacity="0.95"
      />
      <rect
        className={animated ? 'brand-logo-bar-1' : undefined}
        x="49"
        y="44"
        width="6"
        height="16"
        rx="2"
        fill={`url(#${idPrefix}-bar-grad-1)`}
      />
      <rect
        className={animated ? 'brand-logo-bar-2' : undefined}
        x="59"
        y="38"
        width="6"
        height="22"
        rx="2"
        fill={`url(#${idPrefix}-bar-grad-2)`}
      />
      <rect
        className={animated ? 'brand-logo-bar-3' : undefined}
        x="69"
        y="48"
        width="6"
        height="12"
        rx="2"
        fill={`url(#${idPrefix}-bar-grad-3)`}
      />
      <text
        x="115"
        y="54"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontWeight="800"
        fontSize="32"
        letterSpacing="-0.5"
        className="fill-slate-900 dark:fill-slate-50"
      >
        Poll<tspan fill="#38bdf8">Orbit</tspan>
      </text>
      <text
        x="116"
        y="74"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontWeight="500"
        fontSize="13"
        letterSpacing="1.5"
        className="fill-slate-500 dark:fill-slate-400"
      >
        RAISE YOUR VOICE
      </text>
    </svg>
  );
}
