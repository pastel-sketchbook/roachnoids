/**
 * FNV-1a string hash + mulberry32 PRNG.
 *
 * Every observable random value in the demo (ambient backers, codenames,
 * roach spawns, robot patrols) comes from this deterministic pipeline.
 */

export function hashString(input: string): number {
  let hash = 0x811c9dc5
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}

export function createRng(seed: number | string): () => number {
  let state = (typeof seed === 'string' ? hashString(seed) : seed) >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

export function pickOne<T>(rng: () => number, values: readonly T[]): T {
  if (values.length === 0) {
    throw new Error('pickOne requires at least one value')
  }
  const value = values[Math.floor(rng() * values.length)]
  if (value === undefined) {
    return values[0] as T
  }
  return value
}

export function randomBetween(rng: () => number, min: number, max: number): number {
  return min + rng() * (max - min)
}
