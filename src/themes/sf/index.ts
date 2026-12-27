import type { Theme } from '../types.ts'
import { skillColors, white } from '../common/colors.ts'
import { art } from './art.ts'
import { sfCards } from './cards.ts'
import { en } from './en.ts'
import { ko } from './ko.ts'
import { painted } from './painted/index.ts'

export const sf: Theme = {
  id: 'sf',
  painted,
  colors: {
    background: '#070c16',
    text: '#e6f2ff',
    muted: '#94aac4',
    accent: '#6ae4ff',
    danger: '#ff7a6a',
    table: '#142236',
    tableEdge: '#4a9cc8',
    panel: { base: '#24405e', shade: '#14243a', text: '#e6f2ff' },
    primary: { base: '#1a7696', shade: '#0e4460', text: white },
    fold: { base: '#3f4c8c', shade: '#232c5a', text: white },
    price: { base: '#c82830', shade: '#881820', text: white },
    disabled: { base: '#222c3a', shade: '#161d28', text: '#8ea2ba' },
    skills: skillColors,
    items: { safeFirstAdd: '#a038b0', fullEnergy: '#f0c838' },
    burn: [
      { base: '#93431c', shade: '#571f0d', text: white },
      { base: '#b34414', shade: '#74200b', text: white },
      { base: '#c44a10', shade: '#951f0a', text: white },
    ],
    bar: { player: '#48c050', ai: '#e03038', empty: '#202020', frame: '#606878', gloss: '#f0f0f0' },
    energy: { on: '#f0c838', off: '#383838' },
    heat: '#f08828',
    ...sfCards.colors,
    cardBack: { base: '#102850', edge: '#50a0e0', dot: '#50e0f0' },
    stripes: ['#203070', '#3060d8', '#50e0f0', '#a82088', '#581848'],
  },
  art,
  text: { ko, en },
}
