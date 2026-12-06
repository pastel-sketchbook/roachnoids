import { describe, expect, test } from 'bun:test'
import {
  buildSimProfile,
  computeBuildStats,
  computeCampaignGoal,
  computeRuntimeHours,
  computeUnitPrice,
  createCustomCampaign,
  createRewardTiers,
  DEFAULT_BUILD_CONFIG,
  DOCTRINES,
  generateCodename,
  generatePitch,
  LOCOMOTIONS,
  SENSORS,
  TOOLS,
} from './builder'
import type { BuildConfig } from './types'

function configWith(overrides: Partial<BuildConfig>): BuildConfig {
  return { ...DEFAULT_BUILD_CONFIG, ...overrides }
}

describe('builder stats and pricing', () => {
  test('default build has a coherent, marketable price', () => {
    expect(computeUnitPrice(DEFAULT_BUILD_CONFIG)).toBe(179)
    expect(computeCampaignGoal(179)).toBe(54000)
    expect(computeRuntimeHours(DEFAULT_BUILD_CONFIG)).toBe(15)
  })

  test('all part combinations clamp into the 5-100 band', () => {
    for (const doctrine of DOCTRINES) {
      for (const locomotion of LOCOMOTIONS) {
        for (const tool of TOOLS) {
          for (const sensor of SENSORS) {
            const stats = computeBuildStats({
              doctrine: doctrine.id,
              locomotion: locomotion.id,
              tool: tool.id,
              sensor: sensor.id,
              paletteId: 'lime',
            })
            for (const value of Object.values(stats)) {
              expect(value).toBeGreaterThanOrEqual(5)
              expect(value).toBeLessThanOrEqual(100)
              expect(Number.isInteger(value)).toBe(true)
            }
          }
        }
      }
    }
  })

  test('goal math rounds up to a clean 500-dollar milestone', () => {
    for (const price of [149, 179, 226, 389]) {
      const goal = computeCampaignGoal(price)
      expect(goal % 500).toBe(0)
      expect(goal).toBeGreaterThanOrEqual(price * 300)
      expect(goal - price * 300).toBeLessThan(500)
    }
    expect(computeCampaignGoal(1)).toBe(5000)
  })

  test('build tiers are ordered, stock-sane, and cheaper per unit as they grow', () => {
    const tiers = createRewardTiers(DEFAULT_BUILD_CONFIG, 'Floor General')
    expect(tiers).toHaveLength(3)
    expect(tiers.map((tier) => tier.id)).toEqual(['solo', 'duo', 'lab'])
    expect(tiers[0]?.price).toBeLessThan(tiers[1]?.price ?? 0)
    expect(tiers[1]?.price).toBeLessThan(tiers[2]?.price ?? 0)

    const units = [1, 2, 4] as const
    const perUnit = tiers.map((tier, index) => tier.price / (units[index] ?? 1))
    expect(perUnit[1] ?? 0).toBeLessThan(perUnit[0] ?? 0)
    expect(perUnit[2] ?? 0).toBeLessThan(perUnit[1] ?? 0)
    for (const tier of tiers) {
      expect(tier.stock).toBeGreaterThan(0)
      expect(tier.claimed).toBe(0)
      expect(tier.description.length).toBeGreaterThan(10)
    }
  })

  test('codename and pitch generation is deterministic and self-describing', () => {
    const name = generateCodename(DEFAULT_BUILD_CONFIG)
    expect(name).toBe(generateCodename(DEFAULT_BUILD_CONFIG))
    expect(name).toContain('Hydro')
    expect(name).toContain('Zap')
    expect(name).toContain('X-')
    expect(name.length).toBeLessThanOrEqual(36)
    expect(generateCodename(DEFAULT_BUILD_CONFIG, 'salt')).not.toBe(name)

    const pitch = generatePitch(DEFAULT_BUILD_CONFIG)
    expect(pitch).toBe(generatePitch(DEFAULT_BUILD_CONFIG))
    expect(pitch.length).toBeGreaterThan(40)
    expect(pitch.length).toBeLessThanOrEqual(180)
    expect(pitch.toLowerCase()).toContain('zero sprays')
  })

  test('custom campaigns mirror the studio config exactly', () => {
    const config = configWith({
      doctrine: 'antroid',
      locomotion: 'hex',
      tool: 'cryo',
      sensor: 'thermal',
      paletteId: 'amber',
    })
    const name = generateCodename(config)
    const campaign = createCustomCampaign(config, {
      name,
      pitch: 'A cold-blooded crevice specialist.',
      sequence: 7,
    })
    const stats = computeBuildStats(config)
    const tiers = createRewardTiers(config, name)

    expect(campaign.id).toBe('custom-7')
    expect(campaign.line).toBe('custom')
    expect(campaign.custom).toBe(true)
    expect(campaign.name).toBe(name)
    expect(campaign.tagline).toBe('A cold-blooded crevice specialist.')
    expect(campaign.goal).toBe(computeCampaignGoal(computeUnitPrice(config)))
    expect(campaign.pledged).toBe(0)
    expect(campaign.backers).toBe(0)
    expect(campaign.daysLeft).toBe(30)
    expect(campaign.launchedDaysAgo).toBe(0)
    expect(campaign.tiers).toEqual(tiers)
    expect(campaign.stats).toEqual([
      { label: 'Mobility', value: stats.speed },
      { label: 'Stealth', value: stats.stealth },
      { label: 'Power', value: stats.power },
      { label: 'Endurance', value: stats.autonomy },
    ])
    expect(campaign.art).toEqual({
      kind: 'schematic',
      paletteId: 'amber',
      variant: 'antroid',
    })
    expect(campaign.specs.map((spec) => spec.value)).toContain('CO₂ Cryo-Freeze Burst')
    expect(campaign.specs.map((spec) => spec.value)).toContain('120fps Thermal + IR')
  })

  test('blank custom copy falls back to deterministic generated copy', () => {
    const campaign = createCustomCampaign(DEFAULT_BUILD_CONFIG, {
      name: '   ',
      pitch: '   ',
      sequence: 2,
    })
    expect(campaign.name).toBe(generateCodename(DEFAULT_BUILD_CONFIG))
    expect(campaign.tagline).toBe(generatePitch(DEFAULT_BUILD_CONFIG))
  })

  test('simulator profiles stay in a playable normalized range', () => {
    const stats = computeBuildStats(DEFAULT_BUILD_CONFIG)
    const profile = buildSimProfile(stats)
    expect(profile.speed).toBeGreaterThan(0.1)
    expect(profile.speed).toBeLessThan(0.6)
    expect(profile.sensorRange).toBeGreaterThan(0.1)
    expect(profile.sensorRange).toBeLessThan(0.5)
    expect(profile.catchRadius).toBeGreaterThan(0.02)
    expect(profile.catchRadius).toBeLessThan(0.06)
  })
})
