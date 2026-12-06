import { Droplets, Footprints, Gauge, History, Layers, Timer } from 'lucide-react'
import { facts } from '@/data/facts'
import type { Fact } from '@/lib/types'

const ICONS = {
  history: History,
  gauge: Gauge,
  timer: Timer,
  droplets: Droplets,
  footprints: Footprints,
  layers: Layers,
} as const

const ACCENTS: Record<Fact['accent'], { border: string; text: string; glow: string; icon: string; label: string }> = {
  lime: {
    border: 'hover:border-lime-400/50',
    text: 'text-lime-300',
    glow: 'bg-lime-400/15',
    icon: 'border-lime-400/30 bg-lime-400/10 text-lime-300',
    label: 'text-lime-400',
  },
  cyan: {
    border: 'hover:border-cyan-400/50',
    text: 'text-cyan-300',
    glow: 'bg-cyan-400/15',
    icon: 'border-cyan-400/30 bg-cyan-400/10 text-cyan-300',
    label: 'text-cyan-400',
  },
  emerald: {
    border: 'hover:border-emerald-400/50',
    text: 'text-emerald-300',
    glow: 'bg-emerald-400/15',
    icon: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300',
    label: 'text-emerald-400',
  },
  amber: {
    border: 'hover:border-amber-400/50',
    text: 'text-amber-300',
    glow: 'bg-amber-400/15',
    icon: 'border-amber-400/30 bg-amber-400/10 text-amber-300',
    label: 'text-amber-400',
  },
  violet: {
    border: 'hover:border-violet-400/50',
    text: 'text-violet-300',
    glow: 'bg-violet-400/15',
    icon: 'border-violet-400/30 bg-violet-400/10 text-violet-300',
    label: 'text-violet-400',
  },
  rose: {
    border: 'hover:border-rose-400/50',
    text: 'text-rose-300',
    glow: 'bg-rose-400/15',
    icon: 'border-rose-400/30 bg-rose-400/10 text-rose-300',
    label: 'text-rose-400',
  },
}

export function WowFacts() {
  return (
    <section id="facts" className="relative border-y border-slate-800/80 bg-slate-900/30 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-400">
              Field notes / weird bug facts
            </span>
            <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              The roaches are winning the biology round.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              We are not making this up — the roach facts are real, sourced, and stranger than the robots. Read them,
              groan at the puns, then fund something with a laser pointer.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
            {[
              ['320M', 'years'],
              ['0', 'sprays'],
              ['6', 'facts'],
            ].map(([value, label]) => (
              <div key={label} className="text-center">
                <p className="font-display text-lg font-bold text-white">{value}</p>
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {facts.map((fact, index) => {
            const Icon = ICONS[fact.icon]
            const accent = ACCENTS[fact.accent]
            return (
              <article
                key={fact.id}
                className={`group relative overflow-hidden rounded-3xl border border-slate-800 bg-slate-950/75 p-6 transition duration-300 hover:-translate-y-0.5 ${accent.border}`}
              >
                <div
                  className={`pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full blur-3xl ${accent.glow}`}
                  aria-hidden="true"
                />
                <div className="relative flex items-start justify-between gap-3">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl border ${accent.icon}`}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-slate-600">
                    FN-{String(index + 1).padStart(2, '0')}
                  </span>
                </div>

                <p className={`mt-5 font-mono text-[9px] uppercase tracking-[0.18em] ${accent.label}`}>
                  {fact.metricLabel}
                </p>
                <p className={`mt-1 font-display text-4xl font-black tracking-tight ${accent.text}`}>{fact.metric}</p>
                <h3 className="mt-2 text-lg font-bold leading-snug text-white">{fact.headline}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{fact.detail}</p>

                <div className="mt-4 rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-3.5 py-3">
                  <span className="font-mono text-[8px] font-bold uppercase tracking-[0.18em] text-rose-300/80">
                    Pun intended
                  </span>
                  <p className="mt-1 text-sm font-semibold italic text-slate-200">“{fact.pun}”</p>
                </div>

                <p className="mt-3 font-mono text-[9px] uppercase leading-relaxed tracking-[0.08em] text-slate-600">
                  Source: {fact.source}
                </p>
              </article>
            )
          })}
        </div>

        <p className="mt-6 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-slate-600">
          Bug biology is real. The robots, prices, and pheromone APIs are fiction.
        </p>
      </div>
    </section>
  )
}
