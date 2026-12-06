import { describe, expect, test } from 'bun:test'
import {
  createWorld,
  deployRobot,
  dropLure,
  SIM_LIMITS,
  SIM_STEP_SECONDS,
  snapshotWorld,
  spawnRoaches,
  stepWorld,
  toggleAutoSpawn,
} from './simulator'

function advance(world: ReturnType<typeof createWorld>, seconds: number): void {
  const steps = Math.ceil(seconds / SIM_STEP_SECONDS)
  for (let index = 0; index < steps; index += 1) {
    stepWorld(world, SIM_STEP_SECONDS)
  }
}

function distance(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(ax - bx, ay - by)
}

describe('simulator world setup', () => {
  test('same seed builds the same floor', () => {
    const left = createWorld(42, 6)
    const right = createWorld(42, 6)
    expect(snapshotWorld(left)).toEqual(snapshotWorld(right))
    expect(left.roaches).toHaveLength(6)
    expect(left.robots).toHaveLength(0)
    expect(left.lure).toBeNull()
  })

  test('different seeds produce different roach layouts', () => {
    const left = createWorld(42, 6)
    const right = createWorld(43, 6)
    expect(snapshotWorld(left)).not.toEqual(snapshotWorld(right))
  })

  test('roach and robot caps are enforced', () => {
    const world = createWorld(7, 0)
    expect(spawnRoaches(world, 500)).toBe(SIM_LIMITS.roachCap)
    expect(world.roaches).toHaveLength(SIM_LIMITS.roachCap)
    expect(spawnRoaches(world, 10)).toBe(0)

    for (let index = 0; index < 20; index += 1) {
      deployRobot(world, 'washable')
    }
    expect(world.robots).toHaveLength(SIM_LIMITS.robotCap)
    expect(deployRobot(world, 'custom')).toBeNull()
  })

  test('entities stay inside the floor bounds', () => {
    const world = createWorld(99, 20)
    deployRobot(world, 'washable')
    deployRobot(world, 'baitable')
    deployRobot(world, 'antroid')
    dropLure(world, 0.5, 0.5)
    advance(world, 20)

    for (const roach of world.roaches) {
      expect(roach.x).toBeGreaterThanOrEqual(0)
      expect(roach.x).toBeLessThanOrEqual(1)
      expect(roach.y).toBeGreaterThanOrEqual(0)
      expect(roach.y).toBeLessThanOrEqual(1)
    }
    for (const robot of world.robots) {
      expect(robot.x).toBeGreaterThanOrEqual(0)
      expect(robot.x).toBeLessThanOrEqual(1)
      expect(robot.y).toBeGreaterThanOrEqual(0)
      expect(robot.y).toBeLessThanOrEqual(1)
    }
  })
})

describe('lure behavior', () => {
  test('a lure lasts fourteen seconds and then expires', () => {
    const world = createWorld(3, 0)
    dropLure(world, 0.5, 0.5)
    expect(world.lure?.remaining).toBe(SIM_LIMITS.lureSeconds)
    advance(world, SIM_LIMITS.lureSeconds - 0.1)
    expect(world.lure).not.toBeNull()
    advance(world, 0.2)
    expect(world.lure).toBeNull()
  })

  test('roaches are attracted to an active lure', () => {
    const world = createWorld(8, 0)
    spawnRoaches(world, 1)
    const roach = world.roaches[0]
    if (!roach) {
      throw new Error('missing roach')
    }
    roach.x = 0.2
    roach.y = 0.5
    roach.speed = 0.18
    world.autoSpawn = false
    const lure = dropLure(world, 0.8, 0.5)
    const before = distance(roach.x, roach.y, lure.x, lure.y)
    advance(world, 1)
    const after = distance(roach.x, roach.y, lure.x, lure.y)
    expect(after).toBeLessThan(before)
  })

  test('lure coordinates are clamped to the floor', () => {
    const world = createWorld(4, 0)
    const lure = dropLure(world, -2, 4)
    expect(lure.x).toBe(0.03)
    expect(lure.y).toBe(0.97)
  })

  test('auto-infestation can be toggled and fills toward the cap', () => {
    const world = createWorld(5, 0)
    expect(world.autoSpawn).toBe(true)
    advance(world, 7)
    expect(world.roaches.length).toBeGreaterThan(0)
    expect(toggleAutoSpawn(world)).toBe(false)
    const count = world.roaches.length
    advance(world, 6)
    expect(world.roaches.length).toBe(count)
  })
})

describe('catching roaches', () => {
  test('a robot intercepts a roach inside its catch radius', () => {
    const world = createWorld(11, 0)
    world.autoSpawn = false
    const robot = deployRobot(world, 'antroid')
    if (!robot) {
      throw new Error('missing robot')
    }
    spawnRoaches(world, 1)
    const roach = world.roaches[0]
    if (!roach) {
      throw new Error('missing roach')
    }
    robot.x = 0.5
    robot.y = 0.5
    roach.x = 0.505
    roach.y = 0.5
    roach.speed = 0.02
    const before = world.catches

    stepWorld(world, SIM_STEP_SECONDS)
    expect(world.catches).toBe(before + 1)
    expect(world.roaches).toHaveLength(0)
    expect(world.splats.length).toBeGreaterThan(0)
    expect(robot.catches).toBe(1)
  })

  test('splats fade out without growing without bound', () => {
    const world = createWorld(12, 0)
    world.autoSpawn = false
    const robot = deployRobot(world, 'washable')
    if (!robot) {
      throw new Error('missing robot')
    }
    robot.x = 0.5
    robot.y = 0.5
    for (let index = 0; index < 50; index += 1) {
      spawnRoaches(world, 1)
      const roach = world.roaches[0]
      if (!roach) {
        continue
      }
      roach.x = 0.5
      roach.y = 0.5
      robot.cooldown = 0
      stepWorld(world, SIM_STEP_SECONDS)
    }
    expect(world.splats.length).toBeLessThanOrEqual(40)
    advance(world, SIM_LIMITS.splatSeconds + 0.2)
    expect(world.splats).toHaveLength(0)
  })

  test('a fixed seed plus actions replays identically', () => {
    const run = () => {
      const world = createWorld(2026, 4)
      deployRobot(world, 'washable')
      deployRobot(world, 'antroid')
      dropLure(world, 0.55, 0.55)
      advance(world, 8)
      return snapshotWorld(world)
    }
    expect(run()).toEqual(run())
  })

  test('snapshots are detached from the live world', () => {
    const world = createWorld(17, 2)
    const snapshot = snapshotWorld(world)
    const first = snapshot.roaches[0]
    if (!first) {
      throw new Error('missing roach')
    }
    first.x = 42
    expect(world.roaches[0]?.x).not.toBe(42)
  })
})
