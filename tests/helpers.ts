/** 테스트가 함께 쓰는 도우미: 카드와 전투를 짧게 만든다. */
import type { Action } from '../src/core/ai.ts'
import { startBattle, type Battle, type BattleSetup } from '../src/core/battle.ts'
import type { Card, Rank, Suit } from '../src/core/cards.ts'
import { BASE_LEVEL } from '../src/core/config.ts'

const SUIT_LETTERS: Record<string, Suit> = { d: 'damage', r: 'resource', h: 'heal', x: 'disrupt' }
const RANK_LETTERS: Record<string, number> = { T: 10, J: 11, Q: 12, K: 13, A: 14 }

/** 'A' → 14, '9' → 9 */
const parseRank = (letter: string) => (RANK_LETTERS[letter] ?? Number(letter)) as Rank

/** 'Ad Tr' → A(damage), 10(resource) */
export const parseCards = (text: string): Card[] =>
  text.split(' ').map((name) => ({ rank: parseRank(name[0]!), suit: SUIT_LETTERS[name[1]!]! }))

/** 투지를 태우는 행동. 0이면 참기 */
export const makeBurn = (amount: number): Action => ({ type: 'burn', amount })
export const FOLD: Action = { type: 'fold' }

/** 보통 상대와의 첫 라운드. changes는 만든 뒤의 상태를, setup은 전투의 조건을 바꾼다 */
export const makeBattle = (changes: Partial<Battle> = {}, setup: Partial<BattleSetup> = {}): Battle => ({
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
  ...changes,
})
