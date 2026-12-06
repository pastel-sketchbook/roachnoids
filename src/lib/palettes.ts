import type { Palette, PaletteId } from './types'

export const PALETTES: readonly Palette[] = [
  {
    id: 'lime',
    label: 'Lime Lab',
    primary: '#a3e635',
    accent: '#22d3ee',
    shell: '#101a0b',
  },
  {
    id: 'aqua',
    label: 'Aqua Scout',
    primary: '#22d3ee',
    accent: '#a3e635',
    shell: '#071820',
  },
  {
    id: 'emerald',
    label: 'Emerald Bait',
    primary: '#34d399',
    accent: '#fbbf24',
    shell: '#071912',
  },
  {
    id: 'amber',
    label: 'Amber Hunter',
    primary: '#fbbf24',
    accent: '#fb7185',
    shell: '#1d1405',
  },
  {
    id: 'violet',
    label: 'Violet Static',
    primary: '#c084fc',
    accent: '#22d3ee',
    shell: '#170d20',
  },
  {
    id: 'rose',
    label: 'Rose Alert',
    primary: '#fb7185',
    accent: '#facc15',
    shell: '#200b12',
  },
]

export function getPalette(id: PaletteId): Palette {
  return PALETTES.find((palette) => palette.id === id) ?? PALETTES[0]
}
