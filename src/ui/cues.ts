/** 어느 순간에 어떤 소리를 낼지 정한다. 아직 화면에 나오지 않은 결과는 소리로도 알리지 않는다. */
import type { Action } from '../core/ai.ts'
import { isBattleOver, type Battle } from '../core/battle.ts'
import type { GameAction, Run } from '../core/run.ts'
import type { PlayedMoment, Scene } from './replay.ts'
import type { Cue } from './sound.ts'

/** 차례마다 새로 깔리는 카드 수. 적히지 않은 차례는 한 장이다 */
const DEALT_CARDS: readonly number[] = [2, 3]

/** 카드가 깔리는 소리 */
const makeDealCue = (street: number): Cue => ({ cue: 'deal', count: DEALT_CARDS[street] ?? 1 })

/** 불태우는 소리. 태우지 않았으면 참는 소리가 난다 */
const makeBurnCue = (action: Action | null | undefined): Cue => ({
  cue: 'burn',
  amount: action?.type === 'burn' ? action.amount : 0,
})

/** 연출의 각 장면에서 나는 소리 */
export function getMomentCue(moment: PlayedMoment, { myBurn }: Scene, battle: Battle): Cue | null {
  switch (moment) {
    case 'ponder':
      return makeDealCue(battle.street)
    case 'open':
      return makeBurnCue(battle.opened)
    case 'mine':
    case 'think':
      return { cue: 'burn', amount: myBurn ?? 0 }
    case 'reveal':
      return makeBurnCue(battle.lastActions?.ai)
    case 'toss':
    case 'flip':
    case 'strike':
    case 'skill':
      return { cue: moment }
    default:
      return null
  }
}

/** 행동이 끝나고 새 화면이 나왔을 때의 소리 */
export function getEndCue(action: GameAction, run: Run): Cue | null {
  if (run.phase === 'result') return { cue: run.won ? 'victory' : 'defeat' }
  switch (action.type) {
    case 'pickSkill':
      return { cue: 'skill' }
    case 'buy':
      return { cue: 'buy' }
    case 'rest':
      return { cue: 'revive' }
    case 'revive':
      return run.battle?.opened ? null : { cue: 'revive' }
    case 'fight':
    case 'continue':
    case 'useSkill':
    case 'act':
      return run.phase === 'battle' && run.battle ? getBattleCue(action, run.battle) : null
    default:
      return null
  }
}

/** 전투 화면이 다시 나왔을 때의 소리: 라운드가 끝났으면 결과, 아니면 새로 깔린 카드 */
function getBattleCue(action: GameAction, battle: Battle): Cue | null {
  if (battle.result) return getResultCue(battle)
  // 선공인 상대가 이미 행동했으면 카드 소리는 그때 났다.
  if (action.type === 'useSkill' || battle.opened) return null
  return battle.street ? makeDealCue(battle.street) : { cue: 'toss' }
}

/** 라운드 결과의 소리 */
function getResultCue(battle: Battle): Cue {
  const result = battle.result!
  if (result.kind === 'caught') return { cue: 'caught' }
  if (result.kind === 'tie' || result.kind === 'bothFold') return { cue: 'block' }
  const isGood = result.kind === 'fold' ? result.loser === 'ai' : result.winner === 'player'
  return { cue: 'hit', damage: result.damage, isGood, isDown: isBattleOver(battle) }
}
