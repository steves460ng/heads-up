/** 끝난 라운드에서 화면이 알아야 할 것을 꺼낸다. */
import { getOtherSide, getRevealedBoard, type Battle, type Side } from '../../core/battle.ts'
import type { AutoSkillId } from '../../core/config.ts'
import { findPlayMarks, getScoreCategory, scorePlay } from '../../core/hand.ts'

/** 이번 라운드에 누가 얼마나 다쳤는지 */
interface Wound {
  loser: Side
  damage: number
  survived: boolean
}

/** 이번 라운드에 다친 쪽. 아무도 다치지 않았으면 null */
export function findWound({ result }: Battle): Wound | null {
  switch (result?.kind) {
    case 'caught':
      return { loser: 'player', damage: result.damage, survived: result.survived }
    case 'fold':
      return { loser: result.loser, damage: result.damage, survived: result.survived }
    case 'showdown':
      return { loser: getOtherSide(result.winner), damage: result.damage, survived: result.survived }
    default:
      return null
  }
}

/** 이번 라운드에 저절로 발동한 스킬 */
export function listFiredSkills({ result, skills }: Battle): AutoSkillId[] {
  if (!result || result.kind === 'tie' || result.kind === 'bothFold') return []
  const fired: AutoSkillId[] = result.survived ? ['surviveOnce'] : []
  if (result.kind === 'fold' && result.loser === 'ai' && skills.includes('foldBonus')) fired.push('foldBonus')
  if (result.kind !== 'showdown') return fired

  if (result.parts.extra) fired.push('extraDamage')
  if (result.parts.blocked) fired.push('reduceDamage')
  if (result.winner === 'player' && skills.includes('healOnWin')) fired.push('healOnWin')
  return fired
}

/**
 * 테두리를 두를 카드의 위치. 공개된 가운데 카드, 손 순서로 센다. 승부가 나기 전에는 내 족보다.
 * 같은 족보끼리 붙었으면 키커가 갈랐을 수 있어 다섯 장을 모두 짚는다.
 */
export function findMarkedCards(battle: Battle, winner: Side | null): number[] {
  const board = getRevealedBoard(battle)
  if (!winner) return findPlayMarks(battle.hands.player, board)
  const getCategory = (side: Side) => getScoreCategory(scorePlay(battle.hands[side], board))
  return findPlayMarks(battle.hands[winner], board, getCategory('player') === getCategory('ai'))
}
