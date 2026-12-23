import { SUITS, type Card, type Suit } from './cards.ts'
import { CONFIG } from './config.ts'

export interface DamageParts {
  power: number
  winnerHeat: number
  loserHeatHalf: number
  suitDamage: number
  /** 이긴 쪽 자동 스킬이 더한 피해 */
  extra: number
  /** 진 쪽 자동 스킬이 막은 피해 */
  blocked: number
}

export const totalDamage = (p: DamageParts) =>
  Math.max(0, p.power + p.winnerHeat + p.loserHeatHalf + p.suitDamage + p.extra - p.blocked)

/** 손에서 두 장 이상 모인 문양. 손은 최대 3장이라 많아야 하나다. */
export function matchedSuit(hand: readonly Card[]): Suit | null {
  return SUITS.find((suit) => hand.filter((c) => c.suit === suit).length >= CONFIG.suitEffect.cardsNeeded) ?? null
}

export function damageParts(power: number, winnerHand: readonly Card[], winnerHeat: number, loserHeat: number, extra = 0): DamageParts {
  return {
    power,
    winnerHeat,
    loserHeatHalf: Math.ceil(loserHeat / CONFIG.heat.loserDivisor),
    suitDamage: matchedSuit(winnerHand) === 'damage' ? CONFIG.suitEffect.damage : 0,
    extra,
    blocked: 0,
  }
}

export const foldDamage = (foeHeat: number, street: number) =>
  CONFIG.retreat.base[street]! + Math.ceil(foeHeat / CONFIG.retreat.heatDivisor)

export const caughtDamage = (foeHeat: number) => CONFIG.caught.damage + foeHeat
