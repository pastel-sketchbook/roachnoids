import type { CampaignStat } from '@/lib/types'

interface StatBarsProps {
  stats: readonly CampaignStat[]
  compact?: boolean
  tone?: 'lime' | 'cyan'
  className?: string
}

export function StatBars({ stats, compact = false, tone = 'lime', className }: StatBarsProps) {
  const fill = tone === 'cyan' ? 'from-cyan-400 to-emerald-400' : 'from-lime-400 to-cyan-400'

  return (
    <div className={className ?? (compact ? 'grid grid-cols-2 gap-x-4 gap-y-2.5' : 'space-y-3')}>
      {stats.map((stat) => {
        const value = Math.min(100, Math.max(0, stat.value))
        return (
          <div key={stat.label}>
            <div
              className={`flex items-center justify-between font-mono uppercase tracking-[0.12em] ${
                compact ? 'mb-1 text-[9px]' : 'mb-1.5 text-[10px]'
              }`}
            >
              <span className="text-slate-400">{stat.label}</span>
              <span className="text-slate-200">{value}</span>
            </div>
            <div
              className={`overflow-hidden rounded-full bg-slate-800/90 ${compact ? 'h-1' : 'h-1.5'}`}
              role="progressbar"
              aria-label={stat.label}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={value}
            >
              <div
                className={`h-full rounded-full bg-gradient-to-r ${fill} transition-[width] duration-700`}
                style={{ width: `${value}%` }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}
