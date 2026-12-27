import React from 'react';

export type IntentionId = 'posture' | 'knees' | 'spine' | 'balance' | 'recovery';

interface IntentionDrawingProps {
  id: IntentionId;
  active: boolean;
  className?: string;
}

/**
 * Hand-crafted continuous-line editorial illustrations for Kaivalya's
 * 5 movement intentions. Each illustration draws itself via stroke-dashoffset
 * when scrolled into view or switched.
 */
export const IntentionDrawing: React.FC<IntentionDrawingProps> = ({
  id,
  active,
  className = '',
}) => {
  const strokeStyle = (delayMs: number, length = 340): React.CSSProperties => ({
    strokeDasharray: length,
    strokeDashoffset: active ? 0 : length,
    transition: `stroke-dashoffset 1150ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms`,
  });

  const fadeStyle = (delayMs: number): React.CSSProperties => ({
    opacity: active ? 1 : 0,
    transform: active ? 'scale(1)' : 'scale(0.92)',
    transformOrigin: '110px 110px',
    transition: `opacity 900ms ease ${delayMs}ms, transform 900ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms`,
  });

  return (
    <svg
      viewBox="0 0 220 220"
      fill="none"
      className={`w-full h-full ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`idSunset-${id}`} x1="40" y1="30" x2="180" y2="190" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFB168" />
          <stop offset="50%" stopColor="#E34D32" />
          <stop offset="100%" stopColor="#C8375B" />
        </linearGradient>
        <radialGradient id={`idHalo-${id}`} cx="50%" cy="48%" r="44%">
          <stop offset="0%" stopColor="#FF9A5A" stopOpacity="0.28" />
          <stop offset="58%" stopColor="#E34D32" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#E34D32" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft sunlit editorial halo behind every line drawing */}
      <circle cx="110" cy="108" r="82" fill={`url(#idHalo-${id})`} style={fadeStyle(0)} />

      {/* Delicate architectural arch framing the ink stroke */}
      <path
        d="M52 186 L52 104 A58 58 0 0 1 168 104 L168 186"
        strokeWidth="1"
        className="stroke-ink/15 dark:stroke-white/15"
        style={strokeStyle(40, 380)}
      />

      {id === 'posture' && (
        <g>
          {/* Serene head & tall cervical alignment */}
          <circle
            cx="110"
            cy="58"
            r="14"
            stroke={`url(#idSunset-${id})`}
            strokeWidth="2.2"
            style={strokeStyle(80, 120)}
          />
          {/* Flowing sculptural shoulder, collarbone & torso line */}
          <path
            d="M72 178 C74 140, 74 110, 82 94 C90 80, 102 78, 110 78 C118 78, 130 80, 138 94 C146 110, 146 140, 148 178"
            stroke={`url(#idSunset-${id})`}
            strokeWidth="2.4"
            strokeLinecap="round"
            style={strokeStyle(180, 320)}
          />
          {/* Fine vertical center alignment plumb line */}
          <line
            x1="110"
            y1="38"
            x2="110"
            y2="184"
            strokeWidth="1"
            strokeDasharray="3 5"
            className="stroke-ink/35 dark:stroke-white/35"
            style={fadeStyle(320)}
          />
          {/* Subtle shoulder level horizon */}
          <path
            d="M78 96 Q110 90 142 96"
            strokeWidth="1.2"
            strokeLinecap="round"
            className="stroke-ink/40 dark:stroke-white/40"
            style={strokeStyle(280, 90)}
          />
          <circle cx="110" cy="93" r="3" fill="#E34D32" style={fadeStyle(440)} />
        </g>
      )}

      {id === 'knees' && (
        <g>
          {/* Graceful controlled bodyweight squat silhouette */}
          <circle
            cx="128"
            cy="58"
            r="12"
            stroke={`url(#idSunset-${id})`}
            strokeWidth="2.2"
            style={strokeStyle(80, 100)}
          />
          {/* Reaching counterbalance arms + torso + bent knee + grounded foot */}
          <path
            d="M158 92 L124 88 C112 96, 98 108, 86 122 L126 132 L124 176 L146 176"
            stroke={`url(#idSunset-${id})`}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={strokeStyle(170, 320)}
          />
          {/* Clean knee alignment vertical angle guide */}
          <path
            d="M126 132 L126 178"
            strokeWidth="1"
            strokeDasharray="3 4"
            className="stroke-ink/35 dark:stroke-white/35"
            style={fadeStyle(340)}
          />
          {/* Smooth ground arc */}
          <path
            d="M68 178 Q112 174 162 178"
            strokeWidth="1.3"
            strokeLinecap="round"
            className="stroke-ink/35 dark:stroke-white/35"
            style={strokeStyle(260, 120)}
          />
          <circle cx="126" cy="132" r="3.4" fill="#E34D32" style={fadeStyle(440)} />
        </g>
      )}

      {id === 'spine' && (
        <g>
          {/* Fluid S-curve spinal column ribbon */}
          <path
            d="M108 46 C126 66, 94 94, 114 118 C132 140, 96 160, 108 182"
            stroke={`url(#idSunset-${id})`}
            strokeWidth="2.8"
            strokeLinecap="round"
            style={strokeStyle(100, 240)}
          />
          {/* Delicate parallel breath wave */}
          <path
            d="M116 54 C132 72, 102 96, 120 118 C136 138, 104 156, 115 174"
            strokeWidth="1.2"
            strokeLinecap="round"
            className="stroke-ink/30 dark:stroke-white/30"
            style={strokeStyle(240, 220)}
          />
          {/* Minimalist vertebral rhythm ticks */}
          {[62, 82, 102, 122, 142, 162].map((y, idx) => (
            <line
              key={y}
              x1={idx % 2 === 0 ? 104 : 98}
              y1={y}
              x2={idx % 2 === 0 ? 120 : 114}
              y2={y}
              strokeWidth="1.1"
              strokeLinecap="round"
              className="stroke-ink/40 dark:stroke-white/40"
              style={fadeStyle(280 + idx * 55)}
            />
          ))}
          <circle cx="108" cy="44" r="3.5" fill="#E34D32" style={fadeStyle(460)} />
        </g>
      )}

      {id === 'balance' && (
        <g>
          {/* Head */}
          <circle
            cx="110"
            cy="52"
            r="11.5"
            stroke={`url(#idSunset-${id})`}
            strokeWidth="2.2"
            style={strokeStyle(80, 95)}
          />
          {/* Overhead curved arms meeting in poise */}
          <path
            d="M110 74 C90 66, 84 48, 110 30 C136 48, 130 66, 110 74"
            stroke={`url(#idSunset-${id})`}
            strokeWidth="1.8"
            strokeLinecap="round"
            style={strokeStyle(160, 180)}
          />
          {/* Grounded standing pillar leg */}
          <path
            d="M110 74 L110 176"
            stroke={`url(#idSunset-${id})`}
            strokeWidth="2.5"
            strokeLinecap="round"
            style={strokeStyle(190, 130)}
          />
          {/* Graceful bent tree-pose leg */}
          <path
            d="M110 116 C140 120, 146 138, 112 148"
            stroke={`url(#idSunset-${id})`}
            strokeWidth="2.3"
            strokeLinecap="round"
            style={strokeStyle(260, 110)}
          />
          {/* Calm stone horizon baseline */}
          <path
            d="M72 178 Q110 172 148 178"
            strokeWidth="1.4"
            strokeLinecap="round"
            className="stroke-ink/40 dark:stroke-white/40"
            style={strokeStyle(320, 90)}
          />
          <circle cx="110" cy="116" r="3" fill="#E34D32" style={fadeStyle(460)} />
        </g>
      )}

      {id === 'recovery' && (
        <g>
          {/* Soft rising restorative breath circles */}
          <circle
            cx="110"
            cy="112"
            r="34"
            strokeWidth="1.1"
            className="stroke-ink/25 dark:stroke-white/25"
            style={fadeStyle(180)}
          />
          <circle
            cx="110"
            cy="112"
            r="52"
            strokeWidth="0.9"
            strokeDasharray="3 5"
            className="stroke-ink/20 dark:stroke-white/20"
            style={fadeStyle(280)}
          />
          {/* Gentle reclining / mindful floor stretch silhouette */}
          <circle
            cx="74"
            cy="132"
            r="11"
            stroke={`url(#idSunset-${id})`}
            strokeWidth="2.2"
            style={strokeStyle(90, 90)}
          />
          <path
            d="M66 116 C86 106, 102 126, 116 142 C130 156, 150 156, 166 144"
            stroke={`url(#idSunset-${id})`}
            strokeWidth="2.5"
            strokeLinecap="round"
            style={strokeStyle(160, 220)}
          />
          {/* Calm breathing linen mat line */}
          <path
            d="M54 166 Q110 160 166 166"
            strokeWidth="1.4"
            strokeLinecap="round"
            className="stroke-ink/40 dark:stroke-white/40"
            style={strokeStyle(240, 140)}
          />
          <circle cx="110" cy="112" r="3.2" fill="#E34D32" style={fadeStyle(420)} />
        </g>
      )}
    </svg>
  );
};
