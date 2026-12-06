import { useCallback, useEffect, useMemo, useReducer } from 'react'
import { seedCampaigns } from '../data/campaigns'
import { aggregateFunding, createFundingState, type FundingState, fundingReducer } from '../lib/funding'
import type { Campaign } from '../lib/types'

export interface UseFundingResult {
  state: FundingState
  totals: ReturnType<typeof aggregateFunding>
  pledge: (campaignId: string, tierId: string, quantity: number) => void
  launch: (campaign: Campaign) => void
}

/**
 * Owns the funding reducer and schedules deterministic ambient backers.
 * The first ambient pledge lands quickly so the live feed wakes up, then the
 * cadence settles at roughly one every eight seconds.
 */
export function useFunding(initialCampaigns: readonly Campaign[] = seedCampaigns): UseFundingResult {
  const [state, dispatch] = useReducer(fundingReducer, initialCampaigns, createFundingState)

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    const tick = () => {
      if (!document.hidden) {
        dispatch({ type: 'ambient', at: Date.now() })
      }
    }

    const first = window.setTimeout(tick, 2400)
    const interval = window.setInterval(tick, 8000)

    return () => {
      window.clearTimeout(first)
      window.clearInterval(interval)
    }
  }, [])

  const totals = useMemo(() => aggregateFunding(state.campaigns), [state.campaigns])

  const pledge = useCallback((campaignId: string, tierId: string, quantity: number) => {
    dispatch({
      type: 'pledge',
      input: {
        campaignId,
        tierId,
        quantity,
        backer: 'You',
        source: 'user',
        at: Date.now(),
      },
    })
  }, [])

  const launch = useCallback((campaign: Campaign) => {
    dispatch({ type: 'launch', campaign })
  }, [])

  return { state, totals, pledge, launch }
}
