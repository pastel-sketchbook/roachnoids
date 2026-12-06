import { describe, expect, test } from 'bun:test'
import { facts } from './facts'

describe('wow fact gallery', () => {
  test('ships six distinct, sourced, pun-complete field notes', () => {
    expect(facts).toHaveLength(6)
    expect(new Set(facts.map((fact) => fact.id)).size).toBe(facts.length)
    expect(new Set(facts.map((fact) => fact.pun)).size).toBe(facts.length)
  })

  test('every fact has a metric, headline, detail, pun, and source', () => {
    for (const fact of facts) {
      expect(fact.metric.length).toBeGreaterThan(1)
      expect(fact.metricLabel.length).toBeGreaterThan(3)
      expect(fact.headline.length).toBeGreaterThan(15)
      expect(fact.detail.length).toBeGreaterThan(80)
      expect(fact.pun.length).toBeGreaterThan(20)
      expect(fact.source.length).toBeGreaterThan(10)
      expect(fact.source.toLowerCase()).toContain('—')
    }
  })

  test('the puns stay in their lane', () => {
    for (const fact of facts) {
      expect(fact.pun.trim().length).toBeGreaterThan(0)
      expect(fact.pun).not.toBe(fact.headline)
    }
  })
})
