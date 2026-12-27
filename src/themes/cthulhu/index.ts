import type { Theme } from '../types.ts'
import { skillColors, white } from '../common/colors.ts'
import { art } from './art.ts'
import { cthulhuCards } from './cards.ts'
import { en } from './en.ts'
import { ko } from './ko.ts'
import { painted } from './painted/index.ts'

export const cthulhu: Theme = {
  id: 'cthulhu',
  painted,
  colors: {
    background: '#061214',
    text: '#e4f0e4',
    muted: '#98b8ac',
    accent: '#7affc0',
    danger: '#ff7a6a',
    table: '#0f2a2c',
    tableEdge: '#b08a48',
    panel: { base: '#1f4a48', shade: '#0f2829', text: '#e4f0e4' },
    primary: { base: '#1f8062', shade: '#0e483a', text: white },
    fold: { base: '#4c3f86', shade: '#2a2252', text: white },
    price: { base: '#c82830', shade: '#881820', text: white },
    disabled: { base: '#1e2c2c', shade: '#131d1d', text: '#8aa49a' },
    skills: skillColors,
    items: { safeFirstAdd: '#a8b8c0', fullEnergy: '#a8a0f0' },
    burn: [
      { base: '#93431c', shade: '#571f0d', text: white },
      { base: '#b34414', shade: '#74200b', text: white },
      { base: '#c44a10', shade: '#951f0a', text: white },
    ],
    bar: { player: '#48c050', ai: '#e03038', empty: '#202020', frame: '#587070', gloss: '#f0f0f0' },
    energy: { on: '#e8c860', off: '#383838' },
    heat: '#f08828',
    ...cthulhuCards.colors,
    cardBack: { base: '#143830', edge: '#409080', dot: '#a088e8' },
    stripes: ['#102838', '#186068', '#48e0a8', '#6040b8', '#302058'],
  },
  art,
  text: { ko, en },
}
