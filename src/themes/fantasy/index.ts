import type { Theme } from '../types.ts'
import { art } from './art.ts'
import { en } from './en.ts'
import { ko } from './ko.ts'

const white = '#f8f8f8'
const black = '#000000'

export const fantasy: Theme = {
  id: 'fantasy',
  colors: {
    background: black,
    text: white,
    muted: '#a8a8a8',
    accent: '#f0c838',
    danger: '#f04848',
    table: '#104820',
    tableEdge: '#209030',
    panel: { base: '#282828', shade: '#181818', text: white },
    primary: { base: '#58d058', shade: '#309030', text: black },
    fold: { base: '#3060d8', shade: '#204098', text: white },
    price: { base: '#c82830', shade: '#881820', text: white },
    disabled: { base: '#303030', shade: '#202020', text: '#a8a8a8' },
    skills: {
      addCard: { base: '#f0c838', shade: '#b08818', text: black },
      raiseRank: { base: '#38b8a8', shade: '#187868', text: black },
      changeSuit: { base: '#d070e0', shade: '#883898', text: black },
      extraDamage: { base: '#f07048', shade: '#a84020', text: black },
      reduceDamage: { base: '#78a8f0', shade: '#4068a8', text: black },
      surviveOnce: { base: '#f090b0', shade: '#a85070', text: black },
    },
    items: { safeFirstAdd: '#a038b0', fullEnergy: '#4078e8' },
    burn: [
      { base: '#702808', shade: '#481800', text: white },
      { base: '#983808', shade: '#682000', text: white },
      { base: '#b84808', shade: '#803000', text: white },
    ],
    bar: { player: '#48c050', ai: '#e03038', empty: '#202020', frame: '#606060', gloss: '#f0f0f0' },
    energy: { on: '#4078e8', off: '#383838' },
    heat: '#f08828',
    card: { base: '#f0e0a0', edge: '#b8a870' },
    cardBack: { base: '#901020', edge: '#d02838', dot: '#f0b030' },
    rank: { damage: '#187828', resource: black, heal: '#d02828', disrupt: '#2850d0' },
    stripes: ['#e03038', '#f08828', '#f0c838', '#209030', '#3060d8'],
  },
  art,
  text: { ko, en },
}
