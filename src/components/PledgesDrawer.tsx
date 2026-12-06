import { ArrowRight, Wallet, X } from 'lucide-react'
import { useDialogA11y } from '@/hooks/useDialogA11y'
import { formatMoney } from '@/lib/funding'
import type { PledgeReceipt } from '@/lib/types'

interface PledgesDrawerProps {
  pledges: PledgeReceipt[]
  onClose: () => void
}

export function PledgesDrawer({ pledges, onClose }: PledgesDrawerProps) {
  const closeRef = useDialogA11y(onClose)
  const total = pledges.reduce((sum, pledge) => sum + pledge.total, 0)

  return (
    <div className="fixed inset-0 z-[60] flex justify-end">
      <button
        type="button"
        tabIndex={-1}
        onClick={onClose}
        aria-label="Close pledges drawer"
        className="absolute inset-0 h-full w-full cursor-default bg-slate-950/80 backdrop-blur-sm"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pledges-drawer-title"
        className="animate-drawer-in relative flex h-full w-full max-w-md flex-col border-l border-slate-800 bg-slate-900 p-5 shadow-2xl shadow-black/50 sm:p-6"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-cyan-400">
              <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
              Session ledger
            </span>
            <h3 id="pledges-drawer-title" className="mt-0.5 text-lg font-extrabold text-white">
              My backed robots
            </h3>
            <p className="text-xs text-slate-400">Batch 1 crowdfunding reservations from this tab.</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400"
            aria-label="Close pledges drawer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 flex-1 overflow-y-auto pr-1">
          {pledges.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-6 py-12 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-800 bg-slate-950">
                <Wallet className="h-6 w-6 text-slate-500" aria-hidden="true" />
              </span>
              <p className="mt-4 text-sm font-bold text-white">No pledges yet.</p>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-400">
                Back a Washable Roachnoid, Baitable Noid, or Killer Antroid to reserve fictional Batch 1 hardware.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose()
                  document.getElementById('campaigns')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }}
                className="btn-cyber mt-5 inline-flex items-center gap-2 bg-lime-400 px-5 py-2.5 text-[10px] font-extrabold text-slate-950 transition hover:bg-lime-300"
              >
                Browse the fleet
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <ul className="space-y-3">
              {pledges.map((pledge) => (
                <li key={pledge.id} className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-white">{pledge.campaignName}</p>
                      <p className="mt-0.5 text-xs text-slate-400">{pledge.tierName}</p>
                    </div>
                    <p className="shrink-0 font-mono text-sm font-bold text-lime-400">{formatMoney(pledge.total)}</p>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-800/80 pt-2.5 text-[10px]">
                    <span className="font-mono uppercase tracking-[0.12em] text-slate-500">
                      {pledge.quantity}× {formatMoney(pledge.unitPrice)} each
                    </span>
                    <span className="rounded border border-emerald-400/30 bg-emerald-400/10 px-1.5 py-0.5 font-mono uppercase tracking-[0.12em] text-emerald-300">
                      Reserved
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-4 border-t border-slate-800 pt-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">Total committed</span>
            <span className="font-mono text-xl font-black text-lime-400">{formatMoney(total)}</span>
          </div>
          <p className="mt-2 text-[10px] leading-relaxed text-slate-500">
            Demo reservations only. Nothing is charged, stored, or shipped. Refresh the page to clear the ledger.
          </p>
        </div>
      </div>
    </div>
  )
}
