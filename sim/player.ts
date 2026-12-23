/** 시뮬레이션에서 플레이어 자리를 맡는 AI. 플레이어가 볼 수 있는 정보만 쓴다. */
import { decide, estimate, type Action, type Memory } from '../src/core/ai.ts'
import {
  canFold, catchPercent, changedCard, isHeld, revealedBoard, skillOptions, useSkill, type Battle, type SkillUse,
} from '../src/core/battle.ts'
import type { Card } from '../src/core/cards.ts'
import { CONFIG, type Personality } from '../src/core/config.ts'
import type { Rng } from '../src/core/rng.ts'
import { caughtDamage, matchedSuit } from '../src/core/rules.ts'

const SAMPLES = 120
/** 마나 1을 쓰려면 예상 이득이 피해량으로 이만큼은 늘어야 한다. */
const GAIN_PER_ENERGY = 1
/** 피해가 아닌 문양 효과를 피해량으로 어림한 값 */
const SUIT_WORTH = { damage: CONFIG.suitEffect.damage, resource: 2, heal: CONFIG.suitEffect.heal, disrupt: 1 }
/** 플레이어 역할의 성격에는 기억을 쓰는 버릇이 없다. */
const NO_MEMORY: Memory = { lostLast: false, foeLastHeat: null, foeFolds: 0, rounds: 0 }

export function playerAction(b: Battle, who: Personality, seed: number): Action {
  return decide(
    {
      hand: b.hands.player,
      board: revealedBoard(b),
      canFold: canFold(b, 'player'),
      mustHold: isHeld(b, 'player'),
      myHeat: b.heat.player,
      foeHeat: b.heat.ai,
      myHp: b.hp.player,
      foeHp: b.hp.ai,
      memory: NO_MEMORY,
    },
    who,
    seed,
    b.moodSeed ^ 0x5bd1e995,
  )
}

/** 스킬을 써서 예상 이득이 충분히 늘면 쓴다. */
export function maybeUseSkill(b: Battle, rng: Rng): Battle {
  const options = b.skills.flatMap((s) => skillOptions(b, s))
  if (!options.length) return b
  const now = handWorth(b, b.hands.player, rng)
  let best: SkillUse | null = null
  let bestGain = 0
  for (const use of options) {
    let worth = handWorth(b, handAfter(b, use), rng)
    if (use.skill === 'addCard') {
      const p = catchPercent(b) / 100
      worth = worth * (1 - p) - caughtDamage(b.heat.ai) * p
    }
    const gain = worth - now - CONFIG.skills[use.skill].cost * GAIN_PER_ENERGY
    if (gain > bestGain) {
      best = use
      bestGain = gain
    }
  }
  return best ? useSkill(b, best) : b
}

function handAfter(b: Battle, use: SkillUse): Card[] {
  if (use.skill === 'addCard') return [...b.hands.player, b.hidden!]
  const card = changedCard(b, use)!
  return b.hands.player.map((c, i) => (i === use.index ? card : c))
}

function handWorth(b: Battle, hand: Card[], rng: Rng): number {
  const est = estimate(hand, revealedBoard(b), SAMPLES, rng)
  const suit = matchedSuit(hand)
  const win = est.winPower + b.heat.player + Math.ceil(b.heat.ai / 2) + (suit ? SUIT_WORTH[suit] : 0)
  const lose = est.losePower + b.heat.ai + Math.ceil(b.heat.player / 2)
  return (est.win * win - (1000 - est.win) * lose) / 1000
}

