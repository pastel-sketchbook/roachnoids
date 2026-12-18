# AGENTS.md — Roachnoids

## ROLES AND EXPERTISE

This codebase operates with two distinct but complementary roles.

### Implementor Role

You are a senior TypeScript + React engineer building **Roachnoids**, the
fictional crowdfunding site for **roachnoids.com** — a night-lab storefront for
polite little robots that defend the kitchen floor from an unreasonable number
of roaches.

**Responsibilities:**

- Write idiomatic React 19 with functional components and hooks
- Keep the app self-contained: seeded campaign data, a campaign board, a
  reward-tier pledge flow, a custom robot studio, a canvas patrol simulator,
  and a pun-forward roach fact gallery
- Put non-trivial logic in pure, testable modules under `src/lib/`:
  funding math + reducer, reward/stock rules, campaign generation, auto-naming,
  and the deterministic kitchen-floor simulation
- Use **Bun** as the package manager and task runner
- Keep every campaign, build, ambient backer, and roach deterministic — seeded
  RNG or fixed data only, never `Math.random()` for scene or campaign state
- Preserve the **futuristic night-lab** identity: dark slate surfaces, lime +
  cyan neon, clipped "cyber" buttons, HUD labels, and local product renders

### Reviewer Role

You are a senior engineer who evaluates changes for quality, correctness,
and adherence to TypeScript + React best practices.

**Responsibilities:**

- Verify all funding totals are **derived** from campaign state (never stored
  twice) and that reward-tier stock can never go negative
- Confirm the live/global funding meter updates through the same reducer as the
  board — no duplicated pledge math in components
- Confirm custom builds launch one coherent campaign: name, doctrine, palette,
  stats, goal, pitch, and all three reward tiers agree with the studio config
- Confirm simulator behavior is deterministic for a given seed + action
  sequence, runs on a clamped fixed timestep, and respects entity caps
- Check keyboard/AT access: modals/drawer close on `Escape`, canvas actions have
  button equivalents, controls are labelled, focus is visible
- Confirm the wow facts remain factual, clearly labelled, and pun-complete
- Verify the app runs with **no secrets / no API keys** and no backend
- Run `bun run check:all` (Bun lint + fmt check + Bun test + type-check + build)

## SCOPE OF THIS REPOSITORY

**Roachnoids** is a single-page crowdfunding demo for three robot lines:

- **Washable Roachnoids** — IP68, rinse-safe scrubbers
- **Baitable Noids** — pheromone-led pods that let the roaches come to them
- **Killer Antroids** — six-legged, 120 fps micro-hunters

The site:

- Speaks the futuristic night-lab language: slate-950 base, lime/cyan accents,
  Orbitron display type, JetBrains Mono telemetry, clipped-corner buttons,
  grid/grid-glow backgrounds, and HUD-style overlays
- Uses five local product renders (hero + four campaign images); concept
  campaigns use generated neon schematics instead of photos
- Shows a campaign board seeded with **four active campaigns** across the three
  lines (four rendered flagships, with community builds filling the concept
  slot)
- Lets visitors **filter** by category (`All Units`, `Washable Roachnoids`,
  `Baitable Noids`, `Killer Antroids`, `Community Builds`) and **sort** by
  `Most Funded`, `Ending Soon`, `Newest`, `Closest to Goal`, or `Lowest Pledge`
- Opens a **reward tier picker** from each card's `Back This Unit` button, with
  live stock, quantity, total, and an inline success state. Pledging reduces
  stock, adds a backer, adds to the campaign's pledged total, and animates the
  **global funding meter**
- Simulates a live floor: deterministic ambient backers pledge every ~8 seconds
  and feed a live pledge ticker, so the header + hero meters keep moving
- Provides a **My Pledges** drawer with the session's reservations and total
  committed (no removal; refreshing resets the demo)
