import { hashString } from './rng'
import type { BuildConfig, BuildStats, Campaign, DoctrineId, LocomotionId, RewardTier, SensorId, ToolId } from './types'

export interface BuildPart<T extends string> {
  id: T
  label: string
  code: string
  description: string
  cost: number
  boosts: Partial<BuildStats>
}

export interface DoctrinePart extends BuildPart<DoctrineId> {
  prefix: string
  badge: string
}

export const DOCTRINES: readonly DoctrinePart[] = [
  {
    id: 'washable',
    label: 'Washable Roachnoid',
    code: 'Hydro',
    prefix: 'Hydro',
    badge: 'WASHABLE ROACHNOID',
    description: 'Rinse-safe chassis with a sealed catch bay.',
    cost: 119,
    boosts: { speed: 18, stealth: 22, power: 20, autonomy: 30 },
  },
  {
    id: 'baitable',
    label: 'Baitable Noid',
    code: 'Lure',
    prefix: 'Lure',
    badge: 'BAITABLE NOID',
    description: 'Pheromone pod chassis that lets the room come to it.',
    cost: 89,
    boosts: { speed: 6, stealth: 32, power: 14, autonomy: 36 },
  },
  {
    id: 'antroid',
    label: 'Killer Antroid',
    code: 'Apex',
    prefix: 'Apex',
    badge: 'KILLER ANTROID',
    description: 'Low-profile carbon hunter built for crevice work.',
    cost: 149,
    boosts: { speed: 36, stealth: 20, power: 32, autonomy: 8 },
  },
  {
    id: 'crawler',
    label: 'Wall-Climbing Drain Crawler',
    code: 'Drain',
    prefix: 'Drain',
    badge: 'DRAIN CRAWLER',
    description: 'Amphibious drain crawler with wall-cling treads.',
    cost: 135,
    boosts: { speed: 22, stealth: 16, power: 26, autonomy: 18 },
  },
]

export const LOCOMOTIONS: readonly BuildPart<LocomotionId>[] = [
  {
    id: 'treads',
    label: 'Silicone Treads',
    code: 'TRD',
    description: 'Wet-tile grip for sinks, thresholds, and spills.',
    cost: 18,
    boosts: { speed: 16, stealth: 8, power: 6, autonomy: 10 },
  },
  {
    id: 'hex',
    label: 'Six-Leg Micro Gait',
    code: 'HEX',
    description: 'Carbon legs for tight, uneven appliance gaps.',
    cost: 34,
    boosts: { speed: 28, stealth: 10, power: 4, autonomy: 2 },
  },
  {
    id: 'magnetic',
    label: 'Magnetic Rail Grip',
    code: 'MAG',
    description: 'Sticks to steel appliance skirts and drain grates.',
    cost: 26,
    boosts: { speed: 18, stealth: 6, power: 10, autonomy: 14 },
  },
  {
    id: 'hover',
    label: 'Quiet Hover Skirt',
    code: 'HOV',
    description: 'Low-air cushion for silent open-floor sweeps.',
    cost: 42,
    boosts: { speed: 20, stealth: 18, power: 8, autonomy: -6 },
  },
]

export const TOOLS: readonly BuildPart<ToolId>[] = [
  {
    id: 'cryo',
    label: 'CO₂ Cryo-Freeze Burst',
    code: 'Cryo',
    description: 'Seals the target in a cold snap with zero chemical residue.',
    cost: 35,
    boosts: { power: 30, stealth: 2, autonomy: -4 },
  },
  {
    id: 'zapper',
    label: 'Precision Micro-Zapper',
    code: 'Zap',
    description: 'A 4 mm micro-arc pulse with a pet-safe safety cone.',
    cost: 20,
    boosts: { power: 24, speed: 4 },
  },
  {
    id: 'seal',
    label: 'Auto-Seal Rinse Chamber',
    code: 'Seal',
    description: 'Catch, seal, and stack the cartridge for dishwasher day.',
    cost: 15,
    boosts: { power: 16, stealth: 8, autonomy: 6 },
  },
  {
    id: 'vortex',
    label: 'High-Torque Vortex Intake',
    code: 'Vortex',
    description: 'Sucks up crumbs, dust, and intruders in one pass.',
    cost: 28,
    boosts: { power: 26, speed: 2, autonomy: -2 },
  },
]

