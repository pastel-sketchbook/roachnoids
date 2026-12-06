import { Clock, ScanLine, Users, X } from 'lucide-react'
import { useDialogA11y } from '@/hooks/useDialogA11y'
import { campaignProgress, formatMoney, formatPercent } from '@/lib/funding'
import type { Campaign } from '@/lib/types'
import { CampaignArt } from './CampaignArt'
import { StatBars } from './StatBars'

interface SpecsModalProps {
  campaign: Campaign
  onClose: () => void
}

export function SpecsModal({ campaign, onClose }: SpecsModalProps) {
  const closeRef = useDialogA11y(onClose)
  const percent = campaignProgress(campaign) * 100

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4">
      <button
        type="button"
        tabIndex={-1}
        onClick={onClose}
        aria-label="Close spec sheet"
        className="absolute inset-0 h-full w-full cursor-default bg-slate-950/85 backdrop-blur-sm"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="specs-modal-title"
        className="relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-slate-800 bg-slate-900 p-5 shadow-2xl shadow-black/50 sm:rounded-3xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-cyan-400">
              <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
              Hardware spec sheet
            </span>
            <h3 id="specs-modal-title" className="mt-0.5 text-xl font-extrabold text-white">
              {campaign.name}
            </h3>
            <p className="mt-1 text-[10px] font-mono uppercase tracking-[0.14em] text-slate-500">{campaign.badge}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400"
            aria-label="Close spec sheet"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 h-44 overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
          <CampaignArt art={campaign.art} name={campaign.name} eager />
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-300">{campaign.pitch}</p>

        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
            <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500">Raised</p>
            <p className="mt-0.5 font-mono text-sm font-bold text-white">{formatMoney(campaign.pledged)}</p>
            <p className="text-[9px] text-lime-400">{formatPercent(percent)}</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
            <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500">Backers</p>
            <p className="mt-0.5 inline-flex items-center gap-1 font-mono text-sm font-bold text-white">
              <Users className="h-3 w-3 text-slate-500" aria-hidden="true" />
              {campaign.backers.toLocaleString('en-US')}
            </p>
            <p className="text-[9px] text-slate-500">worldwide</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
            <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500">Cutoff</p>
            <p className="mt-0.5 inline-flex items-center gap-1 font-mono text-sm font-bold text-white">
              <Clock className="h-3 w-3 text-slate-500" aria-hidden="true" />
              {campaign.daysLeft}d
            </p>
            <p className="text-[10px] text-slate-500">Batch 1</p>
          </div>
        </div>

        <div className="mt-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500">Hardware</p>
          <div className="mt-2 space-y-2">
            {campaign.specs.map((spec) => (
              <div
                key={spec.label}
                className="flex items-start justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5"
              >
                <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500">{spec.label}</span>
                <span className="text-right text-xs font-semibold text-slate-200">{spec.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500">Performance</p>
          <StatBars stats={campaign.stats} tone="cyan" className="mt-3 space-y-3" />
        </div>

        <p className="mt-5 border-t border-slate-800 pt-4 text-[11px] leading-relaxed text-slate-500">
          Spec sheet is fictional but internally consistent. This demo collects no payment details and ships no hardware
          — the robots live entirely in the simulator below.
        </p>
      </div>
    </div>
  )
}