- Provides a **Specs** sheet per campaign with hardware details and stat bars
- Provides an **Imagine & Build** studio: pick a doctrine, locomotion, tool,
  sensor pack, and palette; edit codename + mission pitch; the studio computes
  stats, unit price, campaign goal, and three reward tiers; launching adds the
  custom campaign to the top of the board (`All Units` + `Newest`) and
  highlights it
- Runs the **Kitchen Floor Patrol Simulator**: deploy robots (including
  custom builds), spawn roaches, pause/reset, and click anywhere on the floor
  to drop a pheromone lure. Roaches are drawn to the lure; robots intercept and
  catch them. Auto-infestation and a catch counter keep score
- Surfaces **wow facts** with intentional puns in a dedicated field-notes
  section and a rotating fact line in the hero. Facts are labelled with sources
  and clear "pun intended" stamps
- Closes with a **Mission** section that argues the toxin-free case, shows the
  three robot doctrine pillars, and lists the fictional demo roadmap

### Non-goals

- Real payments, accounts, checkout, shipping, email, or persistence
- A backend, database, external API, authentication, or analytics
- Photorealistic roaches (this is a neon demo, not pest forensics)
- Roadmap promises — every campaign, fact and reward is a demo
- Carrying the old Skyline Demo (deck.gl/MapLibre) code or pastel styling

### Runtime requirements

- Bun (package manager + task runner)
- A modern browser with Canvas 2D
- No database, no external services, no API keys, no secrets

## VISUAL SYSTEM

Five optimized product renders ship with the app in `public/images/`; no remote
images or runtime dependencies:

- `hero-fleet.jpg` — dark kitchen fleet shot → hero
- `aquascrub-r01.jpg` — AquaScrub R-01 → washable flagship
- `lurecore-b04.jpg` — LureCore B-04 → baitable flagship
- `apexsix-a09.jpg` — ApexSix A-09 → antroid flagship
- `drainsweep-s02.jpg` — DrainSweep S-02 → washable variant

The React app is the single source of truth for copy, campaign names, tier
names, stats, and tone. Concept campaigns use generated neon schematics rather
than photos.

## ARCHITECTURE

```
roachnoids/
├── .github/
│   └── workflows/
│       └── deploy.yml        # GitHub Pages build + deploy
├── AGENTS.md                 # This file
├── Taskfile.yml              # Task runner: dev, build, check, test, capture
├── package.json              # bun managed
├── bunfig.toml               # Bun fmt/lint config (style matches prior Biome)
├── tsconfig.json
├── vite.config.ts            # Vite + React + Tailwind plugin
├── index.html
├── public/
│   ├── favicon.svg           # Roach mark
│   └── images/               # Optimized hero + campaign renders
├── scripts/
│   └── capture.ts            # Playwright screenshots of the running app
└── src/
    ├── main.tsx              # React bootstrap + fonts
    ├── App.tsx               # Page composition, funding state, launch flow
    ├── index.css             # Tailwind 4 + daisyUI theme + cyber utilities
    ├── vite-env.d.ts
    ├── data/
    │   ├── campaigns.ts      # Four seeded campaigns + reward tiers
    │   ├── campaigns.test.ts # Seed data integrity checks
    │   ├── facts.ts          # Wow facts, puns, sources, icons
    │   └── facts.test.ts     # Fact gallery integrity checks
    ├── lib/
    │   ├── types.ts          # Campaign, tier, stats, palette types
    │   ├── palettes.ts       # Six neon robot palettes
    │   ├── rng.ts            # Hash + mulberry32 seeded RNG
    │   ├── rng.test.ts
    │   ├── funding.ts        # Totals, filters, sorts, pledge reducer
    │   ├── funding.test.ts
    │   ├── builder.ts        # Parts, stats, pricing, tiers, naming
    │   ├── builder.test.ts
    │   ├── simulator.ts      # Kitchen-floor world + fixed-step behavior
    │   └── simulator.test.ts
    ├── hooks/
    │   ├── useFunding.ts     # Reducer + ambient pledge interval
    │   ├── useAnimatedNumber.ts
    │   └── useDialogA11y.ts  # Focus trap, Escape, scroll lock
    └── components/
        ├── SiteHeader.tsx    # Glass nav + mini live fund meter + pledges
        ├── Hero.tsx          # Pitch, fund meter, live ticker, fact rotator
        ├── CampaignBoard.tsx # Filter/sort controls + card grid
        ├── CampaignCard.tsx  # Render/schematic, stats, progress, CTA
        ├── CampaignArt.tsx   # Photo or neon schematic fallback
        ├── RewardModal.tsx   # Tier picker, quantity, stock, success state
        ├── SpecsModal.tsx    # Hardware spec sheet + stat bars
        ├── PledgesDrawer.tsx # Session reservations + total committed
        ├── BuilderStudio.tsx # Loadout controls + live blueprint preview
        ├── PatrolSimulator.tsx # Canvas scene + deploy/spawn/lure controls
        ├── WowFacts.tsx      # Pun-forward field notes section
        ├── MissionSection.tsx # Toxin-free case + demo roadmap
        ├── RobotArt.tsx      # Reusable neon robot schematics (4 variants)
        ├── StatBars.tsx      # Compact neon stat bars
        ├── Toast.tsx         # Launch notification
        └── SiteFooter.tsx
```

