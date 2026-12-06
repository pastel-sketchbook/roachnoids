import type {
  ActivityEntry,
  Campaign,
  CategoryFilter,
  FundingTotals,
  PledgeInput,
  PledgeReceipt,
  RewardTier,
  SortMode,
} from './types'

export interface FundingState {
  campaigns: Campaign[]
  activity: ActivityEntry[]
  pledges: PledgeReceipt[]
  sequence: number
  ambientCursor: number
}

export type FundingAction =
  | { type: 'pledge'; input: PledgeInput }
  | { type: 'ambient'; at: number }
  | { type: 'launch'; campaign: Campaign }

export interface AmbientEvent {
  backer: string
  campaignId: string
  tierId: string
  quantity: number
}

/**
 * Fixed rotation of ambient backers. The cursor walks this list, checking
 * stock as it goes, so there is no randomness in the live funding feed.
 */
export const AMBIENT_EVENTS: readonly AmbientEvent[] = [
  { backer: 'Maya “Mopline” Chen', campaignId: 'washable-r01', tierId: 'aqua-early', quantity: 1 },
  { backer: 'Dee Tergent', campaignId: 'baitable-b04', tierId: 'lure-starter', quantity: 2 },
  { backer: 'Legs Benedict', campaignId: 'antroid-a09', tierId: 'apex-solo', quantity: 1 },
  { backer: 'Cora L. Reef', campaignId: 'washable-s02', tierId: 'drain-solo', quantity: 2 },
  { backer: 'Suds Malone', campaignId: 'washable-r01', tierId: 'aqua-duo', quantity: 1 },
  { backer: 'Noam Crumb', campaignId: 'baitable-b04', tierId: 'lure-home', quantity: 1 },
  { backer: 'Hexa Pod', campaignId: 'antroid-a09', tierId: 'apex-pair', quantity: 1 },
  { backer: 'Bathsheba Bristle', campaignId: 'washable-s02', tierId: 'drain-pair', quantity: 1 },
  { backer: 'Podrick P.', campaignId: 'baitable-b04', tierId: 'lure-pro', quantity: 1 },
  { backer: 'Annie Tenna', campaignId: 'antroid-a09', tierId: 'apex-dev', quantity: 1 },
  { backer: 'Grim Bristle', campaignId: 'washable-r01', tierId: 'aqua-lab', quantity: 1 },
]

const CUSTOM_BACKERS: readonly string[] = [
  'Garage Genius',
  'Local Lab Rat',
  'Proto Pigeon',
  'Night Shift Nia',
  'Bench Test Barb',
]

export function formatMoney(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0
  return `$${safe.toLocaleString('en-US')}`
}

export function formatPercent(percent: number): string {
  const safe = Number.isFinite(percent) ? Math.round(percent * 10) / 10 : 0
  return `${Number.isInteger(safe) ? safe.toFixed(0) : safe.toFixed(1)}%`
}

export function campaignProgress(campaign: Campaign): number {
  if (campaign.goal <= 0) {
    return 0
  }
  return campaign.pledged / campaign.goal
}

export function clampedProgress(campaign: Campaign): number {
  return Math.min(1, Math.max(0, campaignProgress(campaign)))
}

export function tierRemaining(tier: RewardTier): number {
  return Math.max(0, tier.stock - tier.claimed)
}

export function minPledge(campaign: Campaign): number {
  if (campaign.tiers.length === 0) {
    return 0
  }
  return Math.min(...campaign.tiers.map((tier) => tier.price))
}

export function aggregateFunding(campaigns: readonly Campaign[]): FundingTotals {
  const raised = campaigns.reduce((total, campaign) => total + campaign.pledged, 0)
  const goal = campaigns.reduce((total, campaign) => total + campaign.goal, 0)
  const backers = campaigns.reduce((total, campaign) => total + campaign.backers, 0)
  const progress = goal > 0 ? raised / goal : 0
  const endingInDays = campaigns.length > 0 ? Math.min(...campaigns.map((campaign) => campaign.daysLeft)) : null

  return {
    raised,
    goal,
    backers,
    campaigns: campaigns.length,
    progress,
    percent: Math.round(progress * 1000) / 10,
    endingInDays,
  }
}

function byName(left: Campaign, right: Campaign): number {
  if (left.name < right.name) {
    return -1
  }
  if (left.name > right.name) {
    return 1
  }
  return 0
}

export function filterCampaigns(campaigns: readonly Campaign[], category: CategoryFilter): Campaign[] {
  if (category === 'all') {
    return [...campaigns]
  }
  if (category === 'community') {
    return campaigns.filter((campaign) => campaign.line === 'custom')
  }
  return campaigns.filter((campaign) => campaign.line === category)
}

export function sortCampaigns(campaigns: readonly Campaign[], mode: SortMode): Campaign[] {
  const sorted = [...campaigns]

  sorted.sort((left, right) => {
    switch (mode) {
      case 'funded':
        return right.pledged - left.pledged || byName(left, right)
      case 'ending':
        return left.daysLeft - right.daysLeft || byName(left, right)
      case 'newest':
        return left.launchedDaysAgo - right.launchedDaysAgo || byName(left, right)
      case 'goal':
        return campaignProgress(right) - campaignProgress(left) || byName(left, right)
      case 'pledge':
        return minPledge(left) - minPledge(right) || byName(left, right)
      default:
        return 0
    }
  })

  return sorted
}

