import { Bug, Crosshair, Droplets, Magnet, MapPin, Pause, Play, Plus, RotateCcw, Wrench, Zap } from 'lucide-react'
import { type ReactNode, type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from 'react'
import { buildSimProfile } from '@/lib/builder'
import { getPalette } from '@/lib/palettes'
import {
  createWorld,
  deployRobot,
  dropLure,
  type RobotType,
  SIM_LIMITS,
  SIM_STEP_SECONDS,
  type SimRobot,
  type SimSnapshot,
  type SimWorld,
  snapshotWorld,
  spawnRoaches,
  stepWorld,
  toggleAutoSpawn,
} from '@/lib/simulator'
import type { BuildStats, PaletteId } from '@/lib/types'

export interface CustomDeployUnit {
  name: string
  paletteId: PaletteId
  stats: BuildStats
}

interface PatrolSimulatorProps {
  customUnit: CustomDeployUnit | null
}

interface FloorSize {
  width: number
  height: number
  dpr: number
}

const BASE_SEED = 20261206

function buildStarterWorld(seed: number): SimWorld {
  const world = createWorld(seed, 12)
  deployRobot(world, 'washable')
  deployRobot(world, 'baitable')
  deployRobot(world, 'antroid')
  return world
}

function roundedRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const corner = Math.min(radius, width / 2, height / 2)
  context.beginPath()
  context.moveTo(x + corner, y)
  context.lineTo(x + width - corner, y)
  context.quadraticCurveTo(x + width, y, x + width, y + corner)
  context.lineTo(x + width, y + height - corner)
  context.quadraticCurveTo(x + width, y + height, x + width - corner, y + height)
  context.lineTo(x + corner, y + height)
  context.quadraticCurveTo(x, y + height, x, y + height - corner)
  context.lineTo(x, y + corner)
  context.quadraticCurveTo(x, y, x + corner, y)
  context.closePath()
}

function drawRoach(
  context: CanvasRenderingContext2D,
  roach: SimSnapshot['roaches'][number],
  width: number,
  height: number,
  scale: number,
) {
  const x = roach.x * width
  const y = roach.y * height
  const size = 3.8 * roach.size
  const wiggle = Math.sin(roach.wiggle) * 1.1

  context.save()
  context.translate(x, y)
  context.rotate(roach.angle)
  context.scale(scale, scale)

  context.strokeStyle = 'rgba(251, 191, 36, 0.7)'
  context.lineWidth = 1
  for (let leg = 0; leg < 3; leg += 1) {
    const offset = -size * 0.65 + leg * size * 0.75
    context.beginPath()
    context.moveTo(offset, 0)
    context.lineTo(offset + wiggle * 0.4, -size * 1.15 - Math.abs(leg - 1) * size * 0.2)
    context.moveTo(offset, 0)
    context.lineTo(offset - wiggle * 0.4, size * 1.15 + Math.abs(leg - 1) * size * 0.2)
    context.stroke()
  }

  context.shadowColor = '#f59e0b'
  context.shadowBlur = 6
  context.fillStyle = '#fbbf24'
  context.beginPath()
  context.ellipse(0, 0, size * 1.35, size * 0.82, 0, 0, Math.PI * 2)
  context.fill()
  context.shadowBlur = 0

  context.fillStyle = '#fde68a'
  context.beginPath()
  context.ellipse(size * 1.15, 0, size * 0.55, size * 0.5, 0, 0, Math.PI * 2)
  context.fill()

  context.strokeStyle = 'rgba(253, 230, 138, 0.9)'
  context.lineWidth = 0.9
  context.beginPath()
  context.moveTo(size * 1.5, -size * 0.2)
  context.quadraticCurveTo(size * 2.2, -size * 1.1, size * 2.8, -size * 0.7)
  context.moveTo(size * 1.5, size * 0.2)
  context.quadraticCurveTo(size * 2.2, size * 1.1, size * 2.8, size * 0.7)
  context.stroke()

  context.restore()
}

