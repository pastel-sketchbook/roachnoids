import { CheckCircle2, Minus, Plus, ShoppingCart, X } from 'lucide-react'
import { useState } from 'react'
import { useDialogA11y } from '@/hooks/useDialogA11y'
import { formatMoney, tierRemaining } from '@/lib/funding'
import type { Campaign } from '@/lib/types'

interface RewardModalProps {
  campaign: Campaign
  onClose: () => void
  onPledge: (campaignId: string, tierId: string, quantity: number) => void
}

interface ConfirmedPledge {
  tierName: string
  quantity: number
  total: number
}

export function RewardModal({ campaign, onClose, onPledge }: RewardModalProps) {
  const closeRef = useDialogA11y(onClose)
  const firstAvailable = campaign.tiers.find((tier) => tierRemaining(tier) > 0)
  const [selectedId, setSelectedId] = useState(firstAvailable?.id ?? campaign.tiers[0]?.id ?? '')
  const [quantity, setQuantity] = useState(1)
  const [confirmed, setConfirmed] = useState<ConfirmedPledge | null>(null)

  const selectedTier = campaign.tiers.find((tier) => tier.id === selectedId) ?? null
  const remaining = selectedTier ? tierRemaining(selectedTier) : 0
  const effectiveQuantity = Math.min(quantity, Math.max(1, remaining))
  const total = selectedTier ? selectedTier.price * effectiveQuantity : 0
  const canConfirm = selectedTier !== null && remaining > 0 && confirmed === null

  const handleConfirm = () => {
    if (!selectedTier || remaining <= 0) {
      return
    }
    const nextQuantity = Math.min(quantity, remaining)
    setConfirmed({
      tierName: selectedTier.name,
      quantity: nextQuantity,
      total: selectedTier.price * nextQuantity,
    })
    onPledge(campaign.id, selectedTier.id, nextQuantity)
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4">
      <button
        type="button"
        tabIndex={-1}
        onClick={onClose}
        aria-label="Close reward picker"
        className="absolute inset-0 h-full w-full cursor-default bg-slate-950/85 backdrop-blur-sm"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reward-modal-title"
        className="relative max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-slate-800 bg-slate-900 p-5 shadow-2xl shadow-black/50 sm:rounded-3xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-lime-400">Back this campaign</span>
            <h3 id="reward-modal-title" className="mt-0.5 text-xl font-extrabold text-white">
              {campaign.name}
            </h3>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-400">{campaign.tagline}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-400"
            aria-label="Close reward picker"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {confirmed ? (
          <div className="py-9 text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-lime-400/30 bg-lime-400/10">
              <CheckCircle2 className="h-8 w-8 text-lime-400" aria-hidden="true" />
            </span>
            <p className="mt-4 font-display text-lg font-bold text-white">Pledge locked in.</p>
            <p className="mt-1 text-sm text-slate-400">
              {confirmed.quantity}× {confirmed.tierName} on {campaign.name}
            </p>
            <p className="mt-3 font-mono text-3xl font-black text-lime-400">{formatMoney(confirmed.total)}</p>
            <p className="mx-auto mt-3 max-w-xs text-xs leading-relaxed text-slate-500">
              This is a session-only demo reservation. No payment method, account, or shipping address was collected —
              the floor thanks you for the enthusiasm.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="btn-cyber mt-6 inline-flex items-center gap-2 bg-lime-400 px-6 py-3 text-[10px] font-extrabold text-slate-950 transition hover:bg-lime-300"
            >
              Back to the fleet
            </button>
          </div>
        ) : (
          <>
            <fieldset className="mt-5">
              <legend className="sr-only">Choose a reward tier</legend>
              <div className="space-y-3">
                {campaign.tiers.map((tier) => {
                  const stockLeft = tierRemaining(tier)
                  const soldOut = stockLeft <= 0
                  const selected = tier.id === selectedId
                  return (
                    <label
                      key={tier.id}
                      className={`relative block cursor-pointer rounded-2xl border p-4 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-lime-400/70 has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-slate-900 ${
                        selected
                          ? 'border-lime-400 bg-lime-400/[0.07]'
                          : 'border-slate-800 bg-slate-950/80 hover:border-slate-600'
                      } ${soldOut ? 'cursor-not-allowed opacity-45' : ''}`}
                    >
                      <input
                        type="radio"
                        name={`reward-tier-${campaign.id}`}
                        value={tier.id}
                        checked={selected}
                        disabled={soldOut}
                        onChange={() => {
                          setSelectedId(tier.id)
                          setQuantity(1)
                        }}
                        className="sr-only"
                      />
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-sm font-bold text-white">{tier.name}</p>
                          <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{tier.description}</p>
                        </div>
                        <p className="shrink-0 font-mono text-lg font-black text-lime-400">{formatMoney(tier.price)}</p>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div className="h-1 flex-1 overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-lime-400 to-cyan-400"
                            style={{ width: `${Math.min(100, (stockLeft / tier.stock) * 100)}%` }}
                          />
                        </div>
                        <span
                          className={`shrink-0 font-mono text-[9px] uppercase tracking-[0.14em] ${
                            soldOut ? 'text-rose-400' : 'text-slate-400'
                          }`}
                        >
                          {soldOut ? 'Sold out' : `${stockLeft} of ${tier.stock} left`}
                        </span>
                      </div>
                    </label>
                  )
                })}
              </div>
            </fieldset>

            <div className="mt-5 flex items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-950 p-3.5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">Quantity</p>
                <p className="mt-0.5 text-[11px] text-slate-500">Bounded by live tier stock.</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                  disabled={quantity <= 1}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 text-slate-300 transition hover:border-lime-400 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="w-8 text-center font-mono text-lg font-bold text-white" aria-live="polite">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((current) => Math.min(Math.max(1, remaining), current + 1))}
                  disabled={remaining <= 0 || quantity >= remaining}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 text-slate-300 transition hover:border-lime-400 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-4">
              <div>
                <p className="text-xs text-slate-400">Selected pledge</p>
                <p className="font-mono text-2xl font-black text-lime-400">{selectedTier ? formatMoney(total) : '—'}</p>
                <p className="mt-0.5 text-[10px] text-slate-500">
                  {selectedTier
                    ? `${formatMoney(selectedTier.price)} × ${effectiveQuantity} · demo reservation`
                    : 'No tier selected'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleConfirm}
                disabled={!canConfirm}
                className="btn-cyber inline-flex items-center gap-2 bg-lime-400 px-6 py-3 text-[10px] font-extrabold text-slate-950 transition hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                Confirm pledge
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
