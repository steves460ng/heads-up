/** 피해 계산 */
import { SUITS, type Card, type Suit } from './cards.ts'
import { CONFIG } from './config.ts'

export interface DamageParts {
  power: number
  winnerHeat: number
  /** 진 쪽이 태운 투지도 모두 자기에게 돌아온다 */
  loserHeat: number
  suitDamage: number
  /** 이긴 쪽 자동 스킬이 더한 피해 */
  extra: number
  /** 진 쪽 자동 스킬이 막은 피해 */
  blocked: number
}

/** 피해의 조각을 모두 더한다. 0보다 작아지지 않는다 */
export const sumDamage = (parts: DamageParts) =>
  Math.max(0, parts.power + parts.winnerHeat + parts.loserHeat + parts.suitDamage + parts.extra - parts.blocked)

/** 손에서 두 장 이상 모인 문양. 손은 최대 3장이라 많아야 하나다. */
export function findMatchedSuit(hand: readonly Card[]): Suit | null {
  return SUITS.find((suit) => hand.filter((card) => card.suit === suit).length >= CONFIG.suitEffect.cardsNeeded) ?? null
}

/** 패를 공개해 이겼을 때의 피해를 조각으로 나눈다. blocked는 진 쪽이 따로 정한다 */
export function makeDamageParts(
  power: number,
  winnerHand: readonly Card[],
  winnerHeat: number,
  loserHeat: number,
  extra = 0,
): DamageParts {
  return {
    power,
    winnerHeat,
    loserHeat,
    suitDamage: findMatchedSuit(winnerHand) === 'damage' ? CONFIG.suitEffect.damage : 0,
    extra,
    blocked: 0,
  }
}

/** 물러나면 받는 피해 */
export const computeFoldDamage = (foeHeat: number, street: number) =>
  CONFIG.retreat.base[street]! + Math.ceil(foeHeat / CONFIG.retreat.heatDivisor)

/** 숨긴 카드를 더하다 들키면 받는 피해 */
export const computeCaughtDamage = (foeHeat: number) => CONFIG.caught.damage + foeHeat
