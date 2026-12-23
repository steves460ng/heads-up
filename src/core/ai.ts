import { cardIndex, DECK, shuffleFront, type Card } from './cards.ts'
import { CONFIG, type Personality } from './config.ts'
import { handScore, scorePower } from './hand.ts'
import { makeRng, type Rng } from './rng.ts'
import { foldDamage, matchedSuit } from './rules.ts'

export type Action = { type: 'burn'; amount: number } | { type: 'fold' }

/**
 * AI가 알 수 있는 정보의 전부.
 * 플레이어의 패, 숨긴 카드, 마나, 스킬 사용 여부, 이번에 고른 행동은 넣지 않는다.
 */
export interface AiView {
  hand: readonly Card[]
  /** 공개된 가운데 카드만 */
  board: readonly Card[]
  canFold: boolean
  mustHold: boolean
  myHeat: number
  foeHeat: number
  myHp: number
  foeHp: number
}

export interface Estimate {
  /** 이길 확률(‰). 비기면 절반으로 센다. */
  win: number
  /** 이겼을 때 내 족보 위력의 평균 */
  winPower: number
  /** 졌을 때 상대 족보 위력의 평균 */
  losePower: number
}

/** 상대 손을 2장으로 보고 나머지 카드를 무작위로 채워 승률을 추정한다. */
export function estimate(hand: readonly Card[], board: readonly Card[], samples: number, rng: Rng): Estimate {
  const known = new Set([...hand, ...board].map(cardIndex))
  const deck = DECK.filter((_, i) => !known.has(i))
  const missing = 5 - board.length
  const mineCards = [...hand, ...board]
  const theirCards = [...board]
  const mineBase = mineCards.length
  const theirBase = theirCards.length
  let points = 0
  let wins = 0
  let losses = 0
  let winPower = 0
  let losePower = 0
  for (let i = 0; i < samples; i++) {
    shuffleFront(deck, 2 + missing, rng)
    // 표본마다 배열을 새로 만들지 않고 뒤쪽만 갈아 끼운다.
    for (let k = 0; k < missing; k++) {
      mineCards[mineBase + k] = deck[2 + k]!
      theirCards[theirBase + 2 + k] = deck[2 + k]!
    }
    theirCards[theirBase] = deck[0]!
    theirCards[theirBase + 1] = deck[1]!
    const mine = handScore(mineCards)
    const theirs = handScore(theirCards)
    if (mine > theirs) {
      points += 2
      wins++
      winPower += scorePower(mine)
    } else if (mine < theirs) {
      losses++
      losePower += scorePower(theirs)
    } else {
      points++
    }
  }
  return {
    win: Math.round((points * 500) / samples),
    winPower: wins ? Math.round(winPower / wins) : 0,
    losePower: losses ? Math.round(losePower / losses) : 0,
  }
}

/** 계속했을 때의 예상 이득(피해량 기준, 음수면 손해). */
function valueOfStaying(view: AiView, est: Estimate, win: number): number {
  const { loserDivisor } = CONFIG.heat
  const suitDamage = matchedSuit(view.hand) === 'damage' ? CONFIG.suitEffect.damage : 0
  let gain = est.winPower + view.myHeat + Math.ceil(view.foeHeat / loserDivisor) + suitDamage
  let loss = est.losePower + view.foeHeat + Math.ceil(view.myHeat / loserDivisor)
  if (gain >= view.foeHp) gain += CONFIG.ai.lethalWeight
  if (loss >= view.myHp) loss += CONFIG.ai.lethalWeight
  return Math.round((win * gain - (1000 - win) * loss) / 1000)
}

/**
 * @param seed 이번 선택의 난수
 * @param moodSeed 라운드 동안 유지되는 난수. 블러프할 마음을 정한다
 */
export function decide(view: AiView, who: Personality, seed: number, moodSeed: number): Action {
  if (view.mustHold) return { type: 'burn', amount: 0 }

  const ai = CONFIG.ai
  const rng = makeRng(seed)
  const est = estimate(view.hand, view.board, ai.samples, rng)
  const wobble = rng.int(ai.noise * 2 + 1) - ai.noise
  const win = Math.max(0, Math.min(1000, est.win - view.foeHeat * ai.readPerHeat + wobble))

  const wantsToBluff = makeRng(moodSeed).chance(who.bluff)
  const bluffing = wantsToBluff && win < ai.bluffBelow && view.foeHeat < ai.bluffStopHeat
  if (bluffing) return { type: 'burn', amount: CONFIG.heat.maxBurn - rng.int(2) }

  const cost = foldDamage(view.foeHeat)
  if (view.canFold && cost < view.myHp) {
    if (valueOfStaying(view, est, win) * 100 < -cost * who.retreatAt) return { type: 'fold' }
  }

  const desire = win + (who.aggression - 50) * ai.aggressionWeight
  let amount = ai.burnThresholds.filter((t) => desire >= t).length
  if (rng.chance(ai.wobblePercent)) amount += rng.int(2) ? 1 : -1
  return { type: 'burn', amount: Math.max(0, Math.min(CONFIG.heat.maxBurn, amount)) }
}
