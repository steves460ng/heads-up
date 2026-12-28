/** 아포칼립스 테마의 영어 문구 */
import { enStrings } from '../common/en.ts'
import { apocalypseCards } from './cards.ts'
import { enCast } from './cast.ts'

export const en = enStrings({
  head: { name: 'Apocalypse', tagline: 'Read. Deceive. Burn.' },
  resources: { hp: 'HP', energy: 'Gear', heat: 'Madness' },
  cards: apocalypseCards.text.en,
  opponents: enCast,
  skills: {
    addCard: 'Snatch',
    raiseRank: 'Modify',
    changeSuit: 'Recycle',
    extraDamage: 'Pipe',
    reduceDamage: 'Scrap',
    swapCard: 'Barter',
    peekCard: 'Spyglass',
    foldBonus: 'Hound',
    healOnWin: 'Bandage',
    surviveOnce: 'Last Gasp',
  },
  items: { safeFirstAdd: 'Smoke Bomb', fullEnergy: 'Go Bag' },
  story: 'After the fall, fights over water and fuel are settled with cards. Bullets are worth more.',
  exchange: 'Black Market',
  revive: { title: 'You fell', noun: 'Revive' },
})
