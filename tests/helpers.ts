import type { Action } from '../src/core/ai.ts'
import { startBattle, type Battle, type BattleSetup } from '../src/core/battle.ts'
import { BASE_LEVEL } from '../src/core/config.ts'
import type { Card, Rank, Suit } from '../src/core/cards.ts'

const SUIT: Record<string, Suit> = { d: 'damage', r: 'resource', h: 'heal', x: 'disrupt' }
const FACE: Record<string, number> = { T: 10, J: 11, Q: 12, K: 13, A: 14 }

/** 'Ad Tr' → A(damage), 10(resource) */
export const cards = (text: string): Card[] =>
  text.split(' ').map((c) => ({ rank: (FACE[c[0]!] ?? Number(c[0])) as Rank, suit: SUIT[c[1]!]! }))

export const burn = (amount: number): Action => ({ type: 'burn', amount })
export const FOLD: Action = { type: 'fold' }

export const battle = (over: Partial<Battle> = {}, setup: Partial<BattleSetup> = {}): Battle => ({
  ...startBattle({
    opponent: 'coward',
    level: BASE_LEVEL,
    skills: [],
    hp: { player: 50, ai: 30 },
    maxHp: { player: 50, ai: 30 },
    energy: 2,
    firstAddSafe: false,
    canSurvive: false,
    seed: 1,
    ...setup,
  }),
  ...over,
})
