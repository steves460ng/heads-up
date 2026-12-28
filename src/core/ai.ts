/** 상대 AI의 판단. 화면에 공개된 것만 보고 태울 투지를 정하거나 물러난다. */
import type { Card } from './cards.ts'
import {
  BASE_LEVEL,
  CONFIG,
  getLevel,
  NEVER_RETREAT,
  PERSONALITIES,
  STREETS,
  type Personality,
  type Style,
} from './config.ts'
import { estimate, type Estimate } from './estimate.ts'
import { makeRng, type Rng } from './rng.ts'
import { computeFoldDamage, findMatchedSuit } from './rules.ts'

export type Action = { type: 'burn'; amount: number } | { type: 'fold' }

/** 지난 라운드들에서 화면에 공개된 것만 모은 기억 */
export interface Memory {
  /** 바로 앞 라운드에서 AI가 피해를 받았는가 */
  lostLast: boolean
  /** 플레이어가 바로 앞 라운드에 불태운 투지. 첫 라운드면 null */
  foeLastHeat: number | null
  /** 플레이어가 물러난 라운드 수 / 지금까지의 라운드 수 */
  foeFolds: number
  rounds: number
  /** 선후공 시험판: 플레이어가 선공(lead)과 후공(follow)일 때 투지를 고른 횟수와 불태운 합 */
  habit?: Record<'lead' | 'follow', { choices: number; heat: number }>
}

/**
 * AI가 알 수 있는 정보의 전부.
 * 플레이어의 패, 숨긴 카드, 마나, 스킬 사용 여부, 아직 공개하지 않은 행동은 넣지 않는다.
 */
export interface AiView {
  hand: readonly Card[]
  /** 공개된 가운데 카드만 */
  board: readonly Card[]
  canFold: boolean
  isHeld: boolean
  myHeat: number
  foeHeat: number
  /** 이번 라운드에 상대가 스스로 투지를 골라 공개한 횟수. 동시에 고르면 null */
  foeChoices: number | null
  /** 상대가 이번 라운드의 선공인가 */
  isFoeLeading: boolean
  myHp: number
  foeHp: number
  memory: Memory
}

/**
 * 상대가 이번 라운드에 태운 투지가 평소보다 얼마나 많은가. 양수면 강한 패, 음수면 약한 패의 낌새다.
 * 늘 세게 태우는 상대라면 평소 값이 올라가 겁먹지 않는다. 얼마나 믿을지는 성격(fear)이 정한다.
 */
export function readTell(view: HabitView, fear: number): number {
  const { weight, fearBase } = CONFIG.ai.tell
  const { foeChoices, foeHeat } = view
  if (!foeChoices) return 0
  const extraHeat = foeHeat * 100 - estimateUsualBurn(view) * foeChoices
  return Math.round((extraHeat * weight * (fearBase + fear)) / 10000)
}

type HabitView = Pick<AiView, 'foeChoices' | 'isFoeLeading' | 'foeHeat' | 'memory'>

/** 상대가 지금 자리에서 한 번에 태우는 투지의 평소 값(0.01 단위). 처음에는 보통 상대로 보고 라운드마다 고쳐 간다. */
export function estimateUsualBurn({ isFoeLeading, memory }: HabitView): number {
  const { usualBurn, usualChoices } = CONFIG.ai.tell
  const seat = isFoeLeading ? 'lead' : 'follow'
  const seen = memory.habit?.[seat] ?? { choices: 0, heat: 0 }
  return Math.round((seen.heat * 100 + usualBurn * usualChoices) / (seen.choices + usualChoices))
}

/** 계속했을 때의 예상 이득(피해량 기준, 음수면 손해). */
function estimateStayValue(view: AiView, guess: Estimate, win: number): number {
  const suitDamage = findMatchedSuit(view.hand) === 'damage' ? CONFIG.suitEffect.damage : 0
  let gain = guess.winPower + view.myHeat + view.foeHeat + suitDamage
  let loss = guess.losePower + view.foeHeat + view.myHeat
  if (gain >= view.foeHp) gain += CONFIG.ai.lethalWeight
  if (loss >= view.myHp) loss += CONFIG.ai.lethalWeight
  return Math.round((win * gain - (1000 - win) * loss) / 1000)
}

/** 블러프할 마음과 같은 난수를 쓰면 성격과 블러프가 엮이므로 시드를 바꾼다 */
const FICKLE_SEED_MASK = 0x9e3779b9

/** 이번 라운드에 쓸 네 값. 버릇에 따라 달라진다. */
export function chooseStyle(who: Personality, memory: Memory, moodSeed: number): Style {
  const { traits } = CONFIG.ai
  switch (who.trait) {
    case 'fickle': {
      const rng = makeRng(moodSeed ^ FICKLE_SEED_MASK)
      return PERSONALITIES[traits.fickle[rng.nextInt(traits.fickle.length)]!]
    }
    case 'revenge':
      return memory.lostLast ? traits.revenge : who
    case 'adapt': {
      const { usualFolds, usualRounds, minBluff, maxBluff } = traits.adapt
      const usual = Math.round((usualFolds * 100) / usualRounds)
      const seen = Math.round(((memory.foeFolds + usualFolds) * 100) / (memory.rounds + usualRounds))
      return { ...who, bluff: Math.max(minBluff, Math.min(maxBluff, who.bluff + seen - usual)) }
    }
    default:
      return who
  }
}

/**
 * 판단력만큼 성격 값을 서툰 쪽(음수)이나 노련한 쪽(양수)으로 당긴다.
 * 블러프 빈도와 절대 물러나지 않는 성격은 그 상대의 특징이라 건드리지 않는다.
 */
