import { describe, expect, test } from 'bun:test'
import { seedCampaigns } from '../data/campaigns'
import { createCustomCampaign, DEFAULT_BUILD_CONFIG } from './builder'
import {
  AMBIENT_EVENTS,
  aggregateFunding,
  createFundingState,
  filterCampaigns,
  formatMoney,
  formatPercent,
  fundingReducer,
  minPledge,
  planAmbientPledge,
  sortCampaigns,
  tierRemaining,
} from './funding'
import type { Campaign } from './types'

const baseState = () => createFundingState(seedCampaigns)

describe('funding aggregates', () => {
  test('seed totals match the global meter and stay derived', () => {
    const totals = aggregateFunding(seedCampaigns)
    expect(totals.raised).toBe(418920)
    expect(totals.goal).toBe(500000)
    expect(totals.backers).toBe(2847)
    expect(totals.campaigns).toBe(4)
    expect(totals.percent).toBe(83.8)
    expect(totals.endingInDays).toBe(18)
  })

  test('empty funding is safe', () => {
    expect(aggregateFunding([])).toEqual({
      raised: 0,
      goal: 0,
      backers: 0,
      campaigns: 0,
      progress: 0,
      percent: 0,
      endingInDays: null,
    })
  })

  test('money and percent formatting is whole-dollar and calm', () => {
    expect(formatMoney(418920)).toBe('$418,920')
    expect(formatMoney(0)).toBe('$0')
    expect(formatMoney(Number.NaN)).toBe('$0')
    expect(formatPercent(83.784)).toBe('83.8%')
    expect(formatPercent(100)).toBe('100%')
    expect(formatPercent(Number.NaN)).toBe('0%')
  })

  test('min pledge and stock guards are derived', () => {
    const aqua = seedCampaigns[0]
    if (!aqua) {
      throw new Error('missing campaign')
    }
    expect(minPledge(aqua)).toBe(119)
    const firstTier = aqua.tiers[0]
    if (!firstTier) {
      throw new Error('missing tier')
    }
    expect(tierRemaining(firstTier)).toBe(40)
  })
})

describe('campaign filters and sorts', () => {
  test('filter categories are exclusive and do not mutate input', () => {
    const order = seedCampaigns.map((campaign) => campaign.id)
    expect(filterCampaigns(seedCampaigns, 'all').map((campaign) => campaign.id)).toEqual(order)
    expect(filterCampaigns(seedCampaigns, 'washable').map((campaign) => campaign.id)).toEqual([
      'washable-r01',
      'washable-s02',
    ])
    expect(filterCampaigns(seedCampaigns, 'baitable')).toHaveLength(1)
    expect(filterCampaigns(seedCampaigns, 'antroid')).toHaveLength(1)
    expect(filterCampaigns(seedCampaigns, 'community')).toHaveLength(0)
    expect(seedCampaigns.map((campaign) => campaign.id)).toEqual(order)
  })

  test('sort modes produce the expected order', () => {
    expect(sortCampaigns(seedCampaigns, 'funded').map((campaign) => campaign.id)).toEqual([
      'washable-r01',
      'baitable-b04',
      'antroid-a09',
      'washable-s02',
    ])
    expect(sortCampaigns(seedCampaigns, 'ending').map((campaign) => campaign.id)).toEqual([
      'washable-r01',
      'antroid-a09',
      'baitable-b04',
      'washable-s02',
    ])
    expect(sortCampaigns(seedCampaigns, 'newest').map((campaign) => campaign.id)).toEqual([
      'washable-s02',
      'washable-r01',
      'antroid-a09',
      'baitable-b04',
    ])
    expect(sortCampaigns(seedCampaigns, 'goal').map((campaign) => campaign.id)).toEqual([
      'washable-r01',
      'antroid-a09',
      'baitable-b04',
      'washable-s02',
    ])
    expect(sortCampaigns(seedCampaigns, 'pledge').map((campaign) => campaign.id)).toEqual([
      'baitable-b04',
      'washable-s02',
      'washable-r01',
      'antroid-a09',
    ])
  })
})

