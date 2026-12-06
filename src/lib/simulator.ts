import { createRng, randomBetween } from './rng'

export const SIM_STEP_SECONDS = 1 / 60

export const SIM_LIMITS = {
  roachCap: 60,
  robotCap: 8,
  lureSeconds: 14,
  splatSeconds: 2.4,
  autoSpawnSeconds: 3,
  autoSpawnBatch: 2,
} as const

export type RobotType = 'washable' | 'baitable' | 'antroid' | 'custom'

export interface SimRobot {
  id: number
  type: RobotType
  label: string
  x: number
  y: number
  angle: number
  speed: number
  sensorRange: number
  catchRadius: number
  cooldown: number
  catches: number
  color: string
  wanderAngle: number
}

export interface SimRoach {
  id: number
  x: number
  y: number
  angle: number
  speed: number
  wiggle: number
  size: number
}

export interface SimLure {
  x: number
  y: number
  remaining: number
  duration: number
}

export interface SimSplat {
  x: number
  y: number
  remaining: number
  duration: number
  color: string
}

export interface SimWorld {
  seed: number
  rng: () => number
  robots: SimRobot[]
  roaches: SimRoach[]
  lure: SimLure | null
  splats: SimSplat[]
  nextEntityId: number
  catches: number
  autoSpawn: boolean
  spawnTimer: number
  elapsed: number
}

interface RobotProfile {
  label: string
  color: string
  speed: number
  sensorRange: number
  catchRadius: number
}

const ROBOT_PROFILES: Record<RobotType, RobotProfile> = {
  washable: {
    label: 'Washable Roachnoid',
    color: '#22d3ee',
    speed: 0.3,
    sensorRange: 0.25,
    catchRadius: 0.034,
  },
  baitable: {
    label: 'Baitable Noid',
    color: '#34d399',
    speed: 0.17,
    sensorRange: 0.38,
    catchRadius: 0.044,
  },
  antroid: {
    label: 'Killer Antroid',
    color: '#a3e635',
    speed: 0.42,
    sensorRange: 0.3,
    catchRadius: 0.03,
  },
  custom: {
    label: 'Community Build',
    color: '#c084fc',
    speed: 0.32,
    sensorRange: 0.3,
    catchRadius: 0.036,
  },
}

export interface RobotDeployOptions {
  label?: string
  color?: string
  speed?: number
  sensorRange?: number
  catchRadius?: number
}

export interface SimRobotTelemetry {
  id: number
  type: RobotType
  label: string
  x: number
  y: number
  angle: number
  catches: number
  color: string
  cooldown: number
}

export interface SimRoachTelemetry {
  id: number
  x: number
  y: number
  angle: number
  wiggle: number
  size: number
}

export interface SimSplatTelemetry {
  x: number
  y: number
  remaining: number
  duration: number
  color: string
}