export const SENSORS: readonly BuildPart<SensorId>[] = [
  {
    id: 'pheromone',
    label: 'Aggregation Pheromone',
    code: 'P',
    description: 'Species-specific lure that turns the floor into a runway.',
    cost: 14,
    boosts: { stealth: 16, autonomy: 8, power: 2 },
  },
  {
    id: 'thermal',
    label: '120fps Thermal + IR',
    code: 'X',
    description: 'Thermal silhouettes and IR edge maps at 120 frames per second.',
    cost: 22,
    boosts: { stealth: 10, power: 10, autonomy: 4 },
  },
  {
    id: 'malt',
    label: 'Malt & Sugar Micro-Mist',
    code: 'M',
    description: 'A tiny pastry-scented decoy with a very short guest list.',
    cost: 10,
    boosts: { stealth: 8, autonomy: 2 },
  },
  {
    id: 'sonar',
    label: 'Crack-Echo Sonar',
    code: 'S',
    description: 'Maps under-cabinet voids by bouncing sound off the dark.',
    cost: 18,
    boosts: { stealth: 12, power: 8, autonomy: 6 },
  },
]

export const DEFAULT_BUILD_CONFIG: BuildConfig = {
  doctrine: 'washable',
  locomotion: 'treads',
  tool: 'zapper',
  sensor: 'thermal',
  paletteId: 'lime',
}

const BASE_STATS: BuildStats = {
  speed: 30,
  stealth: 30,
  power: 30,
  autonomy: 30,
}

const SENSOR_SERIES: Record<SensorId, string> = {
  pheromone: 'P',
  thermal: 'X',
  malt: 'M',
  sonar: 'S',
}

function clampStat(value: number): number {
  return Math.min(100, Math.max(5, Math.round(value)))
}

function findPart<T extends string>(parts: readonly BuildPart<T>[], id: T): BuildPart<T> {
  const found = parts.find((part) => part.id === id)
  if (found) {
    return found
  }
  const fallback = parts[0]
  if (!fallback) {
    throw new Error(`Missing build part catalog for ${id}`)
  }
  return fallback
}

export function getDoctrine(id: DoctrineId): DoctrinePart {
  const found = DOCTRINES.find((doctrine) => doctrine.id === id)
  if (found) {
    return found
  }
  const fallback = DOCTRINES[0]
  if (!fallback) {
    throw new Error('Doctrine catalog is empty')
  }
  return fallback
}

export function getLocomotion(id: LocomotionId): BuildPart<LocomotionId> {
  return findPart(LOCOMOTIONS, id)
}

export function getTool(id: ToolId): BuildPart<ToolId> {
  return findPart(TOOLS, id)
}

export function getSensor(id: SensorId): BuildPart<SensorId> {
  return findPart(SENSORS, id)
}

export function computeBuildStats(config: BuildConfig): BuildStats {
  const parts = [
    getDoctrine(config.doctrine),
    getLocomotion(config.locomotion),
    getTool(config.tool),
    getSensor(config.sensor),
  ]

  const stats: BuildStats = { ...BASE_STATS }
  for (const part of parts) {
    stats.speed += part.boosts.speed ?? 0
    stats.stealth += part.boosts.stealth ?? 0
    stats.power += part.boosts.power ?? 0
    stats.autonomy += part.boosts.autonomy ?? 0
  }

  return {
    speed: clampStat(stats.speed),
    stealth: clampStat(stats.stealth),
    power: clampStat(stats.power),
    autonomy: clampStat(stats.autonomy),
  }
}

export function computeUnitPrice(config: BuildConfig): number {
  return (
    getDoctrine(config.doctrine).cost +
    getLocomotion(config.locomotion).cost +
    getTool(config.tool).cost +
    getSensor(config.sensor).cost
  )
}

export function computeCampaignGoal(unitPrice: number): number {
  return Math.max(5000, Math.ceil((unitPrice * 300) / 500) * 500)
}

export function computeRuntimeHours(config: BuildConfig): number {
  return Math.max(6, Math.round(computeBuildStats(config).autonomy / 5))
}