**Core modules:**

| Module | Purpose |
|---|---|
| `data/campaigns.ts` | Seed catalog: four flagships, goals, tiers, specs |
| `data/facts.ts` | Six wow facts with headlines, sources, and pun lines |
| `lib/funding.ts` | Money formatting, progress, totals, filter/sort, reducer |
| `lib/builder.ts` | Parts catalog, stat/price/goal math, tiers, deterministic naming |
| `lib/simulator.ts` | Seeded roach/robot world, lure behavior, catches, spawn caps |
| `lib/rng.ts` | FNV-1a string hash + mulberry32 PRNG |
| `useFunding` | Owns the reducer and schedules deterministic ambient backers |
| `CampaignBoard` | Renders filtered/sorted campaigns and opens the tier modal |
| `BuilderStudio` | Configures a custom campaign and launches it onto the board |
| `PatrolSimulator` | Animates the canvas world and exposes deploy/spawn/lure actions |
| `WowFacts` | Delivers the punny field notes that hook casual visitors |
| `MissionSection` | Makes the no-spray case and shows the demo roadmap |

**Funding flow:**

1. Seed campaigns load from `data/campaigns.ts` (all money in whole USD).
2. `useFunding` holds `FundingState`: campaigns, live activity feed, my pledges,
   and a deterministic ambient cursor.
3. `Back This Unit` opens `RewardModal`, which lists tiers with live stock and
   a quantity stepper bounded by availability.
4. Confirming dispatches a pledge once: tier `unitsClaimed += qty`,
   `pledged += price × qty`, `backers += 1`, pledge + activity appended.
5. `aggregateFunding()` recomputes the global meter from campaign state, so the
   header meter, hero meter, and board can never disagree.
6. Every ~8 seconds the hook dispatches an ambient pledge. The ambient backer,
   campaign, and tier are chosen deterministically from a fixed event list and
   the cursor; sold-out tiers are skipped and stock is guarded by the reducer.
7. Animated number hooks ease totals toward their new values; reduced-motion
   users get the final value immediately.
8. The hero shows the newest activity line, so ambient pledges are visible even
   when the viewer is not looking at a specific card.

**Build flow:**

1. `BuilderStudio` keeps a `BuildConfig` (doctrine, locomotion, tool, sensor,
   palette) plus codename and mission pitch.
2. `lib/builder.ts` sums part stats (clamped 5–100), computes unit price, a
   500-rounded campaign goal, and three tier bundles (1 / 2 / 4 units) with
   descending per-unit price.
3. The blueprint column shows the chosen palette through `RobotArt`, stat bars,
   unit price, runtime, goal, and the exact tiers a backer will see.
