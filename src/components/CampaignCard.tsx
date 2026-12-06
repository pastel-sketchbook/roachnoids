import { Clock, ScanLine, Users, Zap } from 'lucide-react'
import { campaignProgress, formatMoney, minPledge } from '@/lib/funding'
import type { Campaign, RobotLine } from '@/lib/types'
import { CampaignArt } from './CampaignArt'
import { StatBars } from './StatBars'

interface CampaignCardProps {
  campaign: Campaign
  highlighted: boolean
  onBack: (campaign: Campaign) => void
  onSpecs: (campaign: Campaign) => void
}

const LINE_BADGE: Record<RobotLine, string> = {
  washable: 'border-cyan-400/60 bg-slate-950/85 text-cyan-300',
  baitable: 'border-emerald-400/60 bg-slate-950/85 text-emerald-300',
  antroid: 'border-lime-400/60 bg-slate-950/85 text-lime-300',
  custom: 'border-fuchsia-400/60 bg-slate-950/85 text-fuchsia-300',
}

export function CampaignCard({ campaign, highlighted, onBack, onSpecs }: CampaignCardProps) {
  const percent = Math.round(campaignProgress(campaign) * 100)
  const barWidth = Math.min(100, Math.max(0, percent))

  return (
    <article
      id={`campaign-${campaign.id}`}
      className={`group flex flex-col overflow-hidden rounded-3xl border bg-slate-900/90 shadow-xl shadow-black/20 transition duration-300 hover:-translate-y-0.5 hover:border-lime-400/50 hover:shadow-2xl ${
        highlighted
          ? 'campaign-highlight border-lime-400/80 shadow-[0_0_40px_rgba(163,230,53,0.18)]'
          : 'border-slate-800'
      }`}
    >
      <div className="relative h-56 overflow-hidden bg-slate-950">
        <CampaignArt art={campaign.art} name={campaign.name} />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
        <span
          className={`absolute left-3.5 top-3.5 rounded-lg border px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.12em] backdrop-blur-md ${LINE_BADGE[campaign.line]}`}
        >
          {campaign.badge}
        </span>
        <span className="absolute right-3.5 top-3.5 rounded-lg border border-slate-700/80 bg-slate-950/80 px-2.5 py-1 font-mono text-[10px] font-bold text-white backdrop-blur-md">
          From {formatMoney(minPledge(campaign))}
        </span>
        {campaign.custom ? (
          <span className="absolute bottom-3 left-3.5 rounded border border-fuchsia-400/30 bg-fuchsia-400/10 px-2 py-1 font-mono text-[8px] uppercase tracking-[0.18em] text-fuchsia-300">
            Local lab launch
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div>
          <h3 className="text-xl font-extrabold leading-tight text-white">{campaign.name}</h3>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-400">{campaign.tagline}</p>
        </div>

        <StatBars stats={campaign.stats} compact className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5" />

        <div className="mt-5">
          <div className="mb-1.5 flex items-end justify-between gap-3 font-mono text-xs">
            <span className="text-base font-bold text-white">
              {formatMoney(campaign.pledged)}{' '}
              <span className="text-[10px] font-normal text-slate-500">of {formatMoney(campaign.goal)}</span>
            </span>
            <span className="font-bold text-lime-400">{percent}%</span>
          </div>
          <div
            className="relative h-2.5 w-full overflow-hidden rounded-full bg-slate-800"
            role="progressbar"
            aria-label={`${campaign.name} funding progress`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.min(100, percent)}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-lime-400 to-emerald-400 transition-[width] duration-700"
              style={{ width: `${barWidth}%` }}
            />
            <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent_0,transparent_17px,rgba(2,6,23,.28)_17px,rgba(2,6,23,.28)_18px)] opacity-40" />
          </div>
          <div className="mt-2.5 flex items-center justify-between gap-3 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <strong className="font-mono text-slate-200">{campaign.backers.toLocaleString('en-US')}</strong> backers
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              Ends in {campaign.daysLeft} days
            </span>
          </div>
        </div>

        <div className="mt-auto flex gap-2.5 pt-5">
          <button
            type="button"
            onClick={() => onBack(campaign)}
            className="btn-cyber inline-flex flex-1 items-center justify-center gap-1.5 bg-lime-400 px-4 py-3 text-[10px] font-extrabold text-slate-950 transition hover:bg-lime-300"
          >
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            Back this unit
          </button>
          <button
            type="button"
            onClick={() => onSpecs(campaign)}
            className="btn-cyber-ghost inline-flex items-center justify-center gap-1.5 border border-cyan-400/40 bg-slate-950 px-4 py-3 text-[10px] font-bold text-cyan-200 transition hover:border-cyan-300 hover:text-white"
          >
            <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
            Specs
          </button>
        </div>
      </div>
    </article>
  )
}
