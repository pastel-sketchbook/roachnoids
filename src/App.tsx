import { useCallback, useEffect, useRef, useState } from 'react'
import { type BuilderLaunch, BuilderStudio } from '@/components/BuilderStudio'
import { CampaignBoard } from '@/components/CampaignBoard'
import { Hero } from '@/components/Hero'
import { MissionSection } from '@/components/MissionSection'
import { type CustomDeployUnit, PatrolSimulator } from '@/components/PatrolSimulator'
import { PledgesDrawer } from '@/components/PledgesDrawer'
import { RewardModal } from '@/components/RewardModal'
import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import { SpecsModal } from '@/components/SpecsModal'
import { Toast } from '@/components/Toast'
import { WowFacts } from '@/components/WowFacts'
import { useFunding } from '@/hooks/useFunding'
import { computeBuildStats, createCustomCampaign } from '@/lib/builder'
import { formatMoney } from '@/lib/funding'
import type { CategoryFilter, SortMode } from '@/lib/types'

interface ToastMessage {
  id: number
  message: string
}

function scrollToBoard(): void {
  const board = document.getElementById('campaigns')
  if (!board) {
    return
  }
  const reduced =
    typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  board.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
}

export default function App() {
  const { state, totals, pledge, launch } = useFunding()
  const [category, setCategory] = useState<CategoryFilter>('all')
  const [sort, setSort] = useState<SortMode>('funded')
  const [rewardId, setRewardId] = useState<string | null>(null)
  const [specsId, setSpecsId] = useState<string | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [highlightId, setHighlightId] = useState<string | null>(null)
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const [customUnit, setCustomUnit] = useState<CustomDeployUnit | null>(null)
  const sequenceRef = useRef(0)

  const rewardCampaign = rewardId ? (state.campaigns.find((campaign) => campaign.id === rewardId) ?? null) : null
  const specsCampaign = specsId ? (state.campaigns.find((campaign) => campaign.id === specsId) ?? null) : null
  const latestActivity = state.activity[0] ?? null

  useEffect(() => {
    if (!toast) {
      return
    }
    const timer = window.setTimeout(() => setToast(null), 6500)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    if (!highlightId) {
      return
    }
    const timer = window.setTimeout(() => setHighlightId(null), 9000)
    return () => window.clearTimeout(timer)
  }, [highlightId])

  const handleBack = useCallback((campaignId: string) => {
    setRewardId(campaignId)
  }, [])

  const handleSpecs = useCallback((campaignId: string) => {
    setSpecsId(campaignId)
  }, [])

  const handlePledge = useCallback(
    (campaignId: string, tierId: string, quantity: number) => {
      pledge(campaignId, tierId, quantity)
    },
    [pledge],
  )

  const handleLaunch = useCallback(
    (build: BuilderLaunch) => {
      const sequence = sequenceRef.current + 1
      sequenceRef.current = sequence
      const campaign = createCustomCampaign(build.config, {
        name: build.name,
        pitch: build.pitch,
        sequence,
      })
      const stats = computeBuildStats(build.config)

      launch(campaign)
      setCategory('all')
      setSort('newest')
      setHighlightId(campaign.id)
      setCustomUnit({
        name: campaign.name,
        paletteId: build.config.paletteId,
        stats,
      })
      setToast({
        id: Date.now(),
        message: `${campaign.name} is live on the board — ${formatMoney(campaign.goal)} goal, 30 days.`,
      })
      window.setTimeout(scrollToBoard, 120)
    },
    [launch],
  )

  return (
    <div className="min-h-dvh bg-slate-950">
      <a
        href="#main"
        className="sr-only z-[80] bg-lime-400 px-4 py-2 font-mono text-xs font-bold text-slate-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>

      <SiteHeader
        raised={totals.raised}
        goal={totals.goal}
        percent={totals.percent}
        pledgeCount={state.pledges.length}
        onOpenPledges={() => setDrawerOpen(true)}
      />

      <main id="main">
        <Hero totals={totals} latestActivity={latestActivity} />

        <CampaignBoard
          campaigns={state.campaigns}
          category={category}
          sort={sort}
          highlightId={highlightId}
          onCategoryChange={setCategory}
          onSortChange={setSort}
          onBack={(campaign) => handleBack(campaign.id)}
          onSpecs={(campaign) => handleSpecs(campaign.id)}
        />

        <WowFacts />

        <BuilderStudio onLaunch={handleLaunch} />

        <PatrolSimulator customUnit={customUnit} />

        <MissionSection />
      </main>

      <SiteFooter />

      {rewardCampaign ? (
        <RewardModal campaign={rewardCampaign} onClose={() => setRewardId(null)} onPledge={handlePledge} />
      ) : null}

      {specsCampaign ? <SpecsModal campaign={specsCampaign} onClose={() => setSpecsId(null)} /> : null}

      {drawerOpen ? <PledgesDrawer pledges={state.pledges} onClose={() => setDrawerOpen(false)} /> : null}

      {toast ? <Toast key={toast.id} message={toast.message} onDismiss={() => setToast(null)} /> : null}
    </div>
  )
}
