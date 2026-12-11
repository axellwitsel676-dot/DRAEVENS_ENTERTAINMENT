import { motion, useReducedMotion } from 'motion/react';
import type { SpiritId } from '../../../data/magicalGamesData';

export function SpiritEmblemSvg({
  spiritId,
  accentColor,
  isReacting = false,
}: {
  spiritId: SpiritId;
  accentColor: string;
  isReacting?: boolean;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      animate={
        shouldReduceMotion
          ? undefined
          : isReacting
          ? { scale: [1, 1.09, 1], y: [0, -8, 0] }
          : { y: [0, -5, 0] }
      }
      transition={{
        duration: isReacting ? 0.45 : 3.4,
        repeat: isReacting ? 0 : Infinity,
        ease: 'easeInOut',
      }}
      className="relative flex h-44 w-44 items-center justify-center select-none"
    >
      {/* Ambient Halo */}
      <div
        className="absolute inset-4 rounded-full blur-2xl opacity-35"
        style={{ backgroundColor: accentColor }}
      />

      <svg
        viewBox="0 0 180 180"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 h-full w-full drop-shadow-[0_8px_22px_rgba(0,0,0,0.85)]"
      >
        {/* Outer Ritual Ring */}
        <circle
          cx="90"
          cy="90"
          r="76"
          stroke={accentColor}
          strokeOpacity="0.45"
          strokeWidth="1.5"
          strokeDasharray="6 6"
        />
        <circle
          cx="90"
          cy="90"
          r="64"
          stroke="#BFC8C1"
          strokeOpacity="0.25"
          strokeWidth="1"
        />

        {spiritId === 'fenrir' && (
          <g>
            {/* Wolf silhouette + glowing moon */}
            <circle cx="90" cy="70" r="24" fill={accentColor} fillOpacity="0.14" />
            <path
              d="M54 128 L66 76 L58 44 L80 62 L100 62 L122 44 L114 76 L126 128 L90 144 Z"
              fill="#0B130F"
              stroke={accentColor}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <polygon points="75,86 84,90 77,95" fill={accentColor} />
            <polygon points="105,86 96,90 103,95" fill={accentColor} />
            <path d="M90 102 L83 116 L90 124 L97 116 Z" fill="#BFC8C1" fillOpacity="0.85" />
          </g>
        )}

        {spiritId === 'phoenix' && (
          <g>
            {/* Emerald Phoenix wings spread + crest */}
            <path
              d="M90 36 L98 56 L146 46 L122 86 L142 114 L98 102 L90 144 L82 102 L38 114 L58 86 L34 46 L82 56 Z"
              fill="#0B1510"
              stroke={accentColor}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d="M90 48 L104 78 L90 132 L76 78 Z"
              fill={accentColor}
              fillOpacity="0.26"
              stroke="#E7ECE8"
              strokeWidth="1.2"
            />
            <circle cx="90" cy="72" r="5" fill="#E7ECE8" />
          </g>
        )}

        {spiritId === 'qilin' && (
          <g>
            {/* Crystal Horned Kirin Crest */}
            <path
              d="M90 26 L98 54 L126 52 L114 82 L130 110 L90 140 L50 110 L66 82 L54 52 L82 54 Z"
              fill="#0D1712"
              stroke={accentColor}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path d="M90 26 L96 64 L90 78 L84 64 Z" fill="#E7ECE8" fillOpacity="0.9" />
            <circle cx="76" cy="92" r="4" fill={accentColor} />
            <circle cx="104" cy="92" r="4" fill={accentColor} />
            <path
              d="M72 116 Q90 130 108 116"
              stroke={accentColor}
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
        )}

        {spiritId === 'kitsune' && (
          <g>
            {/* Fox Mask + 3 stylized tails flare */}
            <path
              d="M42 124 Q34 90 56 76 M138 124 Q146 90 124 76"
              stroke={accentColor}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M58 50 L82 70 L98 70 L122 50 L116 98 L90 132 L64 98 Z"
              fill="#0D1411"
              stroke="#E7ECE8"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path d="M70 86 L84 92 L72 95 Z" fill={accentColor} />
            <path d="M110 86 L96 92 L108 95 Z" fill={accentColor} />
            <path d="M90 72 L96 84 L90 94 L84 84 Z" fill={accentColor} fillOpacity="0.7" />
          </g>
        )}

        {spiritId === 'griffin' && (
          <g>
            {/* Armored Winged Beak & Lion Crest */}
            <path
              d="M36 62 L76 74 L90 40 L104 74 L144 62 L126 108 L90 140 L54 108 Z"
              fill="#0C1411"
              stroke={accentColor}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d="M76 74 L90 98 L104 74 L90 62 Z"
              fill={accentColor}
              fillOpacity="0.3"
              stroke="#E7ECE8"
              strokeWidth="1.4"
            />
            <path d="M90 98 L90 124" stroke="#E7ECE8" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}

        {spiritId === 'leviathan' && (
          <g>
            {/* Coiled Abyssal Serpent */}
            <path
              d="M48 118 C42 74, 72 44, 108 52 C136 58, 138 92, 112 104 C88 116, 66 94, 84 74 C96 62, 114 74, 102 88"
              stroke={accentColor}
              strokeWidth="4.2"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M52 126 Q90 144 128 126"
              stroke="#BFC8C1"
              strokeOpacity="0.65"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <polygon points="100,40 107,54 93,54" fill="#E7ECE8" />
          </g>
        )}
      </svg>
    </motion.div>
  );
}
