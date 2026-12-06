import { describe, expect, test } from 'bun:test'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { seedCampaigns } from './campaigns'

describe('seed campaign integrity', () => {
  test('four campaigns cover every line with unique ids', () => {
    expect(seedCampaigns).toHaveLength(4)
    expect(new Set(seedCampaigns.map((campaign) => campaign.id)).size).toBe(4)
    expect(seedCampaigns.map((campaign) => campaign.line).sort()).toEqual([
      'antroid',
      'baitable',
      'washable',
      'washable',
    ])
  })

  test('every campaign has sane money, stock, and timeline fields', () => {
    for (const campaign of seedCampaigns) {
      expect(campaign.goal).toBeGreaterThan(0)
      expect(campaign.pledged).toBeGreaterThanOrEqual(0)
      expect(campaign.pledged).toBeLessThan(campaign.goal)
      expect(campaign.backers).toBeGreaterThan(0)
      expect(campaign.daysLeft).toBeGreaterThan(0)
      expect(campaign.launchedDaysAgo).toBeGreaterThanOrEqual(0)
      expect(campaign.name.length).toBeGreaterThan(2)
      expect(campaign.tagline.length).toBeGreaterThan(20)
      expect(campaign.pitch.length).toBeGreaterThan(60)
      expect(campaign.specs).toHaveLength(4)
      expect(campaign.stats).toHaveLength(4)
    }
  })

  test('reward tiers are ordered, uniquely identified, and never pre-oversold', () => {
    for (const campaign of seedCampaigns) {
      expect(campaign.tiers.length).toBeGreaterThanOrEqual(2)
      expect(new Set(campaign.tiers.map((tier) => tier.id)).size).toBe(campaign.tiers.length)
      let previousPrice = 0
      for (const tier of campaign.tiers) {
        expect(tier.price).toBeGreaterThan(previousPrice)
        previousPrice = tier.price
        expect(tier.stock).toBeGreaterThan(0)
        expect(tier.claimed).toBeGreaterThanOrEqual(0)
        expect(tier.claimed).toBeLessThanOrEqual(tier.stock)
        expect(tier.description.length).toBeGreaterThan(10)
      }
    }
  })

  test('stats are normalized and every image asset ships locally', () => {
    for (const campaign of seedCampaigns) {
      for (const stat of campaign.stats) {
        expect(stat.value).toBeGreaterThanOrEqual(0)
        expect(stat.value).toBeLessThanOrEqual(100)
      }
      expect(campaign.art.kind).toBe('image')
      if (campaign.art.kind === 'image') {
        expect(campaign.art.src.startsWith('images/')).toBe(true)
        const assetPath = join(import.meta.dir, '../../public', campaign.art.src.replace(/^\//, ''))
        expect(existsSync(assetPath)).toBe(true)
      }
    }
  })
})
