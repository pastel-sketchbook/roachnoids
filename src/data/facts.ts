import type { Fact } from '../lib/types'

/**
 * Real bug biology, unreasonably committed puns.
 * Sources are named so visitors can check the strange parts.
 */
export const facts: Fact[] = [
  {
    id: 'older-than-dinosaurs',
    metric: '320M YR',
    metricLabel: 'ROACH LINEAGE',
    headline: 'Roaches predate the dinosaurs.',
    detail:
      'The roach lineage is roughly 320 million years old. The earliest dinosaurs showed up around 233 million years ago, which means roaches had already survived a few office reorganizations before T. rex clocked in.',
    pun: 'They ghosted the dinosaurs and still show up uninvited.',
    source: 'Smithsonian National Museum of Natural History — fossil record',
    accent: 'lime',
    icon: 'history',
  },
  {
    id: 'fastest-land-insect',
    metric: '50×',
    metricLabel: 'BODY LENGTHS / SECOND',
    headline: 'A roach can sprint at 50 body lengths per second.',
    detail:
      "The American cockroach tops out around 1.5 m/s — roughly 50 body lengths every second. Scale that to a human and you're running close to 190 mph through the kitchen.",
    pun: 'No wonder they never miss leg day.',
    source: 'Journal of Experimental Biology — cockroach locomotion studies',
    accent: 'cyan',
    icon: 'gauge',
  },
  {
    id: 'hold-breath',
    metric: '40 MIN',
    metricLabel: 'BREATH-HOLD RECORD',
    headline: 'Some roaches can hold their breath for 40 minutes.',
    detail:
      'Certain cockroach species close their spiracles and pause breathing for up to 40 minutes, especially in humid or high-CO₂ conditions. It is a survival trick, not a wellness trend.',
    pun: 'Finally, a houseguest that respects the “brb”.',
    source: 'Journal of Experimental Biology — discontinuous gas exchange',
    accent: 'emerald',
    icon: 'timer',
  },
  {
    id: 'headless-week',
    metric: '7 DAYS',
    metricLabel: 'HEADLESS RUN TIME',
    headline: 'A roach can live about a week without its head.',
    detail:
      'Their nervous system is distributed enough to keep walking, and they breathe through spiracles instead of a neck. They eventually die of dehydration because they no longer have a mouth to drink.',
    pun: 'It loses its head and still keeps the appointment.',
    source: 'Texas A&M AgriLife Extension — cockroach biology',
    accent: 'amber',
    icon: 'droplets',
  },
  {
    id: 'taste-with-feet',
    metric: 'FEET',
    metricLabel: 'TASTE-TEST ORGANS',
    headline: 'Roaches taste the floor with their feet.',
    detail:
      'Gustatory sensilla on their legs and antennae sample surfaces before they commit to a snack. That means a cockroach is not just walking across your counter — it is reading the menu.',
    pun: 'Your five-second rule has a rival.',
    source: 'NC State Extension — insect sensory biology',
    accent: 'violet',
    icon: 'footprints',
  },
  {
    id: 'egg-case-nursery',
    metric: '30–40',
    metricLabel: 'NYMPHS PER EGG CASE',
    headline: 'One egg case can hold a small army.',
    detail:
      'A German cockroach ootheca can carry 30–40 nymphs, and one female may produce several cases in her lifetime. This is why “just one roach” is rarely a solo act.',
    pun: 'The only subscription service that never asks if you still want it.',
    source: 'University of Florida IFAS Extension — German cockroach biology',
    accent: 'rose',
    icon: 'layers',
  },
]
