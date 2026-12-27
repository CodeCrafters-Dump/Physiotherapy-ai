import React from 'react';

interface KaivalyaLogoProps {
  className?: string;
  showHindi?: boolean;
  size?: 'sm' | 'md';
}

export const KaivalyaMark: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => {
  const uid = React.useId().replace(/:/g, '');
  const bgLightId = `kvBgLight-${uid}`;
  const bgDarkId = `kvBgDark-${uid}`;
  const r1Id = `kvRibbonFront-${uid}`;
  const r2Id = `kvRibbonBack-${uid}`;
  const glowId = `kvGlow-${uid}`;

  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={bgLightId} x1="0" y1="0" x2="80" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFDFB" />
          <stop offset="100%" stopColor="#F6E7E0" />
        </linearGradient>
        <linearGradient id={bgDarkId} x1="0" y1="0" x2="80" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#24181A" />
          <stop offset="100%" stopColor="#111115" />
        </linearGradient>
        <linearGradient id={r1Id} x1="18" y1="14" x2="48" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFC078" />
          <stop offset="50%" stopColor="#FF7847" />
          <stop offset="100%" stopColor="#E34D32" />
        </linearGradient>
        <linearGradient id={r2Id} x1="64" y1="16" x2="32" y2="66" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E34D32" />
          <stop offset="55%" stopColor="#C8375B" />
          <stop offset="100%" stopColor="#761F42" />
        </linearGradient>
        <radialGradient id={glowId} cx="45%" cy="35%" r="50%">
          <stop offset="0%" stopColor="#FF9A5A" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#FF9A5A" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Theme-aware squircle tile */}
      <rect width="80" height="80" rx="22" fill={`url(#${bgLightId})`} className="dark:hidden" />
      <rect width="80" height="80" rx="22" fill={`url(#${bgDarkId})`} className="hidden dark:block" />
      <rect
        x="0.9"
        y="0.9"
        width="78.2"
        height="78.2"
        rx="21.1"
        strokeWidth="1.2"
        className="stroke-[rgba(227,77,50,0.22)] dark:stroke-[rgba(255,154,90,0.26)]"
      />
      <circle cx="40" cy="36" r="32" fill={`url(#${glowId})`} />

      {/* Floating head / breath bindu */}
      <circle cx="38.5" cy="14.5" r="5.2" fill={`url(#${r1Id})`} />
      <circle cx="37.2" cy="13.2" r="1.5" fill="rgba(255,255,255,0.68)" />

      {/* Back sweeping ribbon: reaching arm & forward lunge leg */}
      <path
        d="M60 22 C49 21, 38 30, 36 42 C38 51, 46 59, 57 65"
        stroke={`url(#${r2Id})`}
        strokeWidth="11.5"
        strokeLinecap="round"
      />
      <path
        d="M58 23.2 C48 23, 40 31, 38 40"
        stroke="rgba(255,255,255,0.34)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Front vertical ribbon: grounded spine & supporting leg */}
      <path
        d="M23 26 C26 35, 31 39, 36 42 C29 48, 25 56, 25 65"
        stroke={`url(#${r1Id})`}
        strokeWidth="11.5"
        strokeLinecap="round"
      />
      <path
        d="M24.2 28 C27 34, 31 38, 34 40"
        stroke="rgba(255,255,255,0.5)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Core equilibrium joint node */}
      <circle cx="36" cy="42" r="5.8" fill="rgba(255,255,255,0.22)" />
      <circle
        cx="36"
        cy="42"
        r="3.2"
        strokeWidth="1.8"
        className="fill-[#FFFDFB] stroke-[#E34D32] dark:fill-[#17171B] dark:stroke-[#FFFDFB]"
      />

      {/* Balance baseline arc beneath stance */}
      <path
        d="M20 71 Q40 67.5 60 71"
        strokeWidth="1.6"
        strokeLinecap="round"
        className="stroke-[rgba(227,77,50,0.4)] dark:stroke-[rgba(255,154,90,0.44)]"
      />
    </svg>
  );
};

export const KaivalyaLogo: React.FC<KaivalyaLogoProps> = ({
  className = '',
  showHindi = false,
  size = 'sm',
}) => {
  const iconSize = size === 'md' ? 'w-8 h-8' : 'w-6 h-6 sm:w-7 sm:h-7';
  return (
    <span className={`inline-flex items-center gap-1.5 sm:gap-2 ${className}`}>
      <KaivalyaMark
        className={`${iconSize} shrink-0 transition-transform duration-300 group-hover:scale-105`}
      />
      <span className="inline-flex items-baseline gap-1.5 leading-none">
        <span
          className="text-[17px] sm:text-[21px] leading-none tracking-[0.02em] bg-gradient-to-r from-[#2D211D] via-[#E34D32] to-[#C8375B] dark:from-[#F7EFEA] dark:via-[#FF8E52] dark:to-[#E35D82] bg-clip-text text-transparent transition-opacity duration-300 group-hover:opacity-90 pb-[1px]"
          style={{ fontFamily: "'Samarkan', 'Noto Serif Devanagari', serif" }}
        >
          kaivalya
        </span>
        {showHindi && (
          <span
            className="hidden sm:inline text-[13px] font-medium text-on-surface-variant"
            style={{ fontFamily: "'Noto Serif Devanagari', serif" }}
          >
            कैवल्य
          </span>
        )}
      </span>
    </span>
  );
};
