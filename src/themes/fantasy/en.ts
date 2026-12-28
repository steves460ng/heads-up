/** 판타지 테마의 영어 문구 */
import { enStrings } from '../common/en.ts'
import { enCast } from './cast.ts'

export const en = enStrings({
  head: { name: 'Fantasy', tagline: 'Read. Deceive. Burn.' },
  resources: { hp: 'HP', energy: 'Mana', heat: 'Spirit' },
  cards: {
    suits: {
      damage: { name: 'Dragon', effect: (amount) => `Damage +${amount}` },
      resource: {
        name: 'Tiger',
        effect: (amount, foeHeat) => `You gain ${amount} mana. A foe starts the next round with ${foeHeat} spirit`,
      },
      heal: { name: 'Phoenix', effect: (amount) => `Heal ${amount} HP` },
      disrupt: { name: 'Kraken', effect: () => 'The loser can only hold at the first choice next round' },
    },
    round: {
      suitForYou: {
        resource: (amount) => `Tiger power: mana +${amount}`,
        heal: (amount) => `Phoenix power: heal ${amount} HP`,
        disrupt: () => 'Kraken power: foe must hold first',
      },
      suitForFoe: {
        resource: (amount) => `Foe's Tiger: starts with ${amount} spirit`,
        heal: (amount) => `Foe's Phoenix: heals ${amount} HP`,
        disrupt: () => "Foe's Kraken: you must hold first",
      },
    },
  },
  opponents: enCast,
  skills: {
    addCard: 'Shadow Hand',
    raiseRank: 'Rank Up',
    changeSuit: 'Suit Swap',
    extraDamage: 'Smite',
    reduceDamage: 'Guard',
    swapCard: 'Redraw',
    peekCard: 'True Sight',
    foldBonus: 'Pursuit',
    healOnWin: 'Drain',
    surviveOnce: 'Undying',
  },
  items: { safeFirstAdd: 'Misdirection', fullEnergy: 'Mana Reserve' },
  story: 'Collect every beast card and one wish comes true. Wishers gather in the arena below.',
  exchange: 'Blood Exchange',
  revive: { title: 'You fell', noun: 'Revive' },
})
