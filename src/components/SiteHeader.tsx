import { ArrowRight, BugOff, Wallet } from 'lucide-react'
import { useAnimatedNumber } from '@/hooks/useAnimatedNumber'
import { formatMoney } from '@/lib/funding'

interface SiteHeaderProps {
  raised: number
  goal: number
  percent: number
  pledgeCount: number
  onOpenPledges: () => void
}

const NAV_LINKS = [
  { href: '#campaigns', label: 'Fleet' },
  { href: '#facts', label: 'Field Notes' },
  { href: '#builder', label: 'Studio' },
  { href: '#simulator', label: 'Simulator' },
  { href: '#mission', label: 'Mission' },
] as const

export function SiteHeader({ raised, goal, percent, pledgeCount, onOpenPledges }: SiteHeaderProps) {
  const animatedRaised = useAnimatedNumber(raised)
  const width = Math.min(100, Math.max(0, percent))

  return (
    <header className="glass-nav sticky top-0 z-40 border-b border-slate-800/80">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <a href="#top" className="group flex items-center gap-2.5" aria-label="Roachnoids home">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime-400 text-slate-950 shadow-lg shadow-lime-400/25 transition group-hover:scale-105">
            <BugOff className="h-5 w-5" aria-hidden="true" />
          </span>
          <span>
            <span className="block font-display text-base font-extrabold uppercase tracking-wider text-white">
              roachnoids<span className="text-lime-400">.com</span>
            </span>
            <span className="hidden font-mono text-[9px] uppercase tracking-[0.2em] text-slate-400 sm:block">
              Autonomous pest robotics
            </span>
          </span>
        </a>

        <nav className="hidden items-center gap-5 text-[13px] font-medium text-slate-300 lg:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="transition hover:text-lime-400">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <div className="hidden items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-1.5 xl:flex">
            <div>
              <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-slate-500">Community fund</p>
              <p className="font-mono text-xs font-bold text-white">
                {formatMoney(animatedRaised)}
                <span className="font-normal text-slate-500"> / {formatMoney(goal)}</span>
              </p>
            </div>
            <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-800" aria-hidden="true">
              <div
                className="h-full rounded-full bg-gradient-to-r from-lime-400 to-cyan-400 transition-[width] duration-700"
                style={{ width: `${width}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenPledges}
            className="btn-cyber-ghost relative inline-flex items-center gap-2 border border-cyan-400/40 bg-slate-900/90 px-3 py-2 text-[10px] font-bold text-cyan-200 transition hover:border-cyan-300 hover:text-white sm:px-3.5 sm:text-[11px]"
            aria-label={`Open my pledges, ${pledgeCount} reservation${pledgeCount === 1 ? '' : 's'}`}
          >
            <Wallet className="h-4 w-4 text-cyan-400" aria-hidden="true" />
            <span className="hidden sm:inline">My Pledges</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded bg-lime-400 px-1.5 text-[11px] font-extrabold text-slate-950">
              {pledgeCount}
            </span>
          </button>

          <a
            href="#campaigns"
            className="btn-cyber hidden items-center gap-1.5 bg-lime-400 px-4 py-2 text-[11px] font-extrabold text-slate-950 transition hover:bg-lime-300 sm:inline-flex"
          >
            <span>Back a robot</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="relative h-0.5 w-full bg-slate-900" aria-hidden="true">
        <div
          className="h-full bg-gradient-to-r from-lime-400 via-emerald-300 to-cyan-400 transition-[width] duration-700"
          style={{ width: `${width}%` }}
        />
      </div>
    </header>
  )
}
