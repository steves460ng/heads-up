import type { Theme } from '../types.ts'
import { black, skillColors, white } from '../common/colors.ts'
import { art } from './art.ts'
import { sfCards } from './cards.ts'
import { en } from './en.ts'
import { ko } from './ko.ts'

export const sf: Theme = {
  id: 'sf',
  colors: {
    background: black,
    text: white,
    muted: '#a0a8b8',
    accent: '#50e0f0',
    danger: '#f04848',
    table: '#102848',
    tableEdge: '#3878c0',
    panel: { base: '#202838', shade: '#141a28', text: white },
    primary: { base: '#50e0f0', shade: '#2890a0', text: black },
    fold: { base: '#4858a0', shade: '#303870', text: white },
    price: { base: '#c82830', shade: '#881820', text: white },
    disabled: { base: '#2c3038', shade: '#1c2028', text: '#a0a8b8' },
    skills: skillColors,
    items: { safeFirstAdd: '#a038b0', fullEnergy: '#f0c838' },
    burn: [
      { base: '#581848', shade: '#380c30', text: white },
      { base: '#801868', shade: '#581048', text: white },
      { base: '#a82088', shade: '#741460', text: white },
    ],
    bar: { player: '#48c050', ai: '#e03038', empty: '#202020', frame: '#606878', gloss: '#f0f0f0' },
    energy: { on: '#f0c838', off: '#383838' },
    heat: '#f070d0',
    ...sfCards.colors,
    cardBack: { base: '#102850', edge: '#50a0e0', dot: '#50e0f0' },
    stripes: ['#203070', '#3060d8', '#50e0f0', '#a82088', '#581848'],
  },
  art,
  text: { ko, en },
}