describe('pledge reducer', () => {
  test('a pledge moves money, backers, stock, and the ledger once', () => {
    const state = baseState()
    const next = fundingReducer(state, {
      type: 'pledge',
      input: {
        campaignId: 'washable-r01',
        tierId: 'aqua-early',
        quantity: 2,
        backer: 'Test Operator',
        source: 'user',
        at: 1000,
      },
    })

    const campaign = next.campaigns.find((candidate) => candidate.id === 'washable-r01')
    expect(campaign?.pledged).toBe(164438)
    expect(campaign?.backers).toBe(1121)
    expect(campaign?.tiers.find((tier) => tier.id === 'aqua-early')?.claimed).toBe(2)
    expect(next.pledges).toHaveLength(1)
    expect(next.pledges[0]?.total).toBe(238)
    expect(next.activity[0]?.backer).toBe('Test Operator')
    expect(next.sequence).toBe(1)

    const seed = seedCampaigns[0]
    expect(seed?.pledged).toBe(164200)
    expect(seed?.tiers[0]?.claimed).toBe(0)
  })

  test('quantity is clamped to remaining stock and cannot go negative', () => {
    const state = baseState()
    const soldOutTier = state.campaigns
      .find((campaign) => campaign.id === 'washable-r01')
      ?.tiers.find((tier) => tier.id === 'aqua-early')
    if (!soldOutTier) {
      throw new Error('missing tier')
    }

    const first = fundingReducer(state, {
      type: 'pledge',
      input: {
        campaignId: 'washable-r01',
        tierId: 'aqua-early',
        quantity: 999,
        backer: 'Bulk Buyer',
        source: 'user',
        at: 2000,
      },
    })
    const tierAfter = first.campaigns
      .find((campaign) => campaign.id === 'washable-r01')
      ?.tiers.find((tier) => tier.id === 'aqua-early')
    expect(tierAfter?.claimed).toBe(40)
    if (!tierAfter) {
      throw new Error('missing tier after pledge')
    }
    expect(tierRemaining(tierAfter)).toBe(0)

    const second = fundingReducer(first, {
      type: 'pledge',
      input: {
        campaignId: 'washable-r01',
        tierId: 'aqua-early',
        quantity: 1,
        backer: 'Too Late',
        source: 'user',
        at: 3000,
      },
    })
    expect(second).toBe(first)

    const invalid = fundingReducer(first, {
      type: 'pledge',
      input: {
        campaignId: 'washable-r01',
        tierId: 'aqua-early',
        quantity: -5,
        backer: 'Negative',
        source: 'user',
        at: 4000,
      },
    })
    expect(invalid).toBe(first)
  })

  test('unknown campaigns, tiers, and blank backers are handled', () => {
    const state = baseState()
    const missing = fundingReducer(state, {
      type: 'pledge',
      input: {
        campaignId: 'nope',
        tierId: 'nope',
        quantity: 1,
        backer: 'Nobody',
        source: 'user',
        at: 1,
      },
    })
    expect(missing).toBe(state)

    const blank = fundingReducer(state, {
      type: 'pledge',
      input: {
        campaignId: 'baitable-b04',
        tierId: 'lure-starter',
        quantity: 1,
        backer: '   ',
        source: 'user',
        at: 2,
      },
    })
    expect(blank.activity[0]?.backer).toBe('Anonymous Backer')
  })

  test('launching adds one campaign and ignores duplicate ids', () => {
    const state = baseState()
    const custom = createCustomCampaign(DEFAULT_BUILD_CONFIG, {
      name: 'Floor General',
      pitch: 'Keeps the crumbs honest.',
      sequence: 1,
    })
    const launched = fundingReducer(state, { type: 'launch', campaign: custom })
    expect(launched.campaigns[0]?.id).toBe('custom-1')
    expect(launched.campaigns).toHaveLength(5)
    expect(launched.pledges).toHaveLength(0)

    const duplicate = fundingReducer(launched, { type: 'launch', campaign: custom })
    expect(duplicate).toBe(launched)
  })
})

describe('ambient pledges', () => {
  test('the fixed event list is valid against seed campaigns', () => {
    for (const event of AMBIENT_EVENTS) {
      const campaign = seedCampaigns.find((candidate) => candidate.id === event.campaignId)
      expect(campaign).toBeDefined()
      expect(campaign?.tiers.some((tier) => tier.id === event.tierId)).toBe(true)
      expect(event.quantity).toBeGreaterThan(0)
    }
  })

  test('same state and tick produce the same ambient pledge', () => {
    const left = fundingReducer(baseState(), { type: 'ambient', at: 5000 })
    const right = fundingReducer(baseState(), { type: 'ambient', at: 5000 })
    expect(left).toEqual(right)
    expect(left.activity).toHaveLength(1)
    expect(left.ambientCursor).toBe(1)
    expect(left.sequence).toBe(1)
  })

  test('sold-out events are skipped deterministically', () => {
    const state = baseState()
    const soldOut: Campaign[] = state.campaigns.map((campaign) =>
      campaign.id === 'washable-r01'
        ? {
            ...campaign,
            tiers: campaign.tiers.map((tier) => (tier.id === 'aqua-early' ? { ...tier, claimed: tier.stock } : tier)),
          }
        : campaign,
    )
    const withSoldOut = { ...state, campaigns: soldOut }
    const plan = planAmbientPledge(withSoldOut, 9000)
    expect(plan?.campaignId).toBe('baitable-b04')
    expect(plan?.tierId).toBe('lure-starter')
  })

  test('the cursor advances even when the floor is fully reserved', () => {
    const state = baseState()
    const fullyReserved: Campaign[] = state.campaigns.map((campaign) => ({
      ...campaign,
      tiers: campaign.tiers.map((tier) => ({ ...tier, claimed: tier.stock })),
    }))
    const next = fundingReducer({ ...state, campaigns: fullyReserved }, { type: 'ambient', at: 1000 })
    expect(next.activity).toHaveLength(0)
    expect(next.ambientCursor).toBe(1)
    expect(next.sequence).toBe(0)
  })

  test('community builds get ambient backers on the fixed cadence', () => {
    const custom = createCustomCampaign(DEFAULT_BUILD_CONFIG, {
      name: 'Floor General',
      pitch: '',
      sequence: 1,
    })
    const launched = fundingReducer(baseState(), { type: 'launch', campaign: custom })
    const plan = planAmbientPledge(launched, 1200)
    expect(plan?.campaignId).toBe('custom-1')
    expect(plan?.source).toBe('ambient')

    const next = fundingReducer(launched, { type: 'ambient', at: 1200 })
    const campaign = next.campaigns.find((candidate) => candidate.id === 'custom-1')
    expect(campaign?.backers).toBe(1)
    expect(campaign?.pledged).toBeGreaterThan(0)
    expect(next.pledges).toHaveLength(0)
    expect(next.activity).toHaveLength(1)
  })
})
