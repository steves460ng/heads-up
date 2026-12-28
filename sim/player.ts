/** 시뮬레이션에서 플레이어 자리를 맡는 AI. 플레이어가 볼 수 있는 정보만 쓴다. */
import { decide, type Action, type Memory } from '../src/core/ai.ts'
import { estimate } from '../src/core/estimate.ts'
import {
  canFold,
  countFreeChoices,
  getCatchPercent,
  makeChangedCard,
  isHeld,
  getRevealedBoard,
  getSeenCards,
  listSkillOptions,
  useSkill,
  type Battle,
  type SkillUse,
} from '../src/core/battle.ts'
import { getDeckWithout, type Card } from '../src/core/cards.ts'
import { CONFIG, type Personality } from '../src/core/config.ts'
import type { Rng } from '../src/core/rng.ts'
import { computeCaughtDamage, findMatchedSuit } from '../src/core/rules.ts'

const SAMPLES = 120
/** 승률은 1000을 가득으로 센다 */
const FULL_WIN = 1000
const EVEN_WIN = FULL_WIN / 2
/** 마나 1을 쓰려면 예상 이득이 피해량으로 이만큼은 늘어야 한다. */
const GAIN_PER_ENERGY = 1
/** 새로 뽑을 카드를 어림할 때 뽑아 보는 횟수 */
const SWAP_DRAWS = 10
/** 승률이 절반에서 이만큼(‰) 안쪽이면 상대 카드를 볼 만하다. */
const PEEK_WITHIN = 250
/** 피해가 아닌 문양 효과를 피해량으로 어림한 값 */
const SUIT_WORTH = { damage: CONFIG.suitEffect.damage, resource: 2, heal: CONFIG.suitEffect.heal, disrupt: 1 }
/** 같은 시드로 상대와 똑같은 기분이 되지 않게 비트를 섞는다 */
const MOOD_MASK = 0x5bd1e995
/** 플레이어 역할의 성격에는 기억을 쓰는 버릇이 없다. */
const NO_MEMORY: Memory = { lostLast: false, foeLastHeat: null, foeFolds: 0, rounds: 0 }

/** 상대 AI와 같은 판단으로 플레이어의 행동을 고른다 */
export function choosePlayerAction(battle: Battle, personality: Personality, seed: number): Action {
  return decide(
    {
      hand: battle.hands.player,
      board: getRevealedBoard(battle),
      canFold: canFold(battle, 'player'),
      isHeld: isHeld(battle, 'player'),
      myHeat: battle.heat.player,
      foeHeat: battle.heat.ai,
      foeChoices: battle.first ? countFreeChoices(battle, 'ai', battle.first === 'ai') : null,
      isFoeLeading: battle.first === 'ai',
      myHp: battle.hp.player,
      foeHp: battle.hp.ai,
      memory: NO_MEMORY,
    },
    personality,
    seed,
    battle.moodSeed ^ MOOD_MASK,
    undefined,
    getSeenCards(battle),
  )
}

/** 스킬을 써서 예상 이득이 충분히 늘면 쓴다. */
export function useSkillIfWorth(battle: Battle, rng: Rng): Battle {
  const options = battle.skills.flatMap((skill) => listSkillOptions(battle, skill))
  if (!options.length) return battle

  const bestChange = findBestChange(battle, options.filter(isHandChange), rng)
  if (bestChange) return useSkill(battle, bestChange)
  const peek = options.find((use) => use.skill === 'peekCard')
  return peek && isWorthPeeking(battle, rng) ? useSkill(battle, peek) : battle
}

/** 내 패를 바꾸는 스킬 */
type HandChange = Exclude<SkillUse, { skill: 'peekCard' }>
const isHandChange = (use: SkillUse): use is HandChange => use.skill !== 'peekCard'

/** 마나를 쓰고도 이득이 가장 많이 느는 것. 늘지 않으면 null */
function findBestChange(battle: Battle, changes: readonly HandChange[], rng: Rng): HandChange | null {
  const worthNow = estimateHandWorth(battle, battle.hands.player, rng)
  let best: HandChange | null = null
  let bestGain = 0
  for (const use of changes) {
    const gain = estimateChangeWorth(battle, use, rng) - worthNow - CONFIG.skills[use.skill].cost * GAIN_PER_ENERGY
    if (gain <= bestGain) continue
    best = use
    bestGain = gain
  }
  return best
}

/** 스킬을 쓴 뒤의 예상 이득 */
function estimateChangeWorth(battle: Battle, use: HandChange, rng: Rng): number {
  if (use.skill === 'swapCard') return estimateSwapWorth(battle, use.index, rng)
  const worth = estimateHandWorth(battle, getHandAfter(battle, use), rng)
  if (use.skill !== 'addCard') return worth
  const catchChance = getCatchPercent(battle) / 100
  return worth * (1 - catchChance) - computeCaughtDamage(battle.heat.ai) * catchChance
}

/** 패를 바꿔 얻을 것이 없고 승부가 팽팽하면 상대 카드를 볼 만하다. 가운데 카드가 나온 뒤에 본다. */
function isWorthPeeking(battle: Battle, rng: Rng): boolean {
  if (battle.street === 0) return false
  const { win } = estimate(battle.hands.player, getRevealedBoard(battle), SAMPLES, rng)
  return Math.abs(win - EVEN_WIN) <= PEEK_WITHIN
}

/** 뽑을 수 있어 보이는 카드 몇 장으로 어림한다. */
function estimateSwapWorth(battle: Battle, index: number, rng: Rng): number {
  const deck = getDeckWithout([
    ...battle.hands.player,
    ...getRevealedBoard(battle),
    ...(battle.hidden ? [battle.hidden] : []),
  ])
  let total = 0
  for (let draw = 0; draw < SWAP_DRAWS; draw++) {
    const card = deck[rng.nextInt(deck.length)]!
    const hand = battle.hands.player.map((held, position) => (position === index ? card : held))
    total += estimateHandWorth(battle, hand, rng, SAMPLES / 4)
  }
  return total / SWAP_DRAWS
}

/** 스킬을 쓴 뒤의 손 */
function getHandAfter(battle: Battle, use: Exclude<SkillUse, { skill: 'peekCard' | 'swapCard' }>): Card[] {
  if (use.skill === 'addCard') return [...battle.hands.player, battle.hidden!]
  const card = makeChangedCard(battle, use)!
  return battle.hands.player.map((held, position) => (position === use.index ? card : held))
}

/** 이 손으로 끝까지 갔을 때의 예상 순이익을 피해량으로 어림한다 */
function estimateHandWorth(battle: Battle, hand: Card[], rng: Rng, samples = SAMPLES): number {
  const { win, winPower, losePower } = estimate(hand, getRevealedBoard(battle), samples, rng)
  const suit = findMatchedSuit(hand)
  const winDamage = winPower + battle.heat.player + battle.heat.ai + (suit ? SUIT_WORTH[suit] : 0)
  const loseDamage = losePower + battle.heat.ai + battle.heat.player
  return (win * winDamage - (FULL_WIN - win) * loseDamage) / FULL_WIN
}
