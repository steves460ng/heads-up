/** 크툴루 테마의 영어 문구 */
import { enStrings } from '../common/en.ts'
import { cthulhuCards } from './cards.ts'
import { enCast } from './cast.ts'

export const en = enStrings({
  head: { name: 'Cthulhu', tagline: 'Read. Deceive. Burn.' },
  resources: { hp: 'Sanity', energy: 'Insight', heat: 'Zeal' },
  cards: cthulhuCards.text.en,
  opponents: enCast,
  skills: {
    addCard: 'Smuggle',
    raiseRank: 'Ritual',
    changeSuit: 'Mutate',
    extraDamage: 'Hex',
    reduceDamage: 'Talisman',
    swapCard: 'Redream',
    peekCard: 'Omen',
    foldBonus: 'Shadowing',
    healOnWin: 'Sedative',
    surviveOnce: 'Deep Pact',
  },
  items: { safeFirstAdd: 'Thick Fog', fullEnergy: 'Star Chart' },
  story: 'A harbor town where the fog never lifts. Something wakes beneath the sea, and only cards can lull it back.',
  exchange: 'Midnight Curios',
  revive: { title: 'You blacked out', noun: 'Revival' },
})
