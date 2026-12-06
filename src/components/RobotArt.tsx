import { useId } from 'react'
import type { DoctrineId, Palette } from '@/lib/types'

const TITLES: Record<DoctrineId, string> = {
  washable: 'Washable roachnoid schematic',
  baitable: 'Baitable noid schematic',
  antroid: 'Killer antroid schematic',
  crawler: 'Drain crawler schematic',
}

interface RobotArtProps {
  variant: DoctrineId
  palette: Palette
  className?: string
  animated?: boolean
  title?: string
}

export function RobotArt({ variant, palette, className, animated = false, title }: RobotArtProps) {
  const id = useId().replace(/:/g, '')
  const titleId = `${id}-title`
  const bodyGradient = `${id}-body`
  const glowGradient = `${id}-glow`
  const filterId = `${id}-filter`

  const stroke = palette.primary
  const accent = palette.accent
  const shell = palette.shell
  const paper = 'rgba(226, 232, 240, 0.42)'

  return (
    <svg
      viewBox="0 0 240 150"
      className={className}
      role="img"
      aria-labelledby={titleId}
      xmlns="http://www.w3.org/2000/svg"
    >
      <title id={titleId}>{title ?? TITLES[variant]}</title>
      <defs>
        <linearGradient id={bodyGradient} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={shell} />
          <stop offset="100%" stopColor={palette.primary} stopOpacity="0.16" />
        </linearGradient>
        <radialGradient id={glowGradient}>
          <stop offset="0%" stopColor={palette.primary} stopOpacity="0.55" />
          <stop offset="100%" stopColor={palette.primary} stopOpacity="0" />
        </radialGradient>
        <filter id={filterId} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="3.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <ellipse cx="120" cy="128" rx="94" ry="16" fill={`url(#${glowGradient})`} />
      <path d="M22 134h196" stroke={stroke} strokeOpacity="0.18" strokeDasharray="3 8" />
      <path d="M24 24h12M24 24v12M216 24h-12M216 24v12" stroke={stroke} strokeOpacity="0.35" strokeWidth="1.4" />
      <path d="M84 138h72" stroke={accent} strokeOpacity="0.28" strokeWidth="2" strokeLinecap="round" />

      <g className={animated ? 'robot-float' : undefined}>
        {variant === 'washable' && (
          <Washable palette={{ stroke, accent, shell }} gradientId={bodyGradient} filterId={filterId} paper={paper} />
        )}
        {variant === 'baitable' && (
          <Baitable palette={{ stroke, accent, shell }} gradientId={bodyGradient} filterId={filterId} paper={paper} />
        )}
        {variant === 'antroid' && (
          <Antroid palette={{ stroke, accent, shell }} gradientId={bodyGradient} filterId={filterId} paper={paper} />
        )}
        {variant === 'crawler' && (
          <Crawler palette={{ stroke, accent, shell }} gradientId={bodyGradient} filterId={filterId} paper={paper} />
        )}
      </g>

      <text
        x="120"
        y="147"
        textAnchor="middle"
        fill={paper}
        fontSize="6.5"
        fontFamily="'JetBrains Mono', monospace"
        letterSpacing="2.5"
      >
        {variant === 'antroid'
          ? 'APEX-CLASS / 120FPS'
          : variant === 'baitable'
            ? 'LURE-CLASS / ZERO SPRAY'
            : variant === 'crawler'
              ? 'DRAIN-CLASS / WET OPS'
              : 'HYDRO-CLASS / IP68'}
      </text>
    </svg>
  )
}

interface PartProps {
  palette: { stroke: string; accent: string; shell: string }
  gradientId: string
  filterId: string
  paper: string
}

function Washable({ palette, gradientId, filterId, paper }: PartProps) {
  const { stroke, accent, shell } = palette
  return (
    <g>
      <rect x="56" y="100" width="48" height="18" rx="8" fill={shell} stroke={stroke} strokeWidth="1.6" />
      <rect x="136" y="100" width="48" height="18" rx="8" fill={shell} stroke={stroke} strokeWidth="1.6" />
      <path d="M64 109h32M144 109h32" stroke={stroke} strokeOpacity="0.45" strokeDasharray="3 4" />
      <rect
        x="58"
        y="64"
        width="124"
        height="42"
        rx="19"
        fill={`url(#${gradientId})`}
        stroke={stroke}
        strokeWidth="2.2"
      />
      <path d="M84 76h26M84 84h18M84 92h22" stroke={paper} strokeWidth="1.6" strokeLinecap="round" />
      <rect x="96" y="48" width="50" height="23" rx="11" fill={shell} stroke={stroke} strokeWidth="1.8" />
      <circle cx="121" cy="59" r="5.5" fill={accent} filter={`url(#${filterId})`} />
      <circle cx="154" cy="84" r="11" fill={shell} stroke={accent} strokeWidth="1.8" />
      <circle cx="154" cy="84" r="4.5" fill={accent} filter={`url(#${filterId})`} />
      <path d="M104 48 98 35M142 48l8-12" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
      <circle cx="98" cy="34" r="2.6" fill={accent} />
      <circle cx="151" cy="35" r="2.6" fill={accent} />
      <path d="M74 70c8-4 15-4 22 0" stroke={accent} strokeWidth="1.4" fill="none" opacity="0.7" />
      <path d="M124 92c3 4 3 7 0 10-3-3-3-6 0-10Z" fill={accent} opacity="0.8" />
      <text x="176" y="56" fill={accent} fontSize="6.5" fontFamily="'JetBrains Mono', monospace" letterSpacing="1">
        IP68
      </text>
    </g>
  )
}

