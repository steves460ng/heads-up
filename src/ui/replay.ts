/** 이미 정해진 결과를 어떤 장면으로 나눠 보여 줄지 정한다. */
import type { Action } from '../core/ai.ts'
import type { Battle, SkillUse } from '../core/battle.ts'
import type { Suit } from '../core/cards.ts'
import type { Game, GameAction } from '../core/run.ts'

/**
 * 행동을 고른 뒤의 장면. 결과는 이미 정해져 저장되어 있다. choose는 연출이 없을 때다.
 * - mine: 후공인 내가 행동한다
 * - think, reveal: 내가 선공일 때 상대가 고민하고 행동한다
 * - toss, settle: 라운드를 여는 상대에게 선공 동전이 날아가 앉고, 상대가 행동하기 전까지 기다린다
 * - ponder, open: 선공인 상대가 새 카드를 보고 고민하고 먼저 행동한다
 */
export type Moment = 'choose' | PlayedMoment
/** 정해진 시간만큼 보여 주고 넘어가는 장면 */
export type PlayedMoment =
  'skill' | 'mine' | 'think' | 'reveal' | 'flip' | 'strike' | 'toss' | 'settle' | 'ponder' | 'open'

/** 연출하는 동안 쓰는 정보. 상대가 아직 고르지 않은 것처럼 보일 때는 내가 고른 것만 쓴다. */
export interface Scene {
  use: SkillUse | null
  /** 내가 이번에 불태운 투지. 참았으면 0, 후퇴했으면 null */
  myBurn: number | null
  winner: 'player' | 'ai' | null
  /** 이긴 쪽에서 터진 문양 */
  suit?: Suit | null
}

/** 이미 정해진 결과에서 연출에 필요한 것만 꺼낸다. */
export function makeScene({ lastActions, result }: Battle, use: SkillUse | null): Scene {
  const showdown = result?.kind === 'showdown' ? result : null
  return {
    use,
    myBurn: lastActions?.player.type === 'burn' ? lastActions.player.amount : null,
    winner: showdown?.winner ?? null,
    suit: showdown?.suit ?? null,
  }
}

/** 상대가 지금 화면에 보여 준 행동. 선공이면 이번에 먼저 한 행동이다. */
export function getFoeAction(battle: Battle): Action | null {
  if (battle.opened) return battle.opened
  if (battle.result?.kind === 'fold' && battle.result.loser === 'ai') return { type: 'fold' }
  return battle.lastActions?.ai ?? null
}

/** 행동 뒤에 차례로 보여 줄 장면. now는 행동이 모두 끝난 상태다. */
export function listMoments(action: GameAction, before: Battle | null, now: Battle | null): PlayedMoment[] {
  if (!now) return []
  if (action.type === 'useSkill') return ['skill']
  if (action.type !== 'act') return listOpeningMoments(now)
  // 내가 물러나면 상대는 행동하지 않는다.
  if (action.action.type === 'fold') return []
  const answer: PlayedMoment[] = before?.first === 'ai' ? ['mine'] : ['think', 'reveal']
  return [...answer, ...listEndingMoments(now), ...listOpeningMoments(now)]
}

/** 선공인 상대가 먼저 행동하는 장면. 라운드의 처음이면 동전부터 보여 준다 */
function listOpeningMoments({ opened, street }: Battle): PlayedMoment[] {
  if (!opened) return []
  return street === 0 ? ['toss', 'settle', 'open'] : ['ponder', 'open']
}

/** 패를 공개하는 장면 */
function listEndingMoments({ result }: Battle): PlayedMoment[] {
  if (result?.kind === 'showdown') return ['flip', 'strike']
  return result?.kind === 'tie' ? ['flip'] : []
}

/** 연출하는 동안 화면에 보여 줄 전투. 아직 나오지 않은 행동, 체력, 결과는 감춘다. */
export function getShownBattle(before: Game, now: Battle, moment: Moment): Battle {
  const old = before.run?.phase === 'battle' ? before.run.battle : null
  switch (moment) {
    case 'choose':
      return now
    case 'toss':
    case 'settle':
    case 'ponder':
      return hideOpening(now, old)
    case 'open':
      return { ...hideOpening(now, old), heat: now.heat, opened: now.opened! }
  }
  if (!old) return now
  if (moment === 'skill') return old
  if (moment === 'mine' || moment === 'think') return { ...old, heat: { ...old.heat, player: now.heat.player } }
  return { ...old, heat: now.heat, lastActions: now.lastActions, opened: null }
}

/** 선공인 상대가 행동하기 직전의 모습 */
function hideOpening(now: Battle, old: Battle | null): Battle {
  const burned = now.opened?.type === 'burn' ? now.opened.amount : 0
  return {
    ...now,
    opened: null,
    result: null,
    hp: { ...now.hp, ai: old ? old.hp.ai : now.maxHp.ai },
    heat: { ...now.heat, ai: now.heat.ai - burned },
  }
}