function drawRobot(context: CanvasRenderingContext2D, robot: SimRobot, width: number, height: number, scale: number) {
  const x = robot.x * width
  const y = robot.y * height

  context.save()
  context.translate(x, y)
  context.rotate(robot.angle)
  context.scale(scale, scale)
  context.shadowColor = robot.color
  context.shadowBlur = 13
  context.fillStyle = robot.color

  if (robot.type === 'antroid') {
    context.strokeStyle = robot.color
    context.lineWidth = 1.4
    for (let leg = -1; leg <= 1; leg += 1) {
      context.beginPath()
      context.moveTo(-2, leg * 2.5)
      context.lineTo(-8, leg * 7)
      context.moveTo(3, leg * 2.5)
      context.lineTo(9, leg * 7)
      context.stroke()
    }
    context.beginPath()
    context.moveTo(-10, 0)
    context.lineTo(-2, -6)
    context.lineTo(7, -3)
    context.lineTo(9, 0)
    context.lineTo(7, 3)
    context.lineTo(-2, 6)
    context.closePath()
    context.fill()
    context.shadowBlur = 0
    context.fillStyle = '#061016'
    context.beginPath()
    context.arc(5, 0, 2.4, 0, Math.PI * 2)
    context.fill()
    context.fillStyle = robot.color
    context.beginPath()
    context.arc(5.6, 0, 1, 0, Math.PI * 2)
    context.fill()
  } else if (robot.type === 'baitable') {
    context.beginPath()
    context.arc(0, 0, 7, 0, Math.PI * 2)
    context.fill()
    context.shadowBlur = 0
    context.strokeStyle = 'rgba(6, 16, 22, 0.75)'
    context.lineWidth = 1
    context.beginPath()
    context.arc(0, 0, 4.2, 0, Math.PI * 2)
    context.stroke()
    context.fillStyle = '#061016'
    context.beginPath()
    context.arc(2.6, 0, 1.8, 0, Math.PI * 2)
    context.fill()
    context.strokeStyle = robot.color
    context.lineWidth = 1
    context.beginPath()
    context.moveTo(-3, -6)
    context.lineTo(-6, -10)
    context.moveTo(3, -6)
    context.lineTo(6, -10)
    context.stroke()
  } else {
    roundedRect(context, -11, -7, 22, 14, 6)
    context.fill()
    context.shadowBlur = 0
    context.fillStyle = 'rgba(6, 16, 22, 0.85)'
    roundedRect(context, -8, 4, 6, 4, 2)
    context.fill()
    roundedRect(context, 3, 4, 6, 4, 2)
    context.fill()
    context.fillStyle = '#061016'
    context.beginPath()
    context.arc(4.5, 0, 3.2, 0, Math.PI * 2)
    context.fill()
    context.fillStyle = robot.color
    context.beginPath()
    context.arc(5.2, 0, 1.2, 0, Math.PI * 2)
    context.fill()
    if (robot.type === 'custom') {
      context.strokeStyle = robot.color
      context.lineWidth = 1
      context.beginPath()
      context.arc(-2, 0, 3.4, 0, Math.PI * 2)
      context.stroke()
    }
  }

  context.restore()
}

