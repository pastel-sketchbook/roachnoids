import { RefreshCw, Rocket, ShieldCheck, Sparkles, Timer, Wrench } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import {
  computeBuildStats,
  computeCampaignGoal,
  computeRuntimeHours,
  computeUnitPrice,
  createRewardTiers,
  DEFAULT_BUILD_CONFIG,
  DOCTRINES,
  generateCodename,
  generatePitch,
  getDoctrine,
  getLocomotion,
  getSensor,
  getTool,
  LOCOMOTIONS,
  SENSORS,
  TOOLS,
} from '@/lib/builder'
import { formatMoney } from '@/lib/funding'
import { getPalette, PALETTES } from '@/lib/palettes'
import type { BuildConfig, DoctrineId, LocomotionId, SensorId, ToolId } from '@/lib/types'
import { RobotArt } from './RobotArt'
import { StatBars } from './StatBars'

export interface BuilderLaunch {
  config: BuildConfig
  name: string
  pitch: string
}

interface BuilderStudioProps {
  onLaunch: (build: BuilderLaunch) => void
}

const UNIT_COUNTS = [1, 2, 4] as const

export function BuilderStudio({ onLaunch }: BuilderStudioProps) {
  const [config, setConfig] = useState<BuildConfig>(DEFAULT_BUILD_CONFIG)
  const [name, setName] = useState(() => generateCodename(DEFAULT_BUILD_CONFIG))
  const [pitch, setPitch] = useState(() => generatePitch(DEFAULT_BUILD_CONFIG))
  const [nameEdited, setNameEdited] = useState(false)
  const [pitchEdited, setPitchEdited] = useState(false)

  const doctrine = getDoctrine(config.doctrine)
  const locomotion = getLocomotion(config.locomotion)
  const tool = getTool(config.tool)
  const sensor = getSensor(config.sensor)
  const palette = getPalette(config.paletteId)
  const stats = computeBuildStats(config)
  const unitPrice = computeUnitPrice(config)
  const goal = computeCampaignGoal(unitPrice)
  const runtime = computeRuntimeHours(config)
  const generatedName = generateCodename(config)
  const generatedPitch = generatePitch(config)
  const blueprintName = name.trim() || generatedName
  const blueprintPitch = pitch.trim() || generatedPitch
  const tiers = createRewardTiers(config, blueprintName)

  const updateConfig = (patch: Partial<BuildConfig>) => {
    const next = { ...config, ...patch }
    setConfig(next)
    if (!nameEdited) {
      setName(generateCodename(next))
    }
    if (!pitchEdited) {
      setPitch(generatePitch(next))
    }
  }

  const resetBuild = () => {
    setConfig(DEFAULT_BUILD_CONFIG)
    setName(generateCodename(DEFAULT_BUILD_CONFIG))
    setPitch(generatePitch(DEFAULT_BUILD_CONFIG))
    setNameEdited(false)
    setPitchEdited(false)
  }

  const autoCopy = () => {
    setName(generatedName)
    setPitch(generatedPitch)
    setNameEdited(false)
    setPitchEdited(false)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onLaunch({
      config,
      name: (name.trim() || generatedName).slice(0, 36),
      pitch: (pitch.trim() || generatedPitch).slice(0, 180),
    })
  }

  return (
    <section id="builder" className="border-y border-slate-800/80 bg-slate-900/40 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-400">Open-hardware studio</span>
          <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Imagine &amp; build your own noid.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            Mix a doctrine, locomotion, neutralizer, sensor pack, and signal palette. The studio computes the stats,
            unit price, campaign goal, and reward tiers — then launches the concept straight onto the live board.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-3xl border border-slate-800 bg-slate-900 p-5 shadow-xl sm:p-6 lg:col-span-7"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <div className="mb-1.5 flex items-center justify-between gap-3">
                  <label
                    htmlFor="build-name"
                    className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400"
                  >
                    Robot codename
                  </label>
                  <span className="font-mono text-[9px] text-slate-500">{name.length}/36</span>
                </div>
                <input
                  id="build-name"
                  type="text"
                  maxLength={36}
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value)
                    setNameEdited(true)
                  }}
                  onBlur={() => {
                    if (!name.trim()) {
                      setName(generatedName)
                      setNameEdited(false)
                    }
                  }}
                  placeholder={generatedName}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white transition placeholder:text-slate-600 focus:border-lime-400 focus:outline-none"
                />
                <p className="mt-1.5 text-[11px] text-slate-500">
                  Auto-generated from your config. Leave it blank to use the deterministic codename.
                </p>
              </div>

              <PartSelect
                id="build-doctrine"
                label="Chassis doctrine"
                value={config.doctrine}
                cost={doctrine.cost}
                description={doctrine.description}
                options={DOCTRINES}
                onChange={(value) => updateConfig({ doctrine: value as DoctrineId })}
              />
              <PartSelect
                id="build-locomotion"
                label="Locomotion"
                value={config.locomotion}
                cost={locomotion.cost}
                description={locomotion.description}
                options={LOCOMOTIONS}
                onChange={(value) => updateConfig({ locomotion: value as LocomotionId })}
              />
              <PartSelect
                id="build-tool"
                label="Neutralization module"
                value={config.tool}
                cost={tool.cost}
                description={tool.description}
                options={TOOLS}
                onChange={(value) => updateConfig({ tool: value as ToolId })}
              />
              <PartSelect
                id="build-sensor"
                label="Bait &amp; targeting"
                value={config.sensor}
                cost={sensor.cost}
                description={sensor.description}
                options={SENSORS}
                onChange={(value) => updateConfig({ sensor: value as SensorId })}
              />
            </div>

            <fieldset>
              <legend className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400">
                Signal palette
              </legend>
              <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
                {PALETTES.map((item) => {
                  const selected = item.id === config.paletteId
                  return (
                    <label
                      key={item.id}
                      className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border px-2 py-2.5 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-lime-400/70 ${
                        selected
                          ? 'border-lime-400 bg-lime-400/10'
                          : 'border-slate-800 bg-slate-950 hover:border-slate-600'
                      }`}
                    >
                      <input
                        type="radio"
                        name="build-palette"
                        value={item.id}
                        checked={selected}
                        onChange={() => updateConfig({ paletteId: item.id })}
                        className="sr-only"
                      />
                      <span
                        className="h-5 w-5 rounded-full border border-white/20"
                        style={{ background: `linear-gradient(135deg, ${item.primary}, ${item.accent})` }}
                        aria-hidden="true"
                      />
                      <span className="text-center font-mono text-[8px] uppercase tracking-[0.08em] text-slate-400">
                        {item.label}
                      </span>
                    </label>
                  )
                })}
              </div>
            </fieldset>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-3">
                <label
                  htmlFor="build-pitch"
                  className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400"
                >
                  Mission pitch
                </label>
                <span className="font-mono text-[9px] text-slate-500">{pitch.length}/180</span>
              </div>
              <textarea
                id="build-pitch"
                rows={2}
                maxLength={180}
                value={pitch}
                onChange={(event) => {
                  setPitch(event.target.value)
                  setPitchEdited(true)
                }}
                onBlur={() => {
                  if (!pitch.trim()) {
                    setPitch(generatedPitch)
                    setPitchEdited(false)
                  }
                }}
                placeholder={generatedPitch}
                className="w-full resize-none rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm leading-relaxed text-white transition placeholder:text-slate-600 focus:border-lime-400 focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-4 border-t border-slate-800 pt-5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={autoCopy}
                  className="btn-cyber-ghost inline-flex items-center gap-1.5 border border-slate-700 bg-slate-950 px-3 py-2 text-[9px] font-bold text-slate-300 transition hover:border-cyan-400/60 hover:text-white"
                >
                  <Sparkles className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                  Auto-name &amp; pitch
                </button>
                <button
                  type="button"
                  onClick={resetBuild}
                  className="btn-cyber-ghost inline-flex items-center gap-1.5 border border-slate-700 bg-slate-950 px-3 py-2 text-[9px] font-bold text-slate-300 transition hover:border-slate-500 hover:text-white"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset config
                </button>
                <span className="inline-flex items-center gap-1.5 text-[10px] text-slate-500">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  Chemical-free spec
                </span>
              </div>

              <button
                type="submit"
                className="btn-cyber btn-cyber-cyan inline-flex w-full items-center justify-center gap-2 bg-cyan-400 px-6 py-3.5 text-[11px] font-extrabold text-slate-950 transition hover:bg-cyan-300"
              >
                <Rocket className="h-4 w-4" aria-hidden="true" />
                Launch concept to crowdfunding
              </button>
            </div>
          </form>

          <aside className="lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
            <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-950 p-5 shadow-xl sm:p-6">
              <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
                <div className="min-w-0">
                  <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-lime-400">
                    Live hardware blueprint
                  </span>
                  <h3 className="truncate font-display text-xl font-extrabold text-white">{blueprintName}</h3>
                </div>
                <span className="shrink-0 rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-2 py-1 font-mono text-[8px] font-bold uppercase tracking-[0.12em] text-cyan-300">
                  {doctrine.badge}
                </span>
              </div>

              <div className="relative my-4 flex h-44 items-center justify-center overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/50">
                <div
                  className="absolute inset-0 opacity-60"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, rgba(148,163,184,.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,.08) 1px, transparent 1px)',
                    backgroundSize: '24px 24px',
                  }}
                />
                <div
                  className="absolute inset-0"
                  style={{ background: `radial-gradient(circle at 50% 55%, ${palette.primary}20, transparent 60%)` }}
                />
                <RobotArt
                  variant={config.doctrine}
                  palette={palette}
                  animated
                  title={`${blueprintName} live blueprint`}
                  className="relative h-full w-full max-w-[320px] p-3"
                />
              </div>

              <StatBars
                stats={[
                  { label: 'Mobility', value: stats.speed },
                  { label: 'Stealth', value: stats.stealth },
                  { label: 'Power', value: stats.power },
                  { label: 'Endurance', value: stats.autonomy },
                ]}
                className="grid grid-cols-2 gap-x-4 gap-y-3"
              />

              <div className="mt-4 grid grid-cols-3 gap-2">
                <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
                  <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-slate-500">Est. pledge</p>
                  <p className="font-mono text-base font-bold text-white">{formatMoney(unitPrice)}</p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
                  <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-slate-500">Goal</p>
                  <p className="font-mono text-base font-bold text-lime-400">{formatMoney(goal)}</p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
                  <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-slate-500">Runtime</p>
                  <p className="inline-flex items-center gap-1 font-mono text-base font-bold text-cyan-300">
                    <Timer className="h-3 w-3" aria-hidden="true" />
                    {runtime}h
                  </p>
                </div>
              </div>

              <div className="mt-4 border-t border-slate-800 pt-4">
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">
                  Generated reward tiers
                </p>
                <div className="mt-2 space-y-2">
                  {tiers.map((tier, index) => (
                    <div
                      key={tier.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/50 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-white">
                          {UNIT_COUNTS[index]}× {tier.name}
                        </p>
                        <p className="truncate text-[10px] text-slate-500">{tier.description}</p>
                      </div>
                      <p className="shrink-0 font-mono text-xs font-bold text-lime-400">{formatMoney(tier.price)}</p>
                    </div>
                  ))}
                </div>
              </div>

              <p className="mt-4 line-clamp-3 border-t border-slate-800 pt-3 text-xs leading-relaxed text-slate-400">
                {blueprintPitch}
              </p>
            </div>

            <p className="mt-3 flex items-center justify-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-slate-600">
              <Wrench className="h-3 w-3" aria-hidden="true" />
              Launching adds a $0 / 30-day campaign to the board
            </p>
          </aside>
        </div>
      </div>
    </section>
  )
}

interface PartOption {
  id: string
  label: string
  cost: number
}

interface PartSelectProps {
  id: string
  label: string
  value: string
  cost: number
  description: string
  options: readonly PartOption[]
  onChange: (value: string) => void
}

function PartSelect({ id, label, value, cost, description, options, onChange }: PartSelectProps) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <label htmlFor={id} className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400">
          {label}
        </label>
        <span className="font-mono text-[9px] text-slate-500">+{formatMoney(cost)}</span>
      </div>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white transition focus:border-lime-400 focus:outline-none"
      >
        {options.map((option) => (
          <option key={option.id} value={option.id} className="bg-slate-900">
            {option.label}
          </option>
        ))}
      </select>
      <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-slate-500">{description}</p>
    </div>
  )
}