export interface SimSnapshot {
  robots: SimRobotTelemetry[]
  roaches: SimRoachTelemetry[]
  lure: SimLure | null
  splats: SimSplatTelemetry[]
  catches: number
  elapsed: number
  autoSpawn: boolean
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function normalizeAngle(angle: number): number {
  const turn = Math.PI * 2
  return ((((angle + Math.PI) % turn) + turn) % turn) - Math.PI
}

function distanceSquared(ax: number, ay: number, bx: number, by: number): number {
  const dx = ax - bx
  const dy = ay - by
  return dx * dx + dy * dy
}

export function createWorld(seed: number, roachCount = 8): SimWorld {
  const world: SimWorld = {
    seed,
    rng: createRng(seed),
    robots: [],
    roaches: [],
    lure: null,
    splats: [],
    nextEntityId: 1,
    catches: 0,
    autoSpawn: true,
    spawnTimer: 0,
    elapsed: 0,
  }

  spawnRoaches(world, roachCount)
  return world
}

export function spawnRoaches(world: SimWorld, count: number): number {
  const available = SIM_LIMITS.roachCap - world.roaches.length
  const amount = Math.max(0, Math.min(Math.floor(count), available))

  for (let index = 0; index < amount; index += 1) {
    world.roaches.push({
      id: world.nextEntityId,
      x: randomBetween(world.rng, 0.06, 0.94),
      y: randomBetween(world.rng, 0.08, 0.92),
      angle: world.rng() * Math.PI * 2,
      speed: randomBetween(world.rng, 0.11, 0.21),
      wiggle: world.rng() * Math.PI * 2,
      size: randomBetween(world.rng, 0.82, 1.18),
    })
    world.nextEntityId += 1
  }

  return amount
}

export function deployRobot(world: SimWorld, type: RobotType, options: RobotDeployOptions = {}): SimRobot | null {
  if (world.robots.length >= SIM_LIMITS.robotCap) {
    return null
  }

  const profile = ROBOT_PROFILES[type]
  const robot: SimRobot = {
    id: world.nextEntityId,
    type,
    label: options.label ?? profile.label,
    x: randomBetween(world.rng, 0.12, 0.88),
    y: randomBetween(world.rng, 0.66, 0.9),
    angle: -Math.PI / 2 + randomBetween(world.rng, -0.4, 0.4),
    speed: options.speed ?? profile.speed,
    sensorRange: options.sensorRange ?? profile.sensorRange,
    catchRadius: options.catchRadius ?? profile.catchRadius,
    cooldown: 0,
    catches: 0,
    color: options.color ?? profile.color,
    wanderAngle: world.rng() * Math.PI * 2,
  }

  world.robots.push(robot)
  world.nextEntityId += 1
  return robot
}

export function dropLure(world: SimWorld, x: number, y: number): SimLure {
  const lure: SimLure = {
    x: clamp(x, 0.03, 0.97),
    y: clamp(y, 0.03, 0.97),
    remaining: SIM_LIMITS.lureSeconds,
    duration: SIM_LIMITS.lureSeconds,
  }
  world.lure = lure
  return lure
}

export function toggleAutoSpawn(world: SimWorld): boolean {
  world.autoSpawn = !world.autoSpawn
  world.spawnTimer = 0
  return world.autoSpawn
}

function nearestRoach(world: SimWorld, robot: SimRobot, caught: ReadonlySet<number>): SimRoach | null {
  let best: SimRoach | null = null
  let bestDistance = robot.sensorRange * robot.sensorRange

  for (const roach of world.roaches) {
    if (caught.has(roach.id)) {
      continue
    }
    const distance = distanceSquared(robot.x, robot.y, roach.x, roach.y)
    if (distance <= bestDistance) {
      best = roach
      bestDistance = distance
    }
  }

  return best
}

function nearestRobot(world: SimWorld, roach: SimRoach, range: number): SimRobot | null {
  let best: SimRobot | null = null
  let bestDistance = range * range
  for (const robot of world.robots) {
    const distance = distanceSquared(roach.x, roach.y, robot.x, robot.y)
    if (distance <= bestDistance) {
      best = robot
      bestDistance = distance
    }
  }
  return best
}

function registerCatch(world: SimWorld, robot: SimRobot, roach: SimRoach, caught: Set<number>): void {
  caught.add(roach.id)
  robot.catches += 1
  robot.cooldown = 0.32
  world.catches += 1
  world.splats.push({
    x: roach.x,
    y: roach.y,
    remaining: SIM_LIMITS.splatSeconds,
    duration: SIM_LIMITS.splatSeconds,
    color: robot.color,
  })
  if (world.splats.length > 40) {
    world.splats.splice(0, world.splats.length - 40)
  }
}

function moveRobot(world: SimWorld, robot: SimRobot, caught: Set<number>, step: number): void {
  const target = nearestRoach(world, robot, caught)
  let desiredAngle = robot.wanderAngle

  if (target) {
    desiredAngle = Math.atan2(target.y - robot.y, target.x - robot.x)
  } else if (world.lure) {
    const toLure = distanceSquared(robot.x, robot.y, world.lure.x, world.lure.y)
    if (toLure > 0.0004) {
      desiredAngle = Math.atan2(world.lure.y - robot.y, world.lure.x - robot.x)
    } else {
      robot.wanderAngle = normalizeAngle(robot.wanderAngle + (world.rng() - 0.5) * 2.6 * step)
      desiredAngle = robot.wanderAngle
    }
  } else {
    robot.wanderAngle = normalizeAngle(robot.wanderAngle + (world.rng() - 0.5) * 2.2 * step)
    desiredAngle = robot.wanderAngle
  }

  robot.angle = desiredAngle
  robot.x += Math.cos(robot.angle) * robot.speed * step
  robot.y += Math.sin(robot.angle) * robot.speed * step

  if (robot.x < 0.02) {
    robot.x = 0.02
    robot.angle = normalizeAngle(Math.PI - robot.angle)
  } else if (robot.x > 0.98) {
    robot.x = 0.98
    robot.angle = normalizeAngle(Math.PI - robot.angle)
  }
  if (robot.y < 0.03) {
    robot.y = 0.03
    robot.angle = normalizeAngle(-robot.angle)
  } else if (robot.y > 0.97) {
    robot.y = 0.97
    robot.angle = normalizeAngle(-robot.angle)
  }
  robot.wanderAngle = robot.angle

  if (target && robot.cooldown <= 0) {
    const reach = robot.catchRadius + 0.005
    if (distanceSquared(robot.x, robot.y, target.x, target.y) <= reach * reach) {
      registerCatch(world, robot, target, caught)
    }
  }
}

function moveRoach(world: SimWorld, roach: SimRoach, step: number): void {
  const threat = nearestRobot(world, roach, 0.17)
  let speed = roach.speed

  if (threat) {
    roach.angle = Math.atan2(roach.y - threat.y, roach.x - threat.x) + (world.rng() - 0.5) * 0.5
    speed = roach.speed * 1.8
  } else if (world.lure) {
    const lureDistance = Math.sqrt(distanceSquared(roach.x, roach.y, world.lure.x, world.lure.y))
    if (lureDistance > 0.026) {
      roach.angle = Math.atan2(world.lure.y - roach.y, world.lure.x - roach.x) + (world.rng() - 0.5) * 0.55
      speed = roach.speed * 1.2
    } else {
      roach.angle = normalizeAngle(roach.angle + 2.2 * step)
    }
  } else {
    roach.angle = normalizeAngle(roach.angle + (world.rng() - 0.5) * 2.6 * step)
  }

  roach.angle = normalizeAngle(roach.angle)
  roach.x += Math.cos(roach.angle) * speed * step
  roach.y += Math.sin(roach.angle) * speed * step
  roach.wiggle += step * 9

  if (roach.x < 0.025) {
    roach.x = 0.025
    roach.angle = normalizeAngle(Math.PI - roach.angle)
  } else if (roach.x > 0.975) {
    roach.x = 0.975
    roach.angle = normalizeAngle(Math.PI - roach.angle)
  }
  if (roach.y < 0.03) {
    roach.y = 0.03
    roach.angle = normalizeAngle(-roach.angle)
  } else if (roach.y > 0.97) {
    roach.y = 0.97
    roach.angle = normalizeAngle(-roach.angle)
  }
}

export function stepWorld(world: SimWorld, deltaSeconds: number): void {
  if (deltaSeconds <= 0) {
    return
  }
  const step = Math.min(0.1, deltaSeconds)
  world.elapsed += step

  if (world.lure) {
    world.lure.remaining -= step
    if (world.lure.remaining <= 0) {
      world.lure = null
    }
  }

  if (world.splats.length > 0) {
    for (const splat of world.splats) {
      splat.remaining -= step
    }
    world.splats = world.splats.filter((splat) => splat.remaining > 0)
  }

  if (world.autoSpawn) {
    world.spawnTimer += step
    if (world.spawnTimer >= SIM_LIMITS.autoSpawnSeconds) {
      world.spawnTimer -= SIM_LIMITS.autoSpawnSeconds
      spawnRoaches(world, SIM_LIMITS.autoSpawnBatch)
    }
  } else {
    world.spawnTimer = 0
  }

  const caught = new Set<number>()
  for (const robot of world.robots) {
    robot.cooldown = Math.max(0, robot.cooldown - step)
    moveRobot(world, robot, caught, step)
  }

  if (caught.size > 0) {
    world.roaches = world.roaches.filter((roach) => !caught.has(roach.id))
  }

  for (const roach of world.roaches) {
    moveRoach(world, roach, step)
  }
}

export function snapshotWorld(world: SimWorld): SimSnapshot {
  return {
    robots: world.robots.map((robot) => ({
      id: robot.id,
      type: robot.type,
      label: robot.label,
      x: robot.x,
      y: robot.y,
      angle: robot.angle,
      catches: robot.catches,
      color: robot.color,
      cooldown: robot.cooldown,
    })),
    roaches: world.roaches.map((roach) => ({
      id: roach.id,
      x: roach.x,
      y: roach.y,
      angle: roach.angle,
      wiggle: roach.wiggle,
      size: roach.size,
    })),
    lure: world.lure ? { ...world.lure } : null,
    splats: world.splats.map((splat) => ({ ...splat })),
    catches: world.catches,
    elapsed: world.elapsed,
    autoSpawn: world.autoSpawn,
  }
}
