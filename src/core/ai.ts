import { cardIndex, DECK, shuffleFront, type Card } from './cards.ts'
import { BASE_LEVEL, CONFIG, levelOf, NEVER_RETREAT, PERSONALITIES, STREETS, type Personality, type Style } from './config.ts'
import { codeOf, codesScore, handPicks, scorePower } from './hand.ts'
import { makeRng, type Rng } from './rng.ts'
import { foldDamage, matchedSuit } from './rules.ts'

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
  mustHold: boolean
  myHeat: number
  foeHeat: number
  /** 선후공 시험판: 이번 라운드에 상대가 투지를 골라 공개한 횟수. 동시에 고르면 null */
  foeChoices: number | null
  myHp: number
  foeHp: number
  memory: Memory
}

export interface Estimate {
  /** 이길 확률(‰). 비기면 절반으로 센다. */
  win: number
  /** 이겼을 때 내 족보 위력의 평균 */
  winPower: number
  /** 졌을 때 상대 족보 위력의 평균 */
  losePower: number
  /** 지금 공개된 카드만으로 앞서 있을 확률(‰) */
  ahead: number
}

/**
 * 상대 손을 상상한 표본의 무게. tell이 양수면 지금 족보가 센 손일수록, 음수면 약한 손일수록 무겁게 센다.
 * 공통 카드와 맞물린 족보로 순위를 매기므로, 같은 투지라도 바닥과 내 패에 따라 겁나는 정도가 다르다.
 */
function weigh(scores: Float64Array, tell: number): (i: number) => number {
  const sorted = scores.slice().sort()
  const place = (score: number) => {
    let low = 0
    let high = sorted.length
    while (low < high) {
      const mid = (low + high) >> 1
      if (sorted[mid]! < score) low = mid + 1
      else high = mid
    }
    return low / sorted.length
  }
  return (i) => 1000 + Math.round(Math.abs(tell) * (tell > 0 ? place(scores[i]!) : 1 - place(scores[i]!)))
}

/** 상대 손을 2장으로 보고 나머지 카드를 무작위로 채워 승률을 추정한다. seen은 이미 본 상대 카드 */
export function estimate(hand: readonly Card[], board: readonly Card[], samples: number, rng: Rng, seen: readonly Card[] = [], tell = 0): Estimate {
  const known = new Set([...hand, ...board, ...seen].map(cardIndex))
  const deck = Int32Array.from(DECK.filter((_, i) => !known.has(i)).map(codeOf))
  const missing = 5 - board.length
  const theirBase = board.length
  /** 족보에 쓸 손 카드의 조합마다 한 벌. 손이 2장이면 하나뿐이다. */
  const mineSets = handPicks(hand.length).map((pick) => Int32Array.from([...pick.map((i) => hand[i]!), ...board].map(codeOf)))
  const mineBase = mineSets[0]!.length
  const mineCards = mineSets.map((base) => {
    const all = new Int32Array(mineBase + missing)
    all.set(base)
    return all
  })
  const mineScore = () => {
    let best = 0
    for (const codes of mineCards) best = Math.max(best, codesScore(codes, mineBase + missing))
    return best
  }
  const theirCards = new Int32Array(7)
  theirCards.set([...board, ...seen].map(codeOf))
  /** 아직 모르는 상대 카드 수 */
  const unseen = 2 - seen.length
  const mineNow = playNow(hand, board)
  const theirNow = new Float64Array(samples)
  /** 표본마다 이기면 내 위력, 지면 -상대 위력, 비기면 0 */
  const outcomes = new Int32Array(samples)
  /** 다섯 장이 모두 공개됐으면 내 점수는 하나뿐이다. */
  const fixed = missing === 0 ? mineScore() : null
  for (let i = 0; i < samples; i++) {
    shuffleFront(deck, unseen + missing, rng)
    // 표본마다 배열을 새로 만들지 않고 뒤쪽만 갈아 끼운다.
    for (let k = 0; k < missing; k++) {
      for (const codes of mineCards) codes[mineBase + k] = deck[unseen + k]!
      theirCards[theirBase + 2 + k] = deck[unseen + k]!
    }
    for (let k = 0; k < unseen; k++) theirCards[theirBase + seen.length + k] = deck[k]!
    const mine = fixed ?? mineScore()
    const theirs = codesScore(theirCards, 7)
    outcomes[i] = mine > theirs ? scorePower(mine) : mine < theirs ? -scorePower(theirs) : 0
    theirNow[i] = codesScore(theirCards, theirBase + 2)
  }

  const weight = tell ? weigh(theirNow, tell) : () => 1000
  let total = 0
  let points = 0
  let nowPoints = 0
  let wins = 0
  let losses = 0
  let winPower = 0
  let losePower = 0
  for (let i = 0; i < samples; i++) {
    const w = weight(i)
    const power = outcomes[i]!
    total += w
    points += power > 0 ? 2 * w : power ? 0 : w
    nowPoints += mineNow > theirNow[i]! ? 2 * w : mineNow < theirNow[i]! ? 0 : w
    if (power > 0) {
      wins += w
      winPower += power * w
    } else if (power < 0) {
      losses += w
      losePower -= power * w
    }
  }
  return {
    win: Math.round((points * 500) / total),
    winPower: wins ? Math.round(winPower / wins) : 0,
    losePower: losses ? Math.round(losePower / losses) : 0,
    ahead: Math.round((nowPoints * 500) / total),
  }
}

