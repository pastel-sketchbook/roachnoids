# Roachnoids

**End the Roach Era. Fund Autonomous Noids.**

Roachnoids is a fictional crowdfunding storefront for polite little robots that
defend the kitchen floor. Washable scrubbers, pheromone bait pods, six-legged
micro-hunters — pick a reward tier, build your own noid, then drop a lure and
watch the squad work.

No sprays. No toxins. No backend. Plenty of legs.

- **Live site:** https://pastel-sketchbook.github.io/roachnoids/
- **Repository:** https://github.com/pastel-sketchbook/roachnoids

> **Status:** 46 tests green · 4 seeded campaigns · $418,920 raised
> (fictionally) · 0 API keys · 1 very brave floor

Jump to: [Quick start](#quick-start) · [What's inside](#whats-inside) ·
[How it's wired](#how-its-wired) · [Quality gate](#quality-gate) ·
[Calling all brave men](#calling-all-brave-men)

## Quick start

You need [Bun](https://bun.sh) and a modern browser with Canvas 2D. No database,
no `.env`, no account, no pesticide license.

```sh
bun install
bun run dev
```

Open **http://localhost:5173**. That's it. The whole lab runs on the client.

Production build:

```sh
bun run build     # type-check + static build to dist/
bun run preview   # serve the built site locally
```

### Your first five minutes

1. Hit **Back This Unit** on AquaScrub R-01, pick a tier, and watch the stock,
   total, and global funding meter move.
2. Open **My Pledges** and confirm the session remembers your reservations.
3. Scroll to **Imagine & Build**, choose a doctrine and palette, then launch
   your own noid onto the board.
4. In the **Kitchen Floor Patrol Simulator**, deploy it and click anywhere on
   the floor to drop a pheromone lure.
5. Read **Field Notes**, groan at the puns, and try not to respect the roaches.

## The fleet

| Line | Job | Seeded flagships |
|---|---|---|
| **Washable Roachnoids** | IP68, rinse-safe scrubbers | AquaScrub R-01, DrainSweep S-02 |
| **Baitable Noids** | Pheromone pods that let the roaches come to them | LureCore B-04 |
| **Killer Antroids** | Six-legged, 120 fps micro-hunters | ApexSix A-09 |
| **Community Builds** | Whatever you invent in the studio | Your codename here |

## What's inside

- **Campaign board** — filter by line (`All Units`, `Washable`, `Baitable`,
  `Antroids`, `Community`) and sort by funding, urgency, recency, goal progress,
  or entry price.
- **Reward tiers** — quantity steppers bounded by live stock, inline
  confirmation, and a session-only pledge drawer. Pledging reduces stock, adds a
  backer, and feeds the same reducer that drives every meter.
- **Live funding ticker** — deterministic ambient backers pledge every ~8
  seconds and populate the ticker, so the header and hero meters keep moving
  without a backend.
- **Imagine & Build studio** — mix a doctrine, locomotion, neutralizer, sensor
  pack, and palette. The studio derives stats, unit price, a campaign goal, and
  three reward tiers; launch it and the concept joins the board with a
  matching simulator deploy slot.
- **Kitchen Floor Patrol** — a Canvas 2D world with a fixed 60 Hz step, up to 60
  roaches, 8 robots, 14-second lures, catch cooldowns, splats, and a starter
  squad. Click the floor (or press **Lure Center**) and watch the stampede.
- **Field notes** — six real, sourced roach-biology facts with intentional
  puns and a clear "pun intended" stamp.
- **Mission** — the toxin-free case, three doctrine pillars, and the entirely
  fictional roadmap.

Accessibility is part of the build: dialogs and the drawer trap focus and close
on `Escape`, canvas actions have button equivalents, controls are labelled,
focus is visible, and animation respects `prefers-reduced-motion`.

## How it's wired

```text
src/
├── data/          # Seed campaigns, reward tiers, sourced facts
├── lib/           # Pure, tested logic: funding, builder, simulator, RNG
├── hooks/         # Reducer wiring, animated numbers, dialog accessibility
└── components/    # React presentation + the canvas scene
```

**Stack:** React 19 · Vite 8 · Tailwind CSS 4 + daisyUI 5 · Canvas 2D ·
Bun test · Bun fmt/lint · Playwright (screenshots only)

| Module | Responsibility |
|---|---|
| `lib/funding.ts` | Money formatting, aggregates, filters, sorts, stock-guarded reducer |
| `lib/builder.ts` | Parts catalog, stat clamping, pricing, goal + tier math, naming |
| `lib/simulator.ts` | Seeded world, fixed-step movement, lures, catches, caps |
| `lib/rng.ts` | FNV-1a string hash + mulberry32 PRNG |
| `data/campaigns.ts` | The four seeded flagships and their reward tiers |
| `data/facts.ts` | Six facts, sources, headlines, and puns |
| `hooks/useFunding.ts` | Owns funding state and schedules ambient backers |

### The rules of the floor

- **Totals are derived.** `aggregateFunding()` recomputes the global meter from
  campaign state, so the header, hero, and cards can never disagree.
- **Stock is sacred.** Every pledge path — human or ambient — goes through the
  same reducer guard. A tier can sell out, but it can never go negative.
- **Deterministic or it didn't happen.** Campaigns, ambient backers, auto-names,
  roach spawns, and the simulation use fixed data or seeded RNG. No
  `Math.random()` for anything the UI or tests can observe.
- **Money is whole USD.** No floats, no cents, round only at display boundaries.
- **Pure logic, thin components.** The rules live in `src/lib/` with tests;
  components compose them instead of reimplementing them.
- **Local and key-free.** Fonts, renders, and code all ship with the app. No
  secrets, no remote assets, no services.
- **Facts first, puns second.** Every field note has a real source; every joke
  is clearly ours.

## Quality gate

```sh
bun run check:all
```

That single command runs `bun lint` + `bun fmt --check`, 46 Bun tests with
coverage, TypeScript type-checking, and a production Vite build. The test suite
covers stock exhaustion, pledge guards, ambient determinism, builder math and
naming, simulator stepping and caps, and seed/fact integrity.

| Script | What it does |
|---|---|
| `bun run dev` | Vite dev server with HMR |
| `bun run build` | Type-check, then build to `dist/` |
| `bun run preview` | Serve the production build |
| `bun run test` | Run the Bun test suite |
| `bun run test:watch` | Re-run tests on change |
| `bun run test:cov` | Tests with coverage |
| `bun run lint` | Bun built-in linter (`bun lint`) |
| `bun run format` | Bun built-in formatter (`bun fmt`) |
| `bun run type-check` | `bun check` |
| `bun run check:all` | The whole gate |
| `bun run gen:shot` | Desktop + mobile screenshots (dev server must be running; override with `SHOT_URL`) |

`Taskfile.yml` mirrors the same workflows if you prefer `task`.

## Deploying

Pushes to `main` build and publish the site with GitHub Pages via
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). The workflow
runs the full quality gate, then uploads `dist/` with `VITE_BASE_PATH` set to
`/roachnoids/` so assets resolve under the project Pages URL.

**Live site:** https://pastel-sketchbook.github.io/roachnoids/

For other static hosts, `bun run build` emits `dist/` for the domain root. Set
`VITE_BASE_PATH` when hosting under a subpath. No environment variables are
needed at runtime, and there are no server routes or database migrations. The
only runtime requirements are a browser and Canvas 2D.

## Calling all brave men

Yes, men. Also women. Also anyone else who has ever taped a cabinet shut and
called it a strategy. The roaches don't discriminate, so neither do we.

Every mission needs a few brave people to realize the goal. The roaches realize
the lure about a second later. *Pun intended.*

They said the kitchen floor was lost. They were right — it belongs to the
roaches now. That is exactly why we brought robots.

You don't need to be brave to run this code — just `bun install`. But if you
want to help build it:

1. Run `bun run check:all` before opening a pull request. Green gate, clean
   floor.
2. Keep new rules in `src/lib/` with Bun tests. If it can be reasoned about, it
   can be tested.
3. Never bypass the stock guard or duplicate pledge math in a component.
4. Seed it or don't ship it. Determinism is a feature, not a vibe.
5. Source new facts. Label new puns. Both must land.
6. Keep it local: no backend, no keys, no remote images, no tracking.

Bug reports are welcome. Actual bugs are welcome only in the simulator.

## It's a demo, and it's honest about it

No payments, accounts, checkout, shipping, email, persistence, or analytics.
Backing and launching are session-level; refresh the page and the floor resets.
The campaigns, rewards, roadmap, and robots are fiction. The roach facts are
real and sourced. The puns are ours.

The roaches have survived roughly 320 million years. Our test suite has survived
every commit so far. We like those odds.

---

**Pun intended. Every last one.**
