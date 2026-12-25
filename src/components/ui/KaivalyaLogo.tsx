import React from 'react';

interface KaivalyaLogoProps {
  className?: string;
  showHindi?: boolean;
  size?: 'sm' | 'md';
}

export const KaivalyaMark: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="brandLightBg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFDFB" />
        <stop offset="100%" stopColor="#FBE8DF" />
      </linearGradient>
      <linearGradient id="brandSunset" x1="14" y1="16" x2="50" y2="50" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FF9A5A" />
        <stop offset="52%" stopColor="#E34D32" />
        <stop offset="100%" stopColor="#C8375B" />
      </linearGradient>
    </defs>
    <rect width="64" height="64" rx="17" fill="url(#brandLightBg)" />
    <rect x="0.75" y="0.75" width="62.5" height="62.5" rx="16.25" stroke="rgba(227,77,50,0.24)" strokeWidth="1.2" />
    <line x1="15" y1="20" x2="49" y2="20" stroke="url(#brandSunset)" strokeWidth="2.8" strokeLinecap="round" />
    <line x1="30" y1="20" x2="30" y2="48" stroke="url(#brandSunset)" strokeWidth="3.2" strokeLinecap="round" />
    <path
      d="M 30 29.5 C 21.5 27, 17 31, 18 36.5 C 19 41.5, 24.5 42, 30 37.5"
      stroke="url(#brandSunset)"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 30 32.5 C 36.5 27.5, 44.5 28.5, 45.5 35 C 46.2 39.8, 42.5 43.2, 38.5 45.5"
      stroke="url(#brandSunset)"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="30" cy="12.5" r="2.2" fill="#E34D32" opacity="0.88" />
  </svg>
);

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