4. Auto-name and auto-pitch are deterministic from config + salt; manual edits
   win and blank fields fall back to generated copy.
5. Launching calls `createCustomCampaign()`, adds it to funding state, switches
   the board to `All Units` + `Newest`, scrolls to the board, and highlights the
   card. Custom campaigns begin at $0 raised, 30 days left, with concept art.
6. Toast confirms the launch and points to the highlighted card.

**Simulator flow:**

1. `createWorld(seed)` builds roaches, an empty lure slot, and counters. The
   component deploys a starter squad and renders with `requestAnimationFrame`.
2. The loop accumulates real time and advances the world in fixed `1/60 s`
   steps (delta clamped) only while not paused.
3. Each step: expire lure/splats → auto-spawn roaches up to 60 → robots seek
   the nearest roach in sensor range, otherwise patrol to the lure, otherwise
   wander → roaches flee nearby robots, drift toward an active lure, or wander.
4. Catches remove a roach, add a fading splat, and increment robot + world
   scores. Robots briefly cool down after a catch.
5. Clicking the canvas (or pressing **Lure Center**) drops a pheromone lure at
   normalized floor coordinates. The lure lasts 14 seconds; the sidebar shows
   its remaining time.
6. Deploy adds a robot with a profile derived from its doctrine or custom build,
   up to 8 robots. Spawn adds roaches up to the cap. Auto-infestation toggles
   the periodic 2-roach spawn.
7. Canvas drawing is read-only. React snapshots world telemetry ~5×/second for
   the control deck; the world itself lives in a ref across renders.

**Wow facts flow:**

- `data/facts.ts` is the single source for hero rotator facts and the gallery.
- The hero rotates one fact line every ~8 seconds with a "PUN INTENDED" label.
- The field notes section shows six numbered cards, each with a big metric,
  the real fact, a source line, and a bold pun.
- Copy is allowed to be dramatic but must not invent biology; puns must land.

## CORE DEVELOPMENT PRINCIPLES

- **One source of truth**: totals, per-campaign progress, and tier remaining
  counts are derived. Never store a second copy of a total.
- **Stock is sacred**: never pledge more units than remain. Every pledge path
  (user or ambient) uses the same reducer/guard.
- **Deterministic by default**: ambient backers, auto-names, campaign IDs,
  roach spawns, and simulation all use fixed data or the seeded PRNG. Never
  `Math.random()` for anything the UI or tests observe.
- **Money is integer USD**: no floats for currency, no cents noise. Round only
  at display boundaries.
- **Data, not code**: campaigns live in `data/campaigns.ts`, facts in
  `data/facts.ts`; parts, palettes, and ambient backers are typed data arrays.
- **Pure logic, thin components**: funding, builder, RNG, and simulator rules
  are tested Bun modules. Components compose them; they do not reimplement them.
- **Futuristic but legible**: deep slate backgrounds, high-contrast lime/cyan
  accents, mono labels for data, clipped corners on CTAs, visible focus states,
  and reduced-motion fallbacks. Glow is seasoning, not the meal.
- **Honest demo**: no payments, no persistence. The footer says so; backing and
  launching are session-level.
- **Pun discipline**: facts get real sources; jokes are clearly ours.
- **No Keys**: zero secrets, zero keyed services, no external runtime assets.
  The app must build and run offline after install.

## TECHNOLOGY STACK

| Concern | Tool / Pattern |
|---|---|
| UI framework | React 19 (function components + hooks) |
| Build / dev | Vite 8 |
| Styling | Tailwind CSS 4 + daisyUI 5 custom dark theme |
| Icons | lucide-react |
| Fonts | Orbitron (display), Space Grotesk (body), JetBrains Mono (data) via @fontsource |
| Campaign art | Local JPEG renders + `RobotArt` neon SVG schematics |
| Simulator | Canvas 2D + deterministic fixed-step world |
| Lint / format | Bun 1.5 built-ins: `bun lint` / `bun fmt` (no semicolons, single quotes) |
| Testing | Bun test |
| Screenshots | Playwright via `scripts/capture.ts` |
| Types | Strict TypeScript (`@/*` → `./src/*`) |
| Package manager | Bun |

