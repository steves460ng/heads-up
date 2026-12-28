/** 런이 끝나도 남는 기록. 테마와 상관없이 역할 이름으로만 센다. */
import { CONFIG, MAX_LEVEL, OPPONENTS, type HandCategory, type OpponentId } from './config.ts'
import type { Battle } from './battle.ts'
import { scorePlay, getScoreCategory } from './hand.ts'
import type { Run } from './run.ts'

export interface LevelRecord {
  /** 끝까지 간 런. 도중에 새로 시작한 런은 세지 않는다 */
  runs: number
  wins: number
  /** 부활하지 않고 이긴 런 */
  pureWins: number
  /** 이긴 런 중 가장 적은 라운드. 아직 없으면 null */
  fewestRounds: number | null
}

export interface Records {
  /** 난이도 1부터 차례로 */
  levels: LevelRecord[]
  /** 상대마다 이기고 진 전투 */
  foes: Record<OpponentId, { won: number; lost: number }>
  /** 한 번에 준 가장 큰 피해 */
  topDamage: number
  /** 패를 공개해 이긴 가장 높은 족보 */
  topHand: HandCategory | null
}

/** 빈 기록 */
export const makeRecords = (): Records => ({
  levels: Array.from({ length: MAX_LEVEL }, () => ({ runs: 0, wins: 0, pureWins: 0, fewestRounds: null })),
  foes: Object.fromEntries(OPPONENTS.map((who) => [who, { won: 0, lost: 0 }])) as Records['foes'],
  topDamage: 0,
  topHand: null,
})

/** 라운드가 끝났을 때 */
export function recordRound(records: Records, { result, hands, board }: Battle): Records {
  if (result?.kind === 'fold' && result.loser === 'ai') {
    return { ...records, topDamage: Math.max(records.topDamage, result.damage) }
  }
  if (result?.kind !== 'showdown' || result.winner !== 'player') return records
  const hand = getScoreCategory(scorePlay(hands.player, board))
  const { handPower } = CONFIG
  return {
    ...records,
    topDamage: Math.max(records.topDamage, result.damage),
    topHand: records.topHand && handPower[records.topHand] >= handPower[hand] ? records.topHand : hand,
  }
}

/** 전투가 끝났을 때 */
export function recordBattle(records: Records, foe: OpponentId, hasWon: boolean): Records {
  const old = records.foes[foe]
  const now = hasWon ? { ...old, won: old.won + 1 } : { ...old, lost: old.lost + 1 }
  return { ...records, foes: { ...records.foes, [foe]: now } }
}

/** 런이 끝났을 때 */
export function recordRun(records: Records, run: Run): Records {
  const add = (old: LevelRecord): LevelRecord => ({
    runs: old.runs + 1,
    wins: old.wins + (run.won ? 1 : 0),
    pureWins: old.pureWins + (run.won && run.revivesUsed === 0 ? 1 : 0),
    fewestRounds: run.won ? Math.min(old.fewestRounds ?? Infinity, run.stats.rounds) : old.fewestRounds,
  })
  return { ...records, levels: records.levels.map((old, index) => (index + 1 === run.level ? add(old) : old)) }
}
