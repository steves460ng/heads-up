import type { Theme } from '../types.ts'
import { black, skillColors, white } from '../common/colors.ts'
import { art } from './art.ts'
import { apocalypseCards } from './cards.ts'
import { en } from './en.ts'
import { ko } from './ko.ts'

export const apocalypse: Theme = {
  id: 'apocalypse',
  colors: {
    background: black,
    text: white,
    muted: '#b0a898',
    accent: '#f08040',
    danger: '#f04848',
    table: '#402818',
    tableEdge: '#a06830',
    panel: { base: '#302820', shade: '#1e1812', text: white },
    primary: { base: '#f08040', shade: '#a85018', text: black },
    fold: { base: '#486078', shade: '#304050', text: white },
    price: { base: '#c82830', shade: '#881820', text: white },
    disabled: { base: '#302c28', shade: '#201c18', text: '#b0a898' },
    skills: skillColors,
    items: { safeFirstAdd: '#a0a8a0', fullEnergy: '#c8a068' },
    burn: [
      { base: '#383c08', shade: '#242604', text: white },
      { base: '#505808', shade: '#363c04', text: white },
      { base: '#687008', shade: '#484e04', text: white },
    ],
    bar: { player: '#48c050', ai: '#e03038', empty: '#202020', frame: '#706858', gloss: '#f0f0f0' },
    energy: { on: '#c8a068', off: '#383838' },
    heat: '#d8e060',
    ...apocalypseCards.colors,
    cardBack: { base: '#4a3020', edge: '#a06038', dot: '#d8b060' },
    stripes: ['#582810', '#a04818', '#f08040', '#c8a068', '#505808'],
  },
  art,
  text: { ko, en },
}
