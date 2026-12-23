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
    addCard: 'Shadow Hand', raiseRank: 'Rank Up', changeSuit: 'Suit Swap', extraDamage: 'Smite', reduceDamage: 'Guard', surviveOnce: 'Undying',
  },
  items: { safeFirstAdd: 'Misdirection', fullEnergy: 'Mana Reserve' },
  story: 'Collect every beast card and one wish comes true. Wishers gather in the arena below.',
  ending: {
    normal: {
      title: 'The Edge of a Wish',
      lines: [
        'Ezrad lays down the cards and smiles, for the first time in a thousand years.',
        'The beast cards glow, but one place is still empty. Someone stronger holds the rest.',
      ],
    },
    final: {
      title: 'The Last Wish',
      lines: [
        'Every beast card is yours. Ezrad asks: what will you wish for?',
        'You wish for Ezrad to be free. Only a crown is left on the throne, and morning reaches the arena at last.',
      ],
    },
  },
  exchange: 'Blood Exchange',
  revive: { title: 'You fell', noun: 'Revive' },
})