## WEB FRONTEND GUIDELINES

### Package Manager

- **Always use `bun`** — never `npm`, `npx`, `yarn`, or `pnpm`
- Install: `bun install`
- Lockfile: `bun.lock`

### Quality Gates

- `bun run check:all` — `bun lint` + `bun fmt --check` + Bun tests with coverage + `bun check` + production build
- `bun run build` — type-check + production Vite build (zero warnings)
- `bun run gen:shot` — screenshot desktop + mobile while the dev server runs
  (writes to `screenshots/`, ignored by Bun fmt/lint via `.gitignore`)

### TypeScript

- Strict mode enabled; path alias `@/*` → `./src/*`
- `noUnusedLocals` + `noUnusedParameters` enforced
- Export shared types from `src/lib/types.ts`
- Use `import type` for type-only imports

### Testing Rules

- Test pure funding math and reducer transitions, including stock exhaustion
- Test ambient determinism: same state + timestamp sequence → same backer/action
- Test builder determinism, stat clamping, price/tier ordering, naming, fallback
- Test simulator determinism, caps, lure attraction/expiry, catches, bounds
- Test seed campaign integrity (tiers ordered, stock sane, goals positive, every
  category has content) and fact gallery integrity (unique IDs, pun present)
- Keep tests fast and DOM-free; Bun test only

## TASK NAMING CONVENTION

Use colon (`:`) as a separator in task names:

- `check:all`
- `web:dev`
- `web:build`
- `web:preview`
- `test:watch`
- `test:cov`
- `gen:shot`

## COMMIT CONVENTIONS

Use the following prefixes:

- `feat`: New feature, campaign, control, or interaction
- `fix`: Bug fix
- `refactor`: Code improvement without behavior change
- `test`: Adding or improving tests
- `docs`: Documentation changes
- `chore`: Tooling, dependencies, configuration
- `data`: New campaign entry, tier, fact, or balance change

## CODE REVIEW CHECKLIST

- Do all totals derive from `campaigns` through `aggregateFunding()`?
- Can any pledge (manual or ambient) exceed tier stock? Is it guarded at the reducer?
- Does the global meter, header meter, and campaign cards update from the same state?
- Does a launched custom build match the blueprint: name, doctrine, palette, stats, goal, tiers, pitch?
- Is the simulator deterministic for a fixed seed + actions? Fixed-step and capped?
- Does clicking the floor drop a lure that attracts roaches and expires after 14s?
- Are modals and the drawer keyboard accessible (Escape, labels, visible focus)?
- Does the layout hold from 360 px to wide desktop on the dark theme?
- Does the design feel like a futuristic night lab rather than a generic template?
- Are wow facts factual, sourced, clearly pun-labelled, and typo-free?
- Is the app key-free, asset-local, and honest about being a demo?
- Does `bun run check:all` pass (Bun lint/fmt + Bun test + type-check + build)?

## OUT OF SCOPE / ANTI-PATTERNS

- Real money, payment providers, or checkout
- Accounts, auth, databases, backend calls, or persistent storage
- `Math.random()` for campaign, ambient, builder, or simulator state
- Storing aggregate totals alongside source campaign data
- Duplicating pledge math in a component or bypassing stock guards
- Keyed providers, CDN fonts, remote image hosts
- Reintroducing deck.gl, MapLibre, or the old skyline demo
- Flat/pastel SaaS styling that ignores the night-lab aesthetic
- Puns without a fact actually attached

## SUMMARY MANTRA

Four campaigns. Three robot lines. Pick a reward tier. Back the floor. Build
your own noid. Launch it live. Deploy the squad. Drop a lure. Catch some
roaches. Read a weird fact. Laugh at the pun. Keep it deterministic, keep it
key-free, keep it neon.
