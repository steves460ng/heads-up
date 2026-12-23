import { enStrings } from '../common/en.ts'
import { enCast } from './cast.ts'

export const en = enStrings({
  head: { name: 'Fantasy', tagline: 'Read. Deceive. Burn.' },
  resources: { hp: 'HP', energy: 'Mana', heat: 'Spirit' },
  cards: {
    suits: {
      damage: { name: 'Dragon', effect: (n) => `Damage +${n}` },
      resource: { name: 'Tiger', effect: (n, heat) => `You gain ${n} mana. A foe starts the next round with ${heat} spirit` },
      heal: { name: 'Phoenix', effect: (n) => `Heal ${n} HP` },
      disrupt: { name: 'Kraken', effect: () => 'The loser can only hold at the first choice next round' },
    },
    round: {
      suitForYou: {
        resource: (n) => `Tiger power: mana +${n}`,
        heal: (n) => `Phoenix power: heal ${n} HP`,
        disrupt: () => 'Kraken power: foe must hold first',
      },
      suitForFoe: {
        resource: (n) => `Foe's Tiger: starts with ${n} spirit`,
        heal: (n) => `Foe's Phoenix: heals ${n} HP`,
        disrupt: () => "Foe's Kraken: you must hold first",
      },
    },
  },
  opponents: enCast,
  skills: {
    addCard: 'Shadow Hand', raiseRank: 'Rank Up', changeSuit: 'Suit Swap', extraDamage: 'Smite', reduceDamage: 'Guard',
    swapCard: 'Redraw', peekCard: 'True Sight', foldBonus: 'Pursuit', healOnWin: 'Drain', surviveOnce: 'Undying',
  },
  items: { safeFirstAdd: 'Misdirection', fullEnergy: 'Mana Reserve' },
  story: 'Collect every beast card and one wish comes true. Wishers gather in the arena below.',
  exchange: 'Blood Exchange',
  revive: { title: 'You fell', noun: 'Revive' },
})
