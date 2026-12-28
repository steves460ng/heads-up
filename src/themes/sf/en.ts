/** SF 테마의 영어 문구 */
import { enStrings } from '../common/en.ts'
import { sfCards } from './cards.ts'
import { enCast } from './cast.ts'

export const en = enStrings({
  head: { name: 'Sci-Fi', tagline: 'Read. Deceive. Burn.' },
  resources: { hp: 'Hull', energy: 'Energy', heat: 'Output' },
  cards: sfCards.text.en,
  opponents: enCast,
  skills: {
    addCard: 'Data Tamper',
    raiseRank: 'Overclock',
    changeSuit: 'Reprogram',
    extraDamage: 'Surge',
    reduceDamage: 'Shield',
    swapCard: 'Resend',
    peekCard: 'Scan',
    foldBonus: 'Homing',
    healOnWin: 'Repair',
    surviveOnce: 'Backup',
  },
  items: { safeFirstAdd: 'Log Wipe', fullEnergy: 'Spare Battery' },
  story: 'An abandoned station holds a match every night. The winner boards the last ship out.',
  exchange: 'Repair Dock',
  revive: { title: 'System down', noun: 'Reboot' },
})
