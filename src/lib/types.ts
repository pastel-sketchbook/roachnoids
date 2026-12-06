export type RobotLine = 'washable' | 'baitable' | 'antroid' | 'custom'

export type CategoryFilter = 'all' | 'washable' | 'baitable' | 'antroid' | 'community'

export type SortMode = 'funded' | 'ending' | 'newest' | 'goal' | 'pledge'

export type PaletteId = 'lime' | 'aqua' | 'emerald' | 'amber' | 'violet' | 'rose'

export type DoctrineId = 'washable' | 'baitable' | 'antroid' | 'crawler'

export type LocomotionId = 'treads' | 'hex' | 'magnetic' | 'hover'

export type ToolId = 'cryo' | 'zapper' | 'seal' | 'vortex'

export type SensorId = 'pheromone' | 'thermal' | 'malt' | 'sonar'

export interface Palette {
  id: PaletteId
  label: string
  primary: string
  accent: string
  shell: string
}

export interface BuildStats {
  speed: number
  stealth: number
  power: number
  autonomy: number
}

export interface BuildConfig {
  doctrine: DoctrineId
  locomotion: LocomotionId
  tool: ToolId
  sensor: SensorId
  paletteId: PaletteId
}

export interface CampaignSpec {
  label: string
  value: string
}

export interface CampaignStat {
  label: string
  value: number
}

export interface RewardTier {
  id: string
  name: string
  price: number
  description: string
  stock: number
  claimed: number
}

export type CampaignArt =
  | { kind: 'image'; src: string; alt: string }
  | { kind: 'schematic'; paletteId: PaletteId; variant: DoctrineId }

export interface Campaign {
  id: string
  name: string
  line: RobotLine
  badge: string
  tagline: string
  pitch: string
  art: CampaignArt
  goal: number
  pledged: number
  backers: number
  daysLeft: number
  launchedDaysAgo: number
  specs: CampaignSpec[]
  stats: CampaignStat[]
  tiers: RewardTier[]
  custom?: boolean
}

export type PledgeSource = 'user' | 'ambient'

export interface PledgeInput {
  campaignId: string
  tierId: string
  quantity: number
  backer: string
  source: PledgeSource
  at: number
}

export interface PledgeReceipt {
  id: string
  campaignId: string
  campaignName: string
  tierId: string
  tierName: string
  quantity: number
  unitPrice: number
  total: number
  backer: string
  at: number
}

export interface ActivityEntry {
  id: string
  campaignId: string
  campaignName: string
  tierName: string
  backer: string
  quantity: number
  total: number
  at: number
}

export interface FundingTotals {
  raised: number
  goal: number
  backers: number
  campaigns: number
  progress: number
  percent: number
  endingInDays: number | null
}

export interface Fact {
  id: string
  metric: string
  metricLabel: string
  headline: string
  detail: string
  pun: string
  source: string
  accent: 'lime' | 'cyan' | 'emerald' | 'amber' | 'violet' | 'rose'
  icon: 'history' | 'gauge' | 'timer' | 'droplets' | 'footprints' | 'layers'
}
