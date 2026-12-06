import { Crosshair, Droplets, FlaskConical, Magnet, ShieldCheck, Wrench } from 'lucide-react'

const PILLARS = [
  {
    icon: Droplets,
    title: '100% washable hardware',
    copy: 'IP68-sealed motors and silicone treads let you rinse the unit under the faucet or send the catch bay through the dishwasher.',
    tone: 'border-cyan-400/20 bg-cyan-400/[0.06] text-cyan-300',
  },
  {
    icon: Magnet,
    title: 'Baitable by roaches',
    copy: 'Baitable Noids emit species-specific aggregation pheromones, so the room walks into the sealed chamber while you sleep.',
    tone: 'border-emerald-400/20 bg-emerald-400/[0.06] text-emerald-300',
  },
  {
    icon: Crosshair,
    title: 'Precision killer antroids',
    copy: 'Six-legged micro-hunters patrol baseboards, under-fridge gaps, and ant trails with 120 fps optical recognition.',
    tone: 'border-lime-400/20 bg-lime-400/[0.06] text-lime-300',
  },
] as const

const PHASES = [
  {
    phase: 'Phase 01',
    title: 'Batch 1 tooling',
    copy: 'Backers pick a line. The factory pretends to warm up the silicone ovens.',
  },
  {
    phase: 'Phase 02',
    title: 'Test-kitchen trials',
    copy: 'Noids patrol a staged kitchen. Roaches are invited, politely.',
  },
  {
    phase: 'Phase 03',
    title: 'Open firmware',
    copy: 'SDK, spare legs, and a lure API for the community to improve.',
  },
] as const

export function MissionSection() {
  return (
    <section id="mission" className="border-t border-slate-800/80 bg-slate-900/30 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-lime-400">Why roachnoids</span>
          <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Clean homes without the toxic fog.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            Chemical sprays leave residue, smell like a chemistry lab, and ask you to evacuate your own kitchen.
            Roachnoids take a different route: remove the intruders, then rinse clean.
          </p>
        </div>

        <div className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-3">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon
            return (
              <div key={pillar.title} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-6">
                <span className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${pillar.tone}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-white">{pillar.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{pillar.copy}</p>
              </div>
            )
          })}
        </div>

        <div className="relative mt-8 overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 p-6 shadow-2xl sm:p-8">
          <div
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-lime-400/10 blur-[90px]"
            aria-hidden="true"
          />
          <div className="relative grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:items-center">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-400">Mission control</span>
              <h3 className="mt-1.5 text-2xl font-extrabold text-white">A cleaner floor, by design.</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                The demo roadmap is short on purpose: pick a robot, test it in the simulator, and let the fictional
                factory worry about the rest.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-emerald-300">
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  Pet-safe spec
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-cyan-300">
                  <Wrench className="h-3 w-3" aria-hidden="true" />
                  Open hardware
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-amber-300">
                  <FlaskConical className="h-3 w-3" aria-hidden="true" />
                  Zero toxins
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {PHASES.map((phase) => (
                <div key={phase.phase} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                  <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-lime-400">{phase.phase}</p>
                  <p className="mt-1 text-sm font-bold text-white">{phase.title}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{phase.copy}</p>
                </div>
              ))}
            </div>
          </div>
          <p className="relative mt-6 border-t border-slate-800 pt-4 font-mono text-[9px] uppercase tracking-[0.14em] text-slate-600">
            Demo roadmap. No hardware is actually shipping. No roaches were consulted.
          </p>
        </div>
      </div>
    </section>
  )
}
