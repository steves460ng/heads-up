import type { Theme } from '../types.ts'
import { skillColors, white } from '../common/colors.ts'
import { art } from './art.ts'
import { apocalypseCards } from './cards.ts'
import { en } from './en.ts'
import { ko } from './ko.ts'
import { painted } from './painted/index.ts'

export const apocalypse: Theme = {
  id: 'apocalypse',
  painted,
  colors: {
    background: '#120c08',
    text: '#f4e8d0',
    muted: '#c0aa88',
    accent: '#ffc85a',
    danger: '#ff7a5a',
    table: '#33241a',
    tableEdge: '#c87a3a',
    panel: { base: '#54402c', shade: '#2e2216', text: '#f4e8d0' },
    primary: { base: '#a3521c', shade: '#5e2a0c', text: white },
    fold: { base: '#4a6474', shade: '#26363f', text: white },
    price: { base: '#c82830', shade: '#881820', text: white },
    disabled: { base: '#322a22', shade: '#201a14', text: '#a89a82' },
    skills: skillColors,
    items: { safeFirstAdd: '#a0a8a0', fullEnergy: '#c8a068' },
    burn: [
      { base: '#93431c', shade: '#571f0d', text: white },
      { base: '#b34414', shade: '#74200b', text: white },
      { base: '#c44a10', shade: '#951f0a', text: white },
    ],
    bar: { player: '#48c050', ai: '#e03038', empty: '#202020', frame: '#706858', gloss: '#f0f0f0' },
    energy: { on: '#c8a068', off: '#383838' },
    heat: '#f08828',
    ...apocalypseCards.colors,
    cardBack: { base: '#4a3020', edge: '#a06038', dot: '#d8b060' },
    stripes: ['#582810', '#a04818', '#f08040', '#c8a068', '#505808'],
  },
  art,
  text: { ko, en },
}
