import { getPalette } from '@/lib/palettes'
import type { CampaignArt as CampaignArtType } from '@/lib/types'
import { RobotArt } from './RobotArt'

interface CampaignArtProps {
  art: CampaignArtType
  name: string
  eager?: boolean
  className?: string
}

export function CampaignArt({ art, name, eager = false, className }: CampaignArtProps) {
  if (art.kind === 'image') {
    return (
      <div className={className ?? 'h-full w-full overflow-hidden'}>
        <img
          src={art.src}
          alt={art.alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
        />
      </div>
    )
  }

  const palette = getPalette(art.paletteId)
  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-slate-950 ${className ?? ''}`}
    >
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(148,163,184,.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,.08) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
      <div
        className="absolute inset-0"
        style={{ background: `radial-gradient(circle at 55% 55%, ${palette.primary}22, transparent 55%)` }}
      />
      <span className="absolute left-3 top-3 rounded border border-slate-700/80 bg-slate-950/80 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.2em] text-slate-400">
        Concept schematic
      </span>
      <RobotArt
        variant={art.variant}
        palette={palette}
        title={`${name} community build schematic`}
        className="relative h-full w-full max-w-[320px] p-6 transition duration-700 group-hover:scale-[1.03]"
      />
    </div>
  )
}