function roundToFive(value: number): number {
  return Math.round(value / 5) * 5
}

export function createRewardTiers(config: BuildConfig, name: string): RewardTier[] {
  const unitPrice = computeUnitPrice(config)
  const duoPrice = Math.max(unitPrice + 5, roundToFive(unitPrice * 2 * 0.92))
  const labPrice = Math.max(duoPrice + 5, roundToFive(unitPrice * 4 * 0.85))

  return [
    {
      id: 'solo',
      name: 'Solo Unit',
      price: unitPrice,
      description: `1x ${name} + magnetic calibration dock`,
      stock: 40,
      claimed: 0,
    },
    {
      id: 'duo',
      name: 'Duo Dock Pack',
      price: duoPrice,
      description: `2x ${name} + spare catch cartridges`,
      stock: 20,
      claimed: 0,
    },
    {
      id: 'lab',
      name: 'Open Lab 4-Pack',
      price: labPrice,
      description: `4x ${name} + open firmware cable`,
      stock: 8,
      claimed: 0,
    },
  ]
}

export function generateCodename(config: BuildConfig, salt = ''): string {
  const doctrine = getDoctrine(config.doctrine)
  const tool = getTool(config.tool)
  const hash = hashString(
    `${config.doctrine}:${config.locomotion}:${config.tool}:${config.sensor}:${config.paletteId}:${salt}`,
  )
  const series = SENSOR_SERIES[config.sensor]
  const model = (hash % 90) + 10
  return `${doctrine.prefix}${tool.code} ${series}-${model}`
}

export function generatePitch(config: BuildConfig): string {
  const doctrine = getDoctrine(config.doctrine)
  const locomotion = getLocomotion(config.locomotion)
  const tool = getTool(config.tool)
  const sensor = getSensor(config.sensor)
  const pitch = `${doctrine.label} pairing ${tool.label.toLowerCase()}, ${sensor.label.toLowerCase()}, and ${locomotion.label.toLowerCase()} for a cleaner floor with zero sprays.`
  return pitch.length > 180 ? `${pitch.slice(0, 177).trimEnd()}...` : pitch
}

export interface CustomCampaignCopy {
  name: string
  pitch: string
  sequence: number
}

export function createCustomCampaign(config: BuildConfig, copy: CustomCampaignCopy): Campaign {
  const name = copy.name.trim().slice(0, 36) || generateCodename(config)
  const pitch = copy.pitch.trim().slice(0, 180) || generatePitch(config)
  const doctrine = getDoctrine(config.doctrine)
  const locomotion = getLocomotion(config.locomotion)
  const tool = getTool(config.tool)
  const sensor = getSensor(config.sensor)
  const stats = computeBuildStats(config)
  const unitPrice = computeUnitPrice(config)

  return {
    id: `custom-${copy.sequence}`,
    name,
    line: 'custom',
    badge: 'COMMUNITY BUILD',
    tagline: pitch,
    pitch,
    art: {
      kind: 'schematic',
      paletteId: config.paletteId,
      variant: config.doctrine,
    },
    goal: computeCampaignGoal(unitPrice),
    pledged: 0,
    backers: 0,
    daysLeft: 30,
    launchedDaysAgo: 0,
    specs: [
      { label: 'Chassis', value: doctrine.label },
      { label: 'Locomotion', value: locomotion.label },
      { label: 'Neutralizer', value: tool.label },
      { label: 'Bait / Targeting', value: sensor.label },
      { label: 'Origin', value: 'Community Lab Launch' },
    ],
    stats: [
      { label: 'Mobility', value: stats.speed },
      { label: 'Stealth', value: stats.stealth },
      { label: 'Power', value: stats.power },
      { label: 'Endurance', value: stats.autonomy },
    ],
    tiers: createRewardTiers(config, name),
    custom: true,
  }
}

export interface SimProfile {
  speed: number
  sensorRange: number
  catchRadius: number
}

export function buildSimProfile(stats: BuildStats): SimProfile {
  return {
    speed: 0.16 + (stats.speed / 100) * 0.28,
    sensorRange: 0.18 + (stats.power / 100) * 0.22,
    catchRadius: 0.03 + (stats.stealth / 100) * 0.016,
  }
}
