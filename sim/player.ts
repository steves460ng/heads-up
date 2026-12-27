/** 시뮬레이션에서 플레이어 자리를 맡는 AI. 플레이어가 볼 수 있는 정보만 쓴다. */
import { decide, estimate, type Action, type Memory } from '../src/core/ai.ts'
import { canFold, freeChoices,
   catchPercent, changedCard, isHeld, revealedBoard, seenCards, skillOptions, useSkill, type Battle, type SkillUse,
} from '../src/core/battle.ts'
import { deckWithout, type Card } from '../src/core/cards.ts'
import { CONFIG, type Personality } from '../src/core/config.ts'
import type { Rng } from '../src/core/rng.ts'
import { caughtDamage, matchedSuit } from '../src/core/rules.ts'

const SAMPLES = 120
/** 마나 1을 쓰려면 예상 이득이 피해량으로 이만큼은 늘어야 한다. */
const GAIN_PER_ENERGY = 1
const SWAP_DRAWS = 10
/** 승률이 절반에서 이만큼(‰) 안쪽이면 상대 카드를 볼 만하다. */
const PEEK_WITHIN = 250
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
      foeChoices: b.first ? freeChoices(b, 'ai', b.first === 'ai') : null,
      foeLeads: b.first === 'ai',
      myHp: b.hp.player,
      foeHp: b.hp.ai,
      memory: NO_MEMORY,
    },
    who,
    seed,
    b.moodSeed ^ 0x5bd1e995,
    undefined,
    seenCards(b),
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
    if (use.skill === 'peekCard') continue
    let worth = use.skill === 'swapCard' ? swapWorth(b, use.index, rng) : handWorth(b, handAfter(b, use), rng)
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
  if (best) return useSkill(b, best)
  // 패를 바꿔 얻을 것이 없고 승부가 팽팽하면 상대 카드를 본다. 가운데 카드가 나온 뒤에 본다.
  const peek = options.find((use) => use.skill === 'peekCard')
  if (!peek || b.street === 0) return b
  const { win } = estimate(b.hands.player, revealedBoard(b), SAMPLES, rng)
  return Math.abs(win - 500) <= PEEK_WITHIN ? useSkill(b, peek) : b
}

/** 뽑을 수 있어 보이는 카드 몇 장으로 어림한다. */
function swapWorth(b: Battle, index: number, rng: Rng): number {
  const deck = deckWithout([...b.hands.player, ...revealedBoard(b), ...(b.hidden ? [b.hidden] : [])])
  let sum = 0
  for (let i = 0; i < SWAP_DRAWS; i++) {
    const card = deck[rng.int(deck.length)]!
    sum += handWorth(b, b.hands.player.map((c, k) => (k === index ? card : c)), rng, SAMPLES / 4)
  }
  return sum / SWAP_DRAWS
}

function handAfter(b: Battle, use: Exclude<SkillUse, { skill: 'peekCard' | 'swapCard' }>): Card[] {
  if (use.skill === 'addCard') return [...b.hands.player, b.hidden!]
  const card = changedCard(b, use)!
  return b.hands.player.map((c, i) => (i === use.index ? card : c))
}

function handWorth(b: Battle, hand: Card[], rng: Rng, samples = SAMPLES): number {
  const est = estimate(hand, revealedBoard(b), samples, rng)
  const suit = matchedSuit(hand)
  const win = est.winPower + b.heat.player + b.heat.ai + (suit ? SUIT_WORTH[suit] : 0)
  const lose = est.losePower + b.heat.ai + b.heat.player
  return (est.win * win - (1000 - est.win) * lose) / 1000
}

