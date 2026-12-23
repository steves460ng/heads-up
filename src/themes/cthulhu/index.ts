import type { Theme } from '../types.ts'
import { black, skillColors, white } from '../common/colors.ts'
import { art } from './art.ts'
import { cthulhuCards } from './cards.ts'
import { en } from './en.ts'
import { ko } from './ko.ts'

export const cthulhu: Theme = {
  id: 'cthulhu',
  colors: {
    background: black,
    text: white,
    muted: '#98b0a8',
    accent: '#48e0a8',
    danger: '#f04848',
    table: '#0c3038',
    tableEdge: '#28808c',
    panel: { base: '#1c2c2c', shade: '#101c1c', text: white },
    primary: { base: '#48e0a8', shade: '#208868', text: black },
    fold: { base: '#584880', shade: '#382c58', text: white },
    price: { base: '#c82830', shade: '#881820', text: white },
    disabled: { base: '#242e2e', shade: '#181f1f', text: '#98b0a8' },
    skills: skillColors,
    items: { safeFirstAdd: '#a8b8c0', fullEnergy: '#a8a0f0' },
    burn: [
      { base: '#302058', shade: '#1e1438', text: white },
      { base: '#48308a', shade: '#302060', text: white },
      { base: '#6040b8', shade: '#402a80', text: white },
    ],
    bar: { player: '#48c050', ai: '#e03038', empty: '#202020', frame: '#587070', gloss: '#f0f0f0' },
    energy: { on: '#e8c860', off: '#383838' },
    heat: '#b898ff',
    ...cthulhuCards.colors,
    cardBack: { base: '#143830', edge: '#409080', dot: '#a088e8' },
    stripes: ['#102838', '#186068', '#48e0a8', '#6040b8', '#302058'],
  },
  art,
  text: { ko, en },
}
