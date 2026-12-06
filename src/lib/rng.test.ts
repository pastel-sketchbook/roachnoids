import { describe, expect, test } from 'bun:test'
import { createRng, hashString, pickOne, randomBetween } from './rng'

describe('rng', () => {
  test('hashString is deterministic and seed-sensitive', () => {
    expect(hashString('roachnoid')).toBe(hashString('roachnoid'))
    expect(hashString('roachnoid')).not.toBe(hashString('roachnoi'))
    expect(hashString('')).toBe(0x811c9dc5)
  })

  test('createRng replays the same stream for the same seed', () => {
    const left = createRng('kitchen-floor')
    const right = createRng('kitchen-floor')
    const leftValues = Array.from({ length: 20 }, () => left())
    const rightValues = Array.from({ length: 20 }, () => right())
    expect(leftValues).toEqual(rightValues)
    expect(leftValues.every((value) => value >= 0 && value < 1)).toBe(true)
  })

  test('different seeds diverge', () => {
    const left = createRng(42)
    const right = createRng(43)
    expect(left()).not.toBe(right())
  })

  test('pickOne and randomBetween stay in range', () => {
    const rng = createRng(7)
    const choices = ['a', 'b', 'c'] as const
    for (let index = 0; index < 30; index += 1) {
      const picked = pickOne(rng, choices)
      expect(choices.includes(picked)).toBe(true)
      const value = randomBetween(rng, 0.3, 0.7)
      expect(value).toBeGreaterThanOrEqual(0.3)
      expect(value).toBeLessThanOrEqual(0.7)
    }
    expect(() => pickOne(rng, [])).toThrow()
  })
})
