import { ArrowRight, Bot, Sparkles, Wrench } from 'lucide-react'
import { useEffect, useState } from 'react'
import { facts } from '@/data/facts'
import { useAnimatedNumber } from '@/hooks/useAnimatedNumber'
import { formatMoney, formatPercent } from '@/lib/funding'
import type { ActivityEntry, FundingTotals } from '@/lib/types'

interface HeroProps {
  totals: FundingTotals
  latestActivity: ActivityEntry | null
}

export function Hero({ totals, latestActivity }: HeroProps) {
  const animatedRaised = useAnimatedNumber(totals.raised, 900)
  const animatedBackers = useAnimatedNumber(totals.backers, 900)
  const [factIndex, setFactIndex] = useState(0)
  const fact = facts[factIndex] ?? facts[0]
  const barWidth = Math.min(100, Math.max(0, totals.progress * 100))

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (media.matches) {
      return
    }
    const interval = window.setInterval(() => {
      setFactIndex((current) => (current + 1) % facts.length)
    }, 9000)
    return () => window.clearInterval(interval)
  }, [])

  return (
    <section id="top" className="grid-bg relative overflow-hidden border-b border-slate-800/80">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -top-48 left-[10%] h-[28rem] w-[28rem] rounded-full bg-lime-400/10 blur-[120px]" />
        <div className="absolute right-[5%] top-24 h-[22rem] w-[22rem] rounded-full bg-cyan-400/10 blur-[110px]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-slate-950 to-transparent" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8 lg:pb-24 lg:pt-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-lime-400/30 bg-lime-400/10 px-3.5 py-1 text-[11px] font-semibold text-lime-300">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-lime-400" />
              </span>
              Global crowdfunding sprint · zero-toxin robotics
            </div>

            <h1 className="mt-5 text-4xl font-black leading-[1.06] tracking-tight text-white sm:text-5xl xl:text-6xl">
              End the Roach Era.
              <span className="mt-1 block bg-gradient-to-r from-lime-300 via-emerald-300 to-cyan-300 bg-clip-text text-transparent">
                Fund Autonomous Noids.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Back open-hardware robots engineered to lure, intercept, and neutralize roaches without chemical sprays.
              From <strong className="text-white">washable roachnoids</strong> to{' '}
              <strong className="text-white">baitable noids</strong> and{' '}
              <strong className="text-white">killer antroids</strong>.
            </p>

            <div className="mt-7 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-2xl shadow-black/30">
              <div className="mb-3 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">
                    Total community funded
                  </p>
                  <p className="mt-0.5 font-mono text-3xl font-black tracking-tight text-white">
                    {formatMoney(animatedRaised)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-[11px] text-slate-400">Goal {formatMoney(totals.goal)}</p>
                  <p className="font-mono text-sm font-bold text-lime-400">{formatPercent(totals.percent)} funded</p>
                </div>
              </div>

              <div
                className="relative h-3 w-full overflow-hidden rounded-full bg-slate-800"
                role="progressbar"
                aria-label="Global community funding progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(totals.percent)}
              >
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-lime-400 via-emerald-300 to-cyan-400 transition-[width] duration-700"
                  style={{ width: `${barWidth}%` }}
                />
                <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent_0,transparent_23px,rgba(2,6,23,.3)_23px,rgba(2,6,23,.3)_24px)] opacity-40" />
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3 border-t border-slate-800 pt-3">
                <div>
                  <p className="font-mono text-lg font-bold text-white">{animatedBackers.toLocaleString('en-US')}</p>
                  <p className="text-[11px] text-slate-400">Backers worldwide</p>
                </div>
                <div>
                  <p className="font-mono text-lg font-bold text-cyan-300">{totals.campaigns}</p>
                  <p className="text-[11px] text-slate-400">Live campaigns</p>
                </div>
                <div>
                  <p className="font-mono text-lg font-bold text-emerald-300">
                    {totals.endingInDays === null ? '—' : `${totals.endingInDays} days`}
                  </p>
                  <p className="text-[11px] text-slate-400">Batch 1 cutoff</p>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-slate-800/80 bg-slate-950/70 px-3 py-2">
                <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-lime-400">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-lime-400" aria-hidden="true" />
                  Live
                </span>
                <p className="min-w-0 flex-1 truncate text-[11px] text-slate-400">
                  {latestActivity ? (
                    <>
                      <strong className="font-semibold text-slate-200">{latestActivity.backer}</strong> backed{' '}
                      <span className="text-slate-300">{latestActivity.campaignName}</span> · {latestActivity.tierName}{' '}
                      ×{latestActivity.quantity}
                    </>
                  ) : (
                    'Waiting for the first backer of this session. The floor is suspiciously quiet.'
                  )}
                </p>
                {latestActivity ? (
                  <span className="shrink-0 font-mono text-[11px] font-bold text-lime-300">
                    {formatMoney(latestActivity.total)}
                  </span>
                ) : null}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#campaigns"
                className="btn-cyber inline-flex items-center gap-2 bg-lime-400 px-5 py-3 text-[11px] font-extrabold text-slate-950 transition hover:bg-lime-300"
              >
                <Bot className="h-4 w-4" aria-hidden="true" />
                Explore robot fleet
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href="#builder"
                className="btn-cyber-ghost inline-flex items-center gap-2 border border-cyan-400/50 bg-slate-900/90 px-5 py-3 text-[11px] font-bold text-cyan-200 transition hover:border-cyan-300 hover:bg-slate-800"
              >
                <Wrench className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                Imagine &amp; build a noid
              </a>
            </div>

            <div className="mt-6 rounded-2xl border border-slate-800/80 bg-slate-900/55 p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-slate-500">
                  <Sparkles className="h-3 w-3 text-lime-400" aria-hidden="true" />
                  Field note {String(factIndex + 1).padStart(2, '0')} / {String(facts.length).padStart(2, '0')}
                </span>
                <span className="rounded border border-rose-400/30 bg-rose-400/10 px-2 py-0.5 font-mono text-[8px] font-bold uppercase tracking-[0.16em] text-rose-300">
                  Pun intended
                </span>
              </div>
              <p className="mt-2 text-sm font-semibold text-slate-200">
                <span className="font-display text-base text-lime-300">{fact?.metric}</span> — {fact?.headline}
              </p>
              <p className="mt-1 text-xs italic text-slate-400">“{fact?.pun}”</p>
              <fieldset className="mt-3 flex items-center gap-1.5 border-0 p-0">
                <legend className="sr-only">Field note selector</legend>
                {facts.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={index === factIndex}
                    aria-label={`Show field note: ${item.headline}`}
                    onClick={() => setFactIndex(index)}
                    className="group inline-flex h-4 w-4 items-center justify-center"
                  >
                    <span
                      className={`block h-1.5 rounded-full transition-all ${
                        index === factIndex ? 'w-5 bg-lime-400' : 'w-1.5 bg-slate-700 group-hover:bg-slate-500'
                      }`}
                    />
                  </button>
                ))}
              </fieldset>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative">
              <div
                className="absolute -inset-4 rounded-[2.2rem] bg-gradient-to-tr from-lime-400/15 via-transparent to-cyan-400/15 blur-2xl"
                aria-hidden="true"
              />
              <div className="relative overflow-hidden rounded-3xl border border-slate-700/80 bg-slate-900 shadow-2xl shadow-black/40">
                <img
                  src="images/hero-fleet.jpg"
                  alt="Autonomous roachnoid fleet patrolling a modern kitchen floor at night"
                  className="aspect-[16/10] w-full object-cover"
                  fetchPriority="high"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/15 to-transparent" />

                <div className="absolute left-4 top-4 flex items-center gap-2 rounded-lg border border-white/10 bg-slate-950/75 px-2.5 py-1.5 backdrop-blur-md">
                  <span className="h-2 w-2 rounded-full bg-lime-400" aria-hidden="true" />
                  <span className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-white">
                    Night-patrol swarm v2.4
                  </span>
                </div>
                <div className="absolute right-4 top-4 rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-cyan-200 backdrop-blur-md">
                  Pet-safe
                </div>

                <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/10 bg-slate-950/80 p-3.5 backdrop-blur-md">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-slate-400">
                      Floor link / sector k-9
                    </span>
                    <span className="font-mono text-[10px] font-bold text-lime-300">99.2% target lock</span>
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {[
                      ['0', 'sprays'],
                      ['IP68', 'washable'],
                      ['14h', 'runtime'],
                    ].map(([value, label]) => (
                      <div key={label} className="rounded-lg border border-slate-800 bg-slate-900/70 px-2 py-1.5">
                        <p className="font-mono text-sm font-bold text-white">{value}</p>
                        <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-slate-500">{label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3">
                {[
                  ['BIO-MIMETIC', 'lure logic'],
                  ['SILENT', 'cryo capture'],
                  ['OPEN', 'firmware'],
                ].map(([value, label]) => (
                  <div key={label} className="rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-2.5">
                    <p className="font-mono text-[10px] font-bold tracking-[0.12em] text-slate-200">{value}</p>
                    <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500">{label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