export function applySense(style: Style, sense: number): Style {
  const goal = sense < 0 ? CONFIG.ai.clumsy : CONFIG.ai.seasoned
  const pullToward = (from: number, to: number) => Math.round(from + ((to - from) * Math.abs(sense)) / 100)
  return {
    bluff: style.bluff,
    aggression: pullToward(style.aggression, goal.aggression),
    retreatAt: style.retreatAt === NEVER_RETREAT ? NEVER_RETREAT : pullToward(style.retreatAt, goal.retreatAt),
    fear: pullToward(style.fear, goal.fear),
  }
}

/** 뒤집을 가망이 있는 패(드로)로 더 자주 허세를 부리고, 가망 없는 패로는 덜 부린다. */
export function computeBluffPercent(style: Style, guess: Pick<Estimate, 'win' | 'ahead'>): number {
  const { drawFrom, draw, dead, deadBelow } = CONFIG.ai.bluffWith
  if (guess.win - guess.ahead >= drawFrom) return Math.min(100, Math.round((style.bluff * draw) / 100))
  return guess.win < deadBelow ? Math.round((style.bluff * dead) / 100) : style.bluff
}

/**
 * @param seed 이번 선택의 난수
 * @param moodSeed 라운드 동안 유지되는 난수. 블러프할 마음을 정한다
 * @param sense 난이도에 따른 판단력. applySense 참고
 * @param seen 스킬로 본 상대 카드. 시뮬레이션에서 플레이어를 맡을 때만 쓴다. 게임의 AI에게는 넘기지 않는다
 */
export function decide(
  view: AiView,
  who: Personality,
  seed: number,
  moodSeed: number,
  sense: number = getLevel(BASE_LEVEL).sense,
  seen: readonly Card[] = [],
): Action {
  if (view.isHeld) return { type: 'burn', amount: 0 }

  const style = applySense(chooseStyle(who, view.memory, moodSeed), sense)
  const rng = makeRng(seed)
  // 패와 공통 카드로 승률을 어림한다. 선후공이면 상대가 가졌을 법한 손을 공개한 투지로 좁힌다.
  const guess = estimate(view.hand, view.board, CONFIG.ai.samples, rng, seen, readTell(view, style.fear))
  const win = adjustWin(view, guess.win, style, rng)
  const maxBurn = Math.min(CONFIG.heat.maxBurn, CONFIG.heat.max - view.myHeat)
  const burnWithinLimit = (amount: number): Action => ({
    type: 'burn',
    amount: Math.max(0, Math.min(maxBurn, amount)),
  })

  // 흉내형은 두 번째 라운드부터 투지로 자기 패를 말하지 않는다.
  const copiedHeat = who.trait === 'mimic' ? view.memory.foeLastHeat : null
  const canBluff = copiedHeat === null && win < CONFIG.ai.bluffBelow && view.foeHeat < CONFIG.ai.bluffStopHeat
  if (canBluff && wantsToBluff(view, style, guess, moodSeed)) return burnWithinLimit(maxBurn - rng.nextInt(2))
  if (shouldFold(view, guess, win, style)) return { type: 'fold' }

  const turnsLeft = STREETS.length - getStreet(view)
  if (copiedHeat !== null) return burnWithinLimit(Math.ceil(Math.max(0, copiedHeat - view.myHeat) / turnsLeft))
  if (who.trait === 'ambush' && win >= CONFIG.ai.traits.ambushFrom)
    return burnWithinLimit(turnsLeft === 1 ? maxBurn : 0)
  return burnWithinLimit(chooseBurnByWin(win, style, rng))
}

/** 이번이 라운드의 몇 번째 선택인지. 공개된 카드 수로 안다 */
const getStreet = (view: AiView) => STREETS.indexOf(view.board.length)

/** 승률에 겁과 우연을 더한다. 선후공이면 겁은 이미 readTell로 반영했다. */
function adjustWin(view: AiView, win: number, style: Style, rng: Rng): number {
  const { noise, calmHeat } = CONFIG.ai
  const wobble = rng.nextInt(noise * 2 + 1) - noise
  const isTurnBased = view.foeChoices !== null
  const scare = isTurnBased ? 0 : Math.max(0, view.foeHeat - calmHeat) * style.fear
  return Math.max(0, Math.min(1000, win - scare + wobble))
}

/** 이번 라운드에 블러프할 마음이 있는지 */
function wantsToBluff(view: AiView, style: Style, guess: Estimate, moodSeed: number): boolean {
  const isTurnBased = view.foeChoices !== null
  return makeRng(moodSeed).rollPercent(isTurnBased ? computeBluffPercent(style, guess) : style.bluff)
}

/** 계속하는 손해가 물러나는 손해보다 견딜 수 없이 큰지 */
function shouldFold(view: AiView, guess: Estimate, win: number, style: Style): boolean {
  const cost = computeFoldDamage(view.foeHeat, getStreet(view))
  if (!view.canFold || cost >= view.myHp) return false
  return estimateStayValue(view, guess, win) * 100 < -cost * style.retreatAt
}

/** 이길 것 같은 만큼 태운다. 가끔 한 단계 어긋나 패를 읽기 어렵게 한다. */
function chooseBurnByWin(win: number, style: Style, rng: Rng): number {
  const { aggressionWeight, burnThresholds, wobblePercent } = CONFIG.ai
  const desire = win + (style.aggression - 50) * aggressionWeight
  const amount = burnThresholds.filter((threshold) => desire >= threshold).length
  if (!rng.rollPercent(wobblePercent)) return amount
  return amount + (rng.nextInt(2) ? 1 : -1)
}