const playNow = (hand: readonly Card[], board: readonly Card[]) =>
  Math.max(...handPicks(hand.length).map((pick) => {
    const codes = Int32Array.from([...pick.map((i) => hand[i]!), ...board].map(codeOf))
    return codesScore(codes, codes.length)
  }))

/**
 * 선후공 시험판: 상대가 이번 라운드에 태운 투지가 평소보다 얼마나 많은가. 양수면 강한 패, 음수면 약한 패의 낌새다.
 * 늘 세게 태우는 상대라면 평소 값이 올라가 겁먹지 않는다. 얼마나 믿을지는 성격(fear)이 정한다.
 */
export function readTell(view: HabitView, fear: number): number {
  const { weight, fearBase } = CONFIG.ai.tell
  const choices = view.foeChoices
  if (!choices) return 0
  return Math.round(((view.foeHeat * 100 - usualBurn(view) * choices) * weight * (fearBase + fear)) / 10000)
}

type HabitView = Pick<AiView, 'foeChoices' | 'foeHeat' | 'memory' | 'board'>

/** 상대가 지금 자리에서 한 번에 태우는 투지의 평소 값(0.01 단위). 처음에는 보통 상대로 보고 라운드마다 고쳐 간다. */
export function usualBurn({ foeChoices, memory, board }: HabitView): number {
  const { usualBurn: first, usualChoices } = CONFIG.ai.tell
  const seat = (foeChoices ?? 0) > STREETS.indexOf(board.length) ? 'lead' : 'follow'
  const seen = memory.habit?.[seat] ?? { choices: 0, heat: 0 }
  return Math.round((seen.heat * 100 + first * usualChoices) / (seen.choices + usualChoices))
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

/** 이번 라운드에 쓸 네 값. 버릇에 따라 달라진다. */
export function styleOf(who: Personality, memory: Memory, moodSeed: number): Style {
  const { traits } = CONFIG.ai
  switch (who.trait) {
    case 'fickle':
      // 블러프할 마음과 같은 난수를 쓰면 성격과 블러프가 엮이므로 시드를 바꾼다.
      return PERSONALITIES[traits.fickle[makeRng(moodSeed ^ 0x9e3779b9).int(traits.fickle.length)]!]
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
export function withSense(style: Style, sense: number): Style {
  const goal = sense < 0 ? CONFIG.ai.clumsy : CONFIG.ai.seasoned
  const pull = (from: number, to: number) => Math.round(from + ((to - from) * Math.abs(sense)) / 100)
  return {
    bluff: style.bluff,
    aggression: pull(style.aggression, goal.aggression),
    retreatAt: style.retreatAt === NEVER_RETREAT ? NEVER_RETREAT : pull(style.retreatAt, goal.retreatAt),
    fear: pull(style.fear, goal.fear),
  }
}

/** 뒤집을 가망이 있는 패(드로)로 더 자주 허세를 부리고, 가망 없는 패로는 덜 부린다. */
export function bluffChance(style: Style, est: Pick<Estimate, 'win' | 'ahead'>): number {
  const { drawFrom, draw, dead, deadBelow } = CONFIG.ai.bluffWith
  if (est.win - est.ahead >= drawFrom) return Math.min(100, Math.round((style.bluff * draw) / 100))
  return est.win < deadBelow ? Math.round((style.bluff * dead) / 100) : style.bluff
}

/**
 * @param seed 이번 선택의 난수
 * @param moodSeed 라운드 동안 유지되는 난수. 블러프할 마음을 정한다
 * @param sense 난이도에 따른 판단력. withSense 참고
 * @param seen 스킬로 본 상대 카드. 시뮬레이션에서 플레이어를 맡을 때만 쓴다. 게임의 AI에게는 넘기지 않는다
 */
export function decide(
  view: AiView, who: Personality, seed: number, moodSeed: number, sense: number = levelOf(BASE_LEVEL).sense,
  seen: readonly Card[] = [],
): Action {
  if (view.mustHold) return { type: 'burn', amount: 0 }

  const ai = CONFIG.ai
  const maxBurn = Math.min(CONFIG.heat.maxBurn, CONFIG.heat.max - view.myHeat)
  const turns = view.foeChoices !== null
  const style = withSense(styleOf(who, view.memory, moodSeed), sense)
  const rng = makeRng(seed)
  // 패와 공통 카드로 승률을 어림한다. 선후공이면 상대가 가졌을 법한 손을 공개한 투지로 좁힌다.
  const est = estimate(view.hand, view.board, ai.samples, rng, seen, readTell(view, style.fear))
  const wobble = rng.int(ai.noise * 2 + 1) - ai.noise
  const scare = turns ? 0 : Math.max(0, view.foeHeat - ai.calmHeat) * style.fear
  const win = Math.max(0, Math.min(1000, est.win - scare + wobble))
  const street = STREETS.indexOf(view.board.length)
  /** 이번을 포함해 남은 선택 횟수 */
  const turnsLeft = STREETS.length - street

  // 흉내형은 두 번째 라운드부터 투지로 자기 패를 말하지 않는다.
  const copied = who.trait === 'mimic' ? view.memory.foeLastHeat : null
  const wantsToBluff = copied === null && makeRng(moodSeed).chance(turns ? bluffChance(style, est) : style.bluff)
  const bluffing = wantsToBluff && win < ai.bluffBelow && view.foeHeat < ai.bluffStopHeat
  if (bluffing) return { type: 'burn', amount: Math.max(0, maxBurn - rng.int(2)) }

  const cost = foldDamage(view.foeHeat, street)
  if (view.canFold && cost < view.myHp) {
    if (valueOfStaying(view, est, win) * 100 < -cost * style.retreatAt) return { type: 'fold' }
  }

  if (copied !== null) {
    const rest = Math.max(0, copied - view.myHeat)
    return { type: 'burn', amount: Math.min(maxBurn, Math.ceil(rest / turnsLeft)) }
  }
  if (who.trait === 'ambush' && win >= ai.traits.ambushFrom) {
    return { type: 'burn', amount: turnsLeft === 1 ? maxBurn : 0 }
  }

  const desire = win + (style.aggression - 50) * ai.aggressionWeight
  let amount = ai.burnThresholds.filter((t) => desire >= t).length
  if (rng.chance(ai.wobblePercent)) amount += rng.int(2) ? 1 : -1
  return { type: 'burn', amount: Math.max(0, Math.min(maxBurn, amount)) }
}
