import { enStrings } from '../common/en.ts'
import { apocalypseCards } from './cards.ts'
import { enCast } from './cast.ts'

export const en = enStrings({
  head: { name: 'Apocalypse', tagline: 'Read. Deceive. Burn.' },
  resources: { hp: 'HP', energy: 'Gear', heat: 'Madness' },
  cards: apocalypseCards.text.en,
  opponents: enCast,
  skills: {
    addCard: 'Snatch', raiseRank: 'Modify', changeSuit: 'Recycle', extraDamage: 'Pipe', reduceDamage: 'Scrap', surviveOnce: 'Last Gasp',
  },
  items: { safeFirstAdd: 'Smoke Bomb', fullEnergy: 'Go Bag' },
  story: 'After the fall, fights over water and fuel are settled with cards. Bullets are worth more.',
  ending: {
    normal: {
      title: 'The First Sip',
      lines: [
        'The Rust Queen hands you the bucket. The water is cold and tastes a little of iron.',
        'Before you can drink, dust rises on the horizon. A rougher crew is coming for the well.',
      ],
    },
    final: {
      title: 'A Well for All',
      lines: [
        'You break the lock on the well. Now anyone may drink.',
        'People shuffle cards while they wait in line. This time it is only a game. A sprout grows from the old crown.',
      ],
    },
  },
  exchange: 'Black Market',
  revive: { title: 'You fell', noun: 'Revive' },
})
