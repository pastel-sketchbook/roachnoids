import { Cpu, SlidersHorizontal } from 'lucide-react'
import { filterCampaigns, sortCampaigns } from '@/lib/funding'
import type { Campaign, CategoryFilter, SortMode } from '@/lib/types'
import { CampaignCard } from './CampaignCard'

interface CampaignBoardProps {
  campaigns: Campaign[]
  category: CategoryFilter
  sort: SortMode
  highlightId: string | null
  onCategoryChange: (category: CategoryFilter) => void
  onSortChange: (sort: SortMode) => void
  onBack: (campaign: Campaign) => void
  onSpecs: (campaign: Campaign) => void
}

const CATEGORIES: readonly { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'All units' },
  { id: 'washable', label: 'Washable' },
  { id: 'baitable', label: 'Baitable' },
  { id: 'antroid', label: 'Antroids' },
  { id: 'community', label: 'Community' },
]

const SORTS: readonly { id: SortMode; label: string }[] = [
  { id: 'funded', label: 'Most funded' },
  { id: 'ending', label: 'Ending soon' },
  { id: 'newest', label: 'Newest' },
  { id: 'goal', label: 'Closest to goal' },
  { id: 'pledge', label: 'Lowest pledge' },
]

export function CampaignBoard({
  campaigns,
  category,
  sort,
  highlightId,
  onCategoryChange,
  onSortChange,
  onBack,
  onSpecs,
}: CampaignBoardProps) {
  const visible = sortCampaigns(filterCampaigns(campaigns, category), sort)
  const countFor = (id: CategoryFilter) => {
    if (id === 'all') {
      return campaigns.length
    }
    if (id === 'community') {
      return campaigns.filter((campaign) => campaign.line === 'custom').length
    }
    return campaigns.filter((campaign) => campaign.line === id).length
  }

  return (
    <section id="campaigns" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-lime-400">
              Active crowdfunding campaigns
            </span>
            <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Choose your anti-roach hardware
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Back any unit to unlock Batch 1 hardware, or pitch your own in the Custom Lab below. Every card, meter,
              and pledge drawer reads from the same funding reducer.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-800 bg-slate-900 p-1.5">
              {CATEGORIES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={category === item.id}
                  onClick={() => onCategoryChange(item.id)}
                  className={`btn-cyber-ghost px-3 py-1.5 text-[10px] font-bold transition ${
                    category === item.id
                      ? 'bg-lime-400 text-slate-950'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {item.label}
                  <span
                    className={`ml-1.5 font-mono text-[9px] ${
                      category === item.id ? 'text-slate-800' : 'text-slate-500'
                    }`}
                  >
                    {countFor(item.id)}
                  </span>
                </button>
              ))}
            </div>

            <label className="relative inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 focus-within:border-lime-400">
              <SlidersHorizontal className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span className="sr-only">Sort campaigns</span>
              <select
                value={sort}
                onChange={(event) => onSortChange(event.target.value as SortMode)}
                className="bg-transparent pr-1 text-xs font-semibold text-slate-200 outline-none"
              >
                {SORTS.map((item) => (
                  <option key={item.id} value={item.id} className="bg-slate-900 text-slate-100">
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-900/50 p-10 text-center">
            <Cpu className="mx-auto h-10 w-10 text-cyan-400" aria-hidden="true" />
            <p className="mt-4 text-base font-bold text-white">
              {category === 'community' ? 'No community builds yet.' : 'No units in this category yet.'}
            </p>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-400">
              Use the Imagine &amp; Build studio to launch a concept onto the live board. Your build appears here with
              its own campaign goal, tiers, and blueprint.
            </p>
            <a
              href="#builder"
              className="btn-cyber mt-5 inline-flex items-center gap-2 bg-lime-400 px-5 py-2.5 text-[10px] font-extrabold text-slate-950 transition hover:bg-lime-300"
            >
              Open the build studio
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {visible.map((campaign) => (
              <CampaignCard
                key={campaign.id}
                campaign={campaign}
                highlighted={campaign.id === highlightId}
                onBack={onBack}
                onSpecs={onSpecs}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
