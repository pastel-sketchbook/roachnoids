import { ArrowUpRight, BugOff, GitBranch } from 'lucide-react'

const LINKS = [
  { href: '#campaigns', label: 'Fleet campaigns' },
  { href: '#facts', label: 'Field notes' },
  { href: '#builder', label: 'Build studio' },
  { href: '#simulator', label: 'Patrol simulator' },
  { href: '#mission', label: 'Mission' },
] as const

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-800/80 bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime-400 text-slate-950">
                <BugOff className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="font-display text-base font-extrabold uppercase tracking-wider text-white">
                roachnoids<span className="text-lime-400">.com</span>
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              A fictional open-hardware crowdfunding lab for polite little robots that keep the kitchen floor
              roach-free. No payments, no accounts, no persistence — just a very committed demo.
            </p>
            <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500">
              Zero toxins · Zero API keys · Zero actual roaches
            </p>
          </div>

          <nav aria-label="Footer">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">Lab directory</p>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              {LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="inline-flex items-center gap-1.5 transition hover:text-lime-400">
                    {link.label}
                    <ArrowUpRight className="h-3 w-3 opacity-50" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">Build notes</p>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li>React 19 + Vite 8</li>
              <li>Tailwind 4 + daisyUI 5</li>
              <li>Canvas 2D patrol sim</li>
              <li>Bun tests + Biome checks</li>
            </ul>
            <p className="mt-5 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500">
              <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
              Fictional repository
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-slate-800/80 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 roachnoids.com. A fictional crowdfunding concept, built for the bit.</p>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em]">Batch 1 · Demo hardware · No shipping</p>
        </div>
      </div>
    </footer>
  )
}
