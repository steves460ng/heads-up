/** 플레이어 역할의 작전. 어느 상대에게 어느 작전이 통하는지 비교한다. */
import type { Personality } from '../src/core/config.ts'

const NEUTRAL: Personality = { bluff: 20, aggression: 50, retreatAt: 100, fear: 18 }

export const PLANS = {
  neutral: NEUTRAL,
  bluff: { ...NEUTRAL, bluff: 70 },
  honest: { ...NEUTRAL, bluff: 0 },
  stubborn: { ...NEUTRAL, bluff: 0, retreatAt: 170 },
  /** 거의 늘 세게 태우고, 나쁜 패는 싸게 버린다 */
  pressure: { bluff: 95, aggression: 95, retreatAt: 60, fear: 40 },
} satisfies Record<string, Personality>
export type Plan = keyof typeof PLANS
export const PLAN_NAMES = Object.keys(PLANS) as Plan[]
