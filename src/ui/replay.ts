import type { Action } from '../core/ai.ts'
import type { Battle } from '../core/battle.ts'
import type { Game, GameAction } from '../core/run.ts'

/**
 * 행동을 고른 뒤의 연출 단계. 결과는 이미 정해져 저장되어 있다.
 * - mine: 후공인 내가 행동한다
 * - think, reveal: 내가 선공일 때 상대가 고민하고 행동한다
 * - toss, settle: 라운드를 여는 상대에게 선공 동전이 날아가 앉고, 상대가 행동하기 전까지 기다린다
 * - ponder, open: 선공인 상대가 새 카드를 보고 고민하고 먼저 행동한다
 */
export type Stage = 'choose' | 'skill' | 'mine' | 'think' | 'reveal' | 'flip' | 'strike' | 'toss' | 'settle' | 'ponder' | 'open'

/** 상대가 지금 화면에 보여 준 행동. 선공이면 이번에 먼저 한 행동이다. */
export const foeAction = (b: Battle): Action | null =>
  b.opened ?? (b.result?.kind === 'fold' && b.result.loser === 'ai' ? { type: 'fold' } : b.lastActions?.ai ?? null)

/** 행동 뒤에 차례로 보여 줄 연출. now는 행동이 모두 끝난 상태다. */
export function stagesOf(action: GameAction, before: Battle | null, now: Battle | null): Exclude<Stage, 'choose'>[] {
  if (!now) return []
  if (action.type === 'useSkill') return ['skill']
  const opening: Stage[] = !now.opened ? [] : now.street === 0 ? ['toss', 'settle', 'open'] : ['ponder', 'open']
  if (action.type !== 'act') return opening as Exclude<Stage, 'choose'>[]
  // 내가 물러나면 상대는 행동하지 않는다.
  if (action.action.type === 'fold') return []
  const answer: Stage[] = before?.first === 'ai' ? ['mine'] : ['think', 'reveal']
  const end: Stage[] = now.result?.kind === 'showdown' ? ['flip', 'strike'] : now.result?.kind === 'tie' ? ['flip'] : []
  return [...answer, ...end, ...opening] as Exclude<Stage, 'choose'>[]
}

/** 연출하는 동안 화면에 보여 줄 전투. 아직 나오지 않은 행동, 체력, 결과는 감춘다. */
export function shownBattle(before: Game, now: Battle, stage: Stage): Battle {
  const old = before.run?.phase === 'battle' ? before.run.battle : null
  switch (stage) {
    case 'choose':
      return now
    case 'toss':
    case 'settle':
    case 'ponder':
      return unopened(now, old)
    case 'open':
      return { ...unopened(now, old), heat: now.heat, opened: now.opened! }
  }
  if (!old) return now
  if (stage === 'skill') return old
  if (stage === 'mine' || stage === 'think') return { ...old, heat: { ...old.heat, player: now.heat.player } }
  return { ...old, heat: now.heat, lastActions: now.lastActions, opened: null }
}

/** 선공인 상대가 행동하기 직전의 모습 */
function unopened(now: Battle, old: Battle | null): Battle {
  const burned = now.opened?.type === 'burn' ? now.opened.amount : 0
  return {
    ...now,
    opened: null,
    result: null,
    hp: { ...now.hp, ai: old ? old.hp.ai : now.maxHp.ai },
    heat: { ...now.heat, ai: now.heat.ai - burned },
  }
}