function Baitable({ palette, gradientId, filterId, paper }: PartProps) {
  const { stroke, accent, shell } = palette
  return (
    <g>
      <path d="M104 112v10M118 112v10M132 112v10M146 112v10" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
      <path
        d="M100 122h10M114 122h10M128 122h10M142 122h10"
        stroke={stroke}
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.5"
      />
      <rect
        x="92"
        y="42"
        width="58"
        height="76"
        rx="28"
        fill={`url(#${gradientId})`}
        stroke={stroke}
        strokeWidth="2.2"
      />
      <path d="M94 62h54M94 78h54M94 94h54" stroke={stroke} strokeOpacity="0.35" strokeDasharray="2 4" />
      <rect x="104" y="30" width="34" height="18" rx="8" fill={shell} stroke={stroke} strokeWidth="1.7" />
      <circle cx="121" cy="39" r="4" fill={accent} filter={`url(#${filterId})`} />
      <circle cx="121" cy="80" r="13" fill={shell} stroke={accent} strokeWidth="1.8" />
      <circle cx="121" cy="80" r="5.5" fill={accent} filter={`url(#${filterId})`} />
      <path
        d="M170 58c8 5 8 16 0 22M180 50c13 8 13 27 0 36"
        stroke={accent}
        strokeWidth="1.6"
        fill="none"
        opacity="0.65"
        strokeDasharray="3 5"
      />
      <path d="M164 91c8 3 8 11 0 14" stroke={stroke} strokeWidth="1.4" fill="none" opacity="0.5" />
      <text x="161" y="36" fill={accent} fontSize="6.5" fontFamily="'JetBrains Mono', monospace" letterSpacing="1">
        LURE
      </text>
      <path d="M70 66c-5 3-5 9 0 12" stroke={paper} strokeWidth="1.2" fill="none" opacity="0.45" />
    </g>
  )
}

function Antroid({ palette, gradientId, filterId, paper }: PartProps) {
  const { stroke, accent, shell } = palette
  return (
    <g>
      <path
        d="M104 82 80 58 58 50M104 88l-30 6-22 18M108 96l-18 18-12 24M136 82l22-24 22-10M136 88l28 4 22 16M132 96l18 18 10 24"
        stroke={stroke}
        strokeWidth="2.2"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="58" cy="50" r="2.6" fill={accent} />
      <circle cx="56" cy="112" r="2.6" fill={accent} />
      <circle cx="80" cy="120" r="2.6" fill={accent} />
      <circle cx="180" cy="48" r="2.6" fill={accent} />
      <circle cx="186" cy="108" r="2.6" fill={accent} />
      <path
        d="M94 76c8-8 22-10 32-4l16 12c4 3 3 9-2 11l-22 8c-10 3-20-1-25-9-4-6-4-13 1-18Z"
        fill={`url(#${gradientId})`}
        stroke={stroke}
        strokeWidth="2.2"
      />
      <circle cx="157" cy="73" r="15" fill={shell} stroke={stroke} strokeWidth="2" />
      <circle cx="159" cy="70" r="4" fill={accent} filter={`url(#${filterId})`} />
      <circle cx="159" cy="82" r="2.6" fill={accent} opacity="0.7" />
      <path d="M153 60 146 49M164 60l6-10" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M100 82h20M102 90h14M104 98h18" stroke={paper} strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
      <path d="M73 80h-12M166 101l9 8" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
      <text x="176" y="37" fill={accent} fontSize="6.5" fontFamily="'JetBrains Mono', monospace" letterSpacing="1">
        120 FPS
      </text>
    </g>
  )
}

function Crawler({ palette, gradientId, filterId, paper }: PartProps) {
  const { stroke, accent, shell } = palette
  return (
    <g>
      <rect x="54" y="100" width="28" height="14" rx="7" fill={shell} stroke={stroke} strokeWidth="1.6" />
      <rect x="92" y="103" width="28" height="14" rx="7" fill={shell} stroke={stroke} strokeWidth="1.6" />
      <rect x="130" y="100" width="28" height="14" rx="7" fill={shell} stroke={stroke} strokeWidth="1.6" />
      <path
        d="M58 76c0-10 9-18 20-18h70c10 0 18 7 19 17l2 18c1 8-6 15-14 15H75c-9 0-16-7-16-16Z"
        fill={`url(#${gradientId})`}
        stroke={stroke}
        strokeWidth="2.2"
      />
      <path d="M96 66h52M90 76h68M94 86h48" stroke={paper} strokeWidth="1.4" strokeLinecap="round" opacity="0.5" />
      <circle cx="158" cy="79" r="9" fill={shell} stroke={accent} strokeWidth="1.8" />
      <circle cx="158" cy="79" r="3.8" fill={accent} filter={`url(#${filterId})`} />
      <path d="M178 86c11 0 18 7 18 16v10" stroke={stroke} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M188 112h18M192 106l12 6-12 6" stroke={accent} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path
        d="M68 54c0-6 5-10 11-10M72 48c-3-5-2-9 2-13"
        stroke={accent}
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path d="M80 94c2 5 2 8 0 13-2-5-2-8 0-13Z" fill={accent} opacity="0.8" />
      <text x="174" y="45" fill={accent} fontSize="6.5" fontFamily="'JetBrains Mono', monospace" letterSpacing="1">
        WET OPS
      </text>
    </g>
  )
}