function drawFloor(canvas: HTMLCanvasElement | null, world: SimWorld, size: FloorSize): void {
  if (!canvas || size.width <= 0 || size.height <= 0) {
    return
  }
  const context = canvas.getContext('2d')
  if (!context) {
    return
  }
  const { width, height } = size

  context.clearRect(0, 0, width, height)
  const background = context.createLinearGradient(0, 0, 0, height)
  background.addColorStop(0, '#0b1220')
  background.addColorStop(0.55, '#070d17')
  background.addColorStop(1, '#05080f')
  context.fillStyle = background
  context.fillRect(0, 0, width, height)

  context.strokeStyle = 'rgba(148, 163, 184, 0.065)'
  context.lineWidth = 1
  for (let x = 0; x < width; x += 38) {
    context.beginPath()
    context.moveTo(x + 0.5, 0)
    context.lineTo(x + 0.5, height)
    context.stroke()
  }
  for (let y = 0; y < height; y += 38) {
    context.beginPath()
    context.moveTo(0, y + 0.5)
    context.lineTo(width, y + 0.5)
    context.stroke()
  }

  const glow = context.createRadialGradient(width * 0.5, height * 0.5, 0, width * 0.5, height * 0.5, width * 0.55)
  glow.addColorStop(0, 'rgba(34, 211, 238, 0.055)')
  glow.addColorStop(1, 'rgba(2, 6, 23, 0.26)')
  context.fillStyle = glow
  context.fillRect(0, 0, width, height)

  context.save()
  context.strokeStyle = 'rgba(163, 230, 53, 0.12)'
  context.lineWidth = 1
  context.setLineDash([5, 8])
  roundedRect(context, 12.5, 12.5, width - 25, height - 25, 14)
  context.stroke()
  context.restore()

  context.save()
  context.strokeStyle = 'rgba(34, 211, 238, 0.05)'
  context.lineWidth = 32
  context.beginPath()
  context.arc(width * 0.82, -height * 0.12, height * 0.8, 0, Math.PI * 2)
  context.stroke()
  context.restore()

  context.fillStyle = 'rgba(148, 163, 184, 0.45)'
  context.font = '9px "JetBrains Mono", monospace'
  context.textAlign = 'left'
  context.fillText('SECTOR K-9 / NIGHT PATROL', 20, 26)

  const liveLabel = 'LIVE FEED'
  const liveWidth = context.measureText(liveLabel).width
  context.fillStyle = 'rgba(163, 230, 53, 0.8)'
  context.beginPath()
  context.arc(width - 20 - liveWidth - 8, 22, 2.5 + Math.sin(world.elapsed * 3) * 0.8, 0, Math.PI * 2)
  context.fill()
  context.fillStyle = 'rgba(148, 163, 184, 0.45)'
  context.textAlign = 'right'
  context.fillText(liveLabel, width - 20, 26)
  context.textAlign = 'left'

  for (const splat of world.splats) {
    const alpha = Math.max(0, splat.remaining / splat.duration)
    context.save()
    context.globalAlpha = alpha * 0.55
    context.strokeStyle = splat.color
    context.lineWidth = 1.4
    context.beginPath()
    context.arc(splat.x * width, splat.y * height, 4 + (1 - alpha) * 16, 0, Math.PI * 2)
    context.stroke()
    context.globalAlpha = alpha * 0.3
    context.fillStyle = splat.color
    context.beginPath()
    context.arc(splat.x * width, splat.y * height, 2.5, 0, Math.PI * 2)
    context.fill()
    context.restore()
  }

  if (world.lure) {
    const pulse = (Math.sin(world.elapsed * 4.5) + 1) / 2
    const x = world.lure.x * width
    const y = world.lure.y * height
    context.save()
    const lureGlow = context.createRadialGradient(x, y, 0, x, y, 46)
    lureGlow.addColorStop(0, 'rgba(163, 230, 53, 0.35)')
    lureGlow.addColorStop(1, 'rgba(163, 230, 53, 0)')
    context.fillStyle = lureGlow
    context.fillRect(x - 50, y - 50, 100, 100)
    context.strokeStyle = 'rgba(163, 230, 53, 0.8)'
    context.lineWidth = 1.2
    context.setLineDash([4, 5])
    context.beginPath()
    context.arc(x, y, 9 + pulse * 8, 0, Math.PI * 2)
    context.stroke()
    context.setLineDash([])
    context.fillStyle = '#a3e635'
    context.shadowColor = '#a3e635'
    context.shadowBlur = 14
    context.beginPath()
    context.arc(x, y, 3.5, 0, Math.PI * 2)
    context.fill()
    context.restore()
  }

  const entityScale = Math.min(1.5, Math.max(0.9, width / 620))

  for (const roach of world.roaches) {
    drawRoach(context, roach, width, height, entityScale)
  }
  for (const robot of world.robots) {
    drawRobot(context, robot, width, height, entityScale)
  }

  context.fillStyle = 'rgba(148, 163, 184, 0.35)'
  context.font = '9px "JetBrains Mono", monospace'
  context.fillText(`ELIMINATED ${String(world.catches).padStart(3, '0')}`, 20, height - 18)
  context.fillText(`T+${world.elapsed.toFixed(1)}s`, width - 74, height - 18)
}

