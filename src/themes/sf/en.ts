import { enStrings } from '../common/en.ts'
import { sfCards } from './cards.ts'
import { enCast } from './cast.ts'

export const en = enStrings({
  head: { name: 'Sci-Fi', tagline: 'Read. Deceive. Burn.' },
  resources: { hp: 'Hull', energy: 'Energy', heat: 'Output' },
  cards: sfCards.text.en,
  opponents: enCast,
  skills: {
    addCard: 'Data Tamper', raiseRank: 'Overclock', changeSuit: 'Reprogram', extraDamage: 'Surge', reduceDamage: 'Shield', surviveOnce: 'Backup',
  },
  items: { safeFirstAdd: 'Log Wipe', fullEnergy: 'Spare Battery' },
  story: 'An abandoned station holds a match every night. The winner boards the last ship out.',
  ending: {
    normal: {
      title: 'The Key at Dawn',
      lines: [
        'The admiral hands over the key. The last ship starts its engines.',
        'But some decks of the station are still lit. You cannot leave the others behind.',
      ],
    },
    final: {
      title: 'A Ship for Everyone',
      lines: [
        'There was one seat for the winner. You hold the door open until everyone is aboard.',
        'The admiral turns off the last light and climbs in. Ahead, the sun rises over a new world.',
      ],
    },
  },
  exchange: 'Repair Dock',
  revive: { title: 'System down', noun: 'Reboot' },
})
