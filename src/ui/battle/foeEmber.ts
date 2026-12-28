/** 상대가 막 태운 불꽃이나 참은 빗장을 얼마나 오래 보여 줄지 정한다. */
import { useState } from 'react'
import type { Battle } from '../../core/battle.ts'
import type { Standing } from '../director.ts'
import { getFoeAction, type Moment } from '../replay.ts'

interface Ember {
  count: number
  round: number
  standing: Standing
}

/** 상대가 행동을 드러내는 장면 */
const FOE_ACTS: readonly Moment[] = ['reveal', 'open']
/** 상대의 남은 불꽃을 치우는 장면 */
const CLEARS_EMBER: readonly Moment[] = ['think', 'mine', 'skill', 'strike', 'toss', 'settle', 'ponder']

/** 이 장면에서 상대가 태운 투지. 참았으면 0, 태우는 장면이 아니거나 물러났으면 null */
export function getFoeBurn(battle: Battle, moment: Moment): number | null {
  const action = getFoeAction(battle)
  return FOE_ACTS.includes(moment) && action?.type === 'burn' ? action.amount : null
}

/**
 * 상대의 불꽃(1.5초)과 참기 빗장(1.1초)은 버튼이 열린 뒤에도 마저 나오고, 내가 다음 행동을 하면 사라진다.
 * 돌려주는 것은 지금 그릴 투지와 인물의 모습이다.
 */
export function useFoeEmber(battle: Battle, moment: Moment, standing: Standing) {
  const [ember, setEmber] = useState<Ember | null>(null)
  const burned = getFoeBurn(battle, moment)
  if (burned !== null && !ember) setEmber({ count: burned, round: battle.round, standing })
  if (ember && (CLEARS_EMBER.includes(moment) || ember.round !== battle.round)) setEmber(null)

  const isBurningOn = Boolean(ember?.count) && moment === 'choose' && !battle.result
  return {
    foeBurn: burned ?? getLingeringBurn(ember, battle, moment),
    standing: isBurningOn ? { ...ember!.standing, heat: battle.heat.ai } : standing,
  }
}

/** 장면이 지난 뒤에도 남은 불꽃. 빗장은 상대 카드를 가리므로 카드를 뒤집거나 결과가 나오면 바로 거둔다. */
function getLingeringBurn(ember: Ember | null, battle: Battle, moment: Moment): number | null {
  if (!ember) return null
  const isShowingHand = moment === 'flip' || moment === 'strike' || battle.result !== null
  return ember.count === 0 && isShowingHand ? null : ember.count
}