function cloneCampaign(campaign: Campaign): Campaign {
  return {
    ...campaign,
    specs: campaign.specs.map((spec) => ({ ...spec })),
    stats: campaign.stats.map((stat) => ({ ...stat })),
    tiers: campaign.tiers.map((tier) => ({ ...tier })),
  }
}

export function createFundingState(campaigns: readonly Campaign[]): FundingState {
  return {
    campaigns: campaigns.map(cloneCampaign),
    activity: [],
    pledges: [],
    sequence: 0,
    ambientCursor: 0,
  }
}

function applyPledge(state: FundingState, input: PledgeInput): FundingState {
  const campaign = state.campaigns.find((candidate) => candidate.id === input.campaignId)
  if (!campaign) {
    return state
  }

  const tier = campaign.tiers.find((candidate) => candidate.id === input.tierId)
  if (!tier) {
    return state
  }

  const requested = Number.isFinite(input.quantity) ? Math.floor(input.quantity) : 0
  const quantity = Math.min(Math.max(0, requested), tierRemaining(tier))
  if (quantity <= 0) {
    return state
  }

  const total = tier.price * quantity
  const sequence = state.sequence + 1
  const backer = input.backer.trim() || 'Anonymous Backer'
  const nextCampaign: Campaign = {
    ...campaign,
    pledged: campaign.pledged + total,
    backers: campaign.backers + 1,
    tiers: campaign.tiers.map((candidate) =>
      candidate.id === tier.id ? { ...candidate, claimed: candidate.claimed + quantity } : candidate,
    ),
  }

  const activity: ActivityEntry = {
    id: `activity-${sequence}`,
    campaignId: campaign.id,
    campaignName: campaign.name,
    tierName: tier.name,
    backer,
    quantity,
    total,
    at: input.at,
  }

  const receipt: PledgeReceipt = {
    id: `pledge-${sequence}`,
    campaignId: campaign.id,
    campaignName: campaign.name,
    tierId: tier.id,
    tierName: tier.name,
    quantity,
    unitPrice: tier.price,
    total,
    backer,
    at: input.at,
  }

  return {
    ...state,
    campaigns: state.campaigns.map((candidate) => (candidate.id === campaign.id ? nextCampaign : candidate)),
    activity: [activity, ...state.activity].slice(0, 40),
    pledges: input.source === 'user' ? [receipt, ...state.pledges] : state.pledges,
    sequence,
  }
}

/**
 * Picks the next ambient pledge from the fixed event rotation. Sold-out
 * campaigns and tiers are skipped. If a community build exists, every third
 * tick backs the newest local concept instead.
 */
export function planAmbientPledge(state: FundingState, at: number): PledgeInput | null {
  const cursor = state.ambientCursor
  const customCampaigns = state.campaigns.filter((campaign) => campaign.custom)

  if (customCampaigns.length > 0 && cursor % 3 === 0) {
    const campaign = customCampaigns[cursor % customCampaigns.length]
    if (campaign) {
      const tier = campaign.tiers.find((candidate) => tierRemaining(candidate) > 0)
      if (tier) {
        return {
          campaignId: campaign.id,
          tierId: tier.id,
          quantity: Math.min(1 + (cursor % 2), tierRemaining(tier)),
          backer: CUSTOM_BACKERS[cursor % CUSTOM_BACKERS.length] ?? 'Local Lab Rat',
          source: 'ambient',
          at,
        }
      }
    }
  }

  for (let offset = 0; offset < AMBIENT_EVENTS.length; offset += 1) {
    const event = AMBIENT_EVENTS[(cursor + offset) % AMBIENT_EVENTS.length]
    if (!event) {
      continue
    }
    const campaign = state.campaigns.find((candidate) => candidate.id === event.campaignId)
    const tier = campaign?.tiers.find((candidate) => candidate.id === event.tierId)
    if (!tier) {
      continue
    }
    const remaining = tierRemaining(tier)
    if (remaining <= 0) {
      continue
    }
    return {
      campaignId: event.campaignId,
      tierId: event.tierId,
      quantity: Math.min(event.quantity, remaining),
      backer: event.backer,
      source: 'ambient',
      at,
    }
  }

  return null
}

export function fundingReducer(state: FundingState, action: FundingAction): FundingState {
  switch (action.type) {
    case 'pledge':
      return applyPledge(state, action.input)
    case 'ambient': {
      const plan = planAmbientPledge(state, action.at)
      const next = plan ? applyPledge(state, plan) : state
      return { ...next, ambientCursor: state.ambientCursor + 1 }
    }
    case 'launch': {
      if (state.campaigns.some((campaign) => campaign.id === action.campaign.id)) {
        return state
      }
      return { ...state, campaigns: [cloneCampaign(action.campaign), ...state.campaigns] }
    }
    default:
      return state
  }
}