export function PatrolSimulator({ customUnit }: PatrolSimulatorProps) {
  const [initialWorld] = useState(() => buildStarterWorld(BASE_SEED))
  const worldRef = useRef<SimWorld>(initialWorld)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sizeRef = useRef<FloorSize>({ width: 0, height: 0, dpr: 1 })
  const accumulatorRef = useRef(0)
  const runRef = useRef(1)
  const [run, setRun] = useState(1)
  const [snapshot, setSnapshot] = useState<SimSnapshot>(() => snapshotWorld(initialWorld))
  const [paused, setPaused] = useState(false)
  const [status, setStatus] = useState('Starter squad deployed. Click the floor to drop a pheromone lure.')

  const canDeploy = snapshot.robots.length < SIM_LIMITS.robotCap
  const lureSeconds = snapshot.lure ? Math.max(0, Math.ceil(snapshot.lure.remaining)) : 0
  const customProfile = customUnit ? buildSimProfile(customUnit.stats) : null

  useEffect(() => {
    const canvas = canvasRef.current
    const parent = canvas?.parentElement
    if (!canvas || !parent) {
      return
    }

    const resize = () => {
      const rect = parent.getBoundingClientRect()
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const width = Math.max(1, Math.round(rect.width))
      const height = Math.max(1, Math.round(rect.height))
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      sizeRef.current = { width, height, dpr }
      const context = canvas.getContext('2d')
      if (context) {
        context.setTransform(dpr, 0, 0, dpr, 0, 0)
      }
    }

    const observer = new ResizeObserver(resize)
    observer.observe(parent)
    resize()
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    let frame = 0
    let last = performance.now()
    let telemetryClock = 0

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop)
      const delta = Math.min(0.1, Math.max(0, (now - last) / 1000))
      last = now
      const world = worldRef.current

      if (!paused) {
        accumulatorRef.current += delta
        let steps = 0
        while (accumulatorRef.current >= SIM_STEP_SECONDS && steps < 8) {
          stepWorld(world, SIM_STEP_SECONDS)
          accumulatorRef.current -= SIM_STEP_SECONDS
          steps += 1
        }
        if (steps === 8) {
          accumulatorRef.current = 0
        }
      }

      drawFloor(canvasRef.current, world, sizeRef.current)

      telemetryClock += delta
      if (telemetryClock >= 0.2) {
        telemetryClock = 0
        if (!paused) {
          setSnapshot(snapshotWorld(world))
        }
      }
    }

    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [paused])

  const sync = () => {
    setSnapshot(snapshotWorld(worldRef.current))
  }

  const deploy = (type: Exclude<RobotType, 'custom'>) => {
    const world = worldRef.current
    const robot = deployRobot(world, type)
    if (!robot) {
      setStatus('Deploy bay full — eight units max. Rinse and reset to rebuild the squad.')
      return
    }
    sync()
    setStatus(`${robot.label} deployed. ${world.robots.length}/${SIM_LIMITS.robotCap} units on the floor.`)
  }

  const deployCustom = () => {
    if (!customUnit || !customProfile) {
      return
    }
    const world = worldRef.current
    const palette = getPalette(customUnit.paletteId)
    const robot = deployRobot(world, 'custom', {
      label: customUnit.name,
      color: palette.primary,
      speed: customProfile.speed,
      sensorRange: customProfile.sensorRange,
      catchRadius: customProfile.catchRadius,
    })
    if (!robot) {
      setStatus('Deploy bay full — eight units max. Rinse and reset to rebuild the squad.')
      return
    }
    sync()
    setStatus(`${customUnit.name} deployed from your blueprint.`)
  }

  const spawn = () => {
    const added = spawnRoaches(worldRef.current, 8)
    sync()
    if (added === 0) {
      setStatus('Roach cap reached — the floor is at maximum infestation. Let the noids work.')
    } else {
      setStatus(`Spawned ${added} roaches. The squad is now on dinner duty.`)
    }
  }

  const toggleAuto = () => {
    const enabled = toggleAutoSpawn(worldRef.current)
    sync()
    setStatus(enabled ? 'Auto-infestation re-enabled. Two roaches every three seconds.' : 'Auto-infestation paused.')
  }

  const dropAt = (x: number, y: number) => {
    dropLure(worldRef.current, x, y)
    sync()
    setStatus(`Pheromone lure deployed at ${Math.round(x * 100)} / ${Math.round(y * 100)}. Fourteen-second window.`)
  }

  const lureCenter = () => {
    dropAt(0.5, 0.55)
  }

  const reset = () => {
    runRef.current += 1
    const next = buildStarterWorld(BASE_SEED + runRef.current)
    worldRef.current = next
    accumulatorRef.current = 0
    setRun(runRef.current)
    setPaused(false)
    setSnapshot(snapshotWorld(next))
    setStatus(`Run ${String(runRef.current).padStart(2, '0')} rinsed. Starter squad redeployed.`)
  }

  const handleFloorPointer = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (event.button !== 0) {
      return
    }
    const canvas = canvasRef.current
    if (!canvas) {
      return
    }
    const rect = canvas.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) {
      return
    }
    dropAt((event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height)
  }

  return (
    <section id="simulator" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-400">
            Interactive lab testbed
          </span>
          <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Kitchen floor patrol simulator
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            Deploy robots, spawn roaches, and watch washable roachnoids, baitable noids, and killer antroids clear the
            floor. Click anywhere inside the arena to drop a pheromone lure.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em]">
          <span className="rounded-lg border border-amber-400/30 bg-amber-400/10 px-2.5 py-1.5 text-amber-300">
            Roaches {String(snapshot.roaches.length).padStart(2, '0')} / {SIM_LIMITS.roachCap}
          </span>
          <span className="rounded-lg border border-lime-400/30 bg-lime-400/10 px-2.5 py-1.5 text-lime-300">
            Eliminated {String(snapshot.catches).padStart(3, '0')}
          </span>
          <span className="rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-1.5 text-cyan-300">
            Noids {snapshot.robots.length} / {SIM_LIMITS.robotCap}
          </span>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="rounded-3xl border border-slate-800 bg-slate-900 p-3 shadow-2xl shadow-black/30">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex flex-wrap items-center gap-4 font-mono text-[10px] uppercase tracking-[0.1em]">
              <span className="text-amber-300">
                Active roaches <strong className="text-amber-200">{snapshot.roaches.length}</strong>
              </span>
              <span className="text-lime-400">
                Eliminated <strong className="text-lime-200">{snapshot.catches}</strong>
              </span>
              <span className="text-cyan-300">
                Deployed <strong className="text-cyan-100">{snapshot.robots.length}</strong>
              </span>
            </div>
            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
              Run {String(run).padStart(2, '0')} · click floor to lure
            </span>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
            <canvas
              ref={canvasRef}
              onPointerDown={handleFloorPointer}
              className="block h-[340px] w-full cursor-crosshair touch-none sm:h-[440px]"
              aria-label="Kitchen floor patrol arena. Click or tap to drop a pheromone lure. Use the Lure center button for a keyboard-accessible alternative."
              role="img"
            />
            <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-lg border border-slate-700/80 bg-slate-950/80 px-2 py-1 font-mono text-[8px] uppercase tracking-[0.16em] text-slate-400 backdrop-blur-sm">
                {paused ? 'Simulation paused' : 'Live patrol · fixed 60 Hz'}
              </span>
              <span
                className={`rounded-lg border px-2 py-1 font-mono text-[8px] uppercase tracking-[0.16em] backdrop-blur-sm ${
                  snapshot.lure
                    ? 'border-lime-400/40 bg-lime-400/10 text-lime-300'
                    : 'border-slate-700/80 bg-slate-950/80 text-slate-500'
                }`}
              >
                {snapshot.lure ? `Lure active · ${lureSeconds}s` : 'No lure active'}
              </span>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500">
            <span>
              Lure {snapshot.lure ? `${lureSeconds}s remaining` : 'idle'} · lure lasts {SIM_LIMITS.lureSeconds}s
            </span>
            <span className={snapshot.autoSpawn ? 'text-emerald-400' : 'text-slate-500'}>
              Auto-infest {snapshot.autoSpawn ? 'on' : 'off'}
            </span>
          </div>
        </div>

        <aside className="rounded-3xl border border-slate-800 bg-slate-900 p-5 shadow-xl">
          <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-cyan-400">Control deck</span>
              <h3 className="mt-0.5 text-lg font-extrabold text-white">Deployment bay</h3>
            </div>
            <span
              className={`mt-0.5 inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 font-mono text-[8px] uppercase tracking-[0.14em] ${
                paused
                  ? 'border-amber-400/30 bg-amber-400/10 text-amber-300'
                  : 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${paused ? 'bg-amber-400' : 'animate-pulse bg-emerald-400'}`}
              />
              {paused ? 'Paused' : 'Online'}
            </span>
          </div>

          <p className="mt-3 min-h-8 text-[11px] leading-relaxed text-slate-400" aria-live="polite">
            {status}
          </p>

          <div className="mt-4 space-y-2">
            <DeployButton
              label="Washable Roachnoid"
              hint="IP68 / rinse-safe"
              icon={<Droplets className="h-4 w-4" />}
              tone="border-cyan-400/30 bg-cyan-400/[0.06] text-cyan-300 hover:border-cyan-300/60 hover:bg-cyan-400/10"
              disabled={!canDeploy}
              onClick={() => deploy('washable')}
            />
            <DeployButton
              label="Baitable Noid"
              hint="pheromone pod"
              icon={<Magnet className="h-4 w-4" />}
              tone="border-emerald-400/30 bg-emerald-400/[0.06] text-emerald-300 hover:border-emerald-300/60 hover:bg-emerald-400/10"
              disabled={!canDeploy}
              onClick={() => deploy('baitable')}
            />
            <DeployButton
              label="Killer Antroid"
              hint="carbon micro-hunter"
              icon={<Crosshair className="h-4 w-4" />}
              tone="border-lime-400/30 bg-lime-400/[0.06] text-lime-300 hover:border-lime-300/60 hover:bg-lime-400/10"
              disabled={!canDeploy}
              onClick={() => deploy('antroid')}
            />
            {customUnit ? (
              <DeployButton
                label={customUnit.name}
                hint="your blueprint"
                icon={<Wrench className="h-4 w-4" />}
                tone="border-fuchsia-400/30 bg-fuchsia-400/[0.06] text-fuchsia-300 hover:border-fuchsia-300/60 hover:bg-fuchsia-400/10"
                disabled={!canDeploy}
                onClick={deployCustom}
              />
            ) : (
              <p className="rounded-xl border border-dashed border-slate-800 bg-slate-950/60 px-3 py-2.5 text-[10px] leading-relaxed text-slate-500">
                Launch a concept in the{' '}
                <a href="#builder" className="text-cyan-300 underline-offset-2 hover:underline">
                  build studio
                </a>{' '}
                to unlock a custom deploy slot.
              </p>
            )}
          </div>

          <div className="mt-4 border-t border-slate-800 pt-4">
            <button
              type="button"
              onClick={spawn}
              disabled={snapshot.roaches.length >= SIM_LIMITS.roachCap}
              className="flex w-full items-center justify-between gap-3 rounded-xl border border-amber-400/30 bg-amber-400/[0.06] px-3 py-2.5 text-left text-amber-300 transition hover:border-amber-300/60 hover:bg-amber-400/10 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span className="flex items-center gap-2.5">
                <Bug className="h-4 w-4" aria-hidden="true" />
                <span>
                  <span className="block text-xs font-semibold">Spawn 8 roaches</span>
                  <span className="block font-mono text-[9px] uppercase tracking-[0.1em] text-amber-400/60">
                    cap {SIM_LIMITS.roachCap} · floor pressure
                  </span>
                </span>
              </span>
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={toggleAuto}
              aria-pressed={snapshot.autoSpawn}
              className={`mt-2 flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition ${
                snapshot.autoSpawn
                  ? 'border-emerald-400/30 bg-emerald-400/[0.06] text-emerald-300 hover:bg-emerald-400/10'
                  : 'border-slate-700 bg-slate-950 text-slate-400 hover:border-slate-500'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Zap className="h-4 w-4" aria-hidden="true" />
                <span>
                  <span className="block text-xs font-semibold">Auto-infestation</span>
                  <span className="block font-mono text-[9px] uppercase tracking-[0.1em] opacity-60">
                    +2 roaches every 3s
                  </span>
                </span>
              </span>
              <span className="font-mono text-[9px] font-bold uppercase">{snapshot.autoSpawn ? 'On' : 'Off'}</span>
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setPaused((current) => !current)
                sync()
              }}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 font-mono text-[9px] font-bold uppercase tracking-[0.1em] text-slate-200 transition hover:border-slate-500"
            >
              {paused ? (
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {paused ? 'Resume' : 'Pause'}
            </button>
            <button
              type="button"
              onClick={lureCenter}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-lime-400/40 bg-lime-400/10 px-3 py-2.5 font-mono text-[9px] font-bold uppercase tracking-[0.1em] text-lime-300 transition hover:bg-lime-400/20"
            >
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              Lure center
            </button>
          </div>

          <button
            type="button"
            onClick={reset}
            className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 font-mono text-[9px] font-bold uppercase tracking-[0.1em] text-slate-200 transition hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Rinse &amp; reset
          </button>

          <p className="mt-4 text-[10px] leading-relaxed text-slate-500">
            The world is seeded and stepped at a fixed 1/60s. Same seed plus the same taps always produces the same
            floor. Entity caps: {SIM_LIMITS.robotCap} noids, {SIM_LIMITS.roachCap} roaches.
          </p>
        </aside>
      </div>
    </section>
  )
}

interface DeployButtonProps {
  label: string
  hint: string
  icon: ReactNode
  tone: string
  disabled: boolean
  onClick: () => void
}

function DeployButton({ label, hint, icon, tone, disabled, onClick }: DeployButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition disabled:cursor-not-allowed disabled:opacity-40 ${tone}`}
    >
      <span className="flex min-w-0 items-center gap-2.5">
        <span aria-hidden="true">{icon}</span>
        <span className="min-w-0">
          <span className="block truncate text-xs font-semibold">{label}</span>
          <span className="block font-mono text-[9px] uppercase tracking-[0.1em] opacity-60">{hint}</span>
        </span>
      </span>
      <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
    </button>
  )
}
