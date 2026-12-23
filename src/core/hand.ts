import type { Card, Suit } from './cards.ts'
import { CONFIG, type HandCategory } from './config.ts'

/** 약한 것부터. 위치가 곧 순위다. */
export const CATEGORIES: readonly HandCategory[] = [
  'highCard',
  'onePair',
  'twoPair',
  'threeOfAKind',
  'straight',
  'flush',
  'fullHouse',
  'fourOfAKind',
  'straightFlush',
]

const BASE = 15
const CATEGORY_UNIT = BASE ** 5
const SUIT_INDEX: Record<Suit, number> = { damage: 0, resource: 1, heal: 2, disrupt: 3 }

/** 족보 순위와 비교할 숫자(최대 5개)를 정수 하나로 합친다. */
function pack(category: number, a = 0, b = 0, c = 0, d = 0, e = 0): number {
  return ((((category * BASE + a) * BASE + b) * BASE + c) * BASE + d) * BASE + e
}

/** 비트로 모은 숫자에서 가장 높은 스트레이트의 끝 숫자. 없으면 0. A는 1로도 쓴다. */
function straightHigh(mask: number): number {
  const bits = mask & (1 << 14) ? mask | 2 : mask
  const run = bits & (bits << 1) & (bits << 2) & (bits << 3) & (bits << 4)
  return run ? 31 - Math.clz32(run) : 0
}

const buffer = new Int32Array(16)
/**
 * 카드 5장 이상에서 가장 좋은 5장의 점수. 클수록 세고, 같으면 비긴다.
 * 같은 카드가 두 장 있어도 되고, 같은 숫자 5장은 포카드다.
 */
export function handScore(cards: readonly Card[]): number {
  for (let i = 0; i < cards.length; i++) buffer[i] = codeOf(cards[i]!)
  return codesScore(buffer, cards.length)
}

/** 가장 좋은 5장이 몇 번째 카드들인지. 화면에서 이긴 카드를 짚어 줄 때 쓴다. 점수가 같으면 앞의 카드를 고른다. */
export function bestFive(cards: readonly Card[]): number[] {
  const best = handScore(cards)
  const search = (picked: number[], from: number): number[] | null => {
    if (picked.length === 5) return handScore(picked.map((i) => cards[i]!)) === best ? picked : null
    for (let i = from; i <= cards.length - (5 - picked.length); i++) {
      const found = search([...picked, i], i + 1)
      if (found) return found
    }
    return null
  }
  return search([], 0) ?? []
}

/** 지금 족보를 만든 카드들의 위치. 키커는 빼고, 하이 카드면 비어 있다. 5장보다 적어도 된다. */
export function madeCards(cards: readonly Card[]): number[] {
  const category = scoreCategory(handScore(cards))
  if (category === 'highCard') return []
  const five = cards.length < 5 ? cards.map((_, i) => i) : bestFive(cards)
  if (category === 'straight' || category === 'flush' || category === 'straightFlush') return five
  return five.filter((i) => five.some((k) => k !== i && cards[k]!.rank === cards[i]!.rank))
}

/** 손 카드 수마다, 족보에 쓸 수 있는 손 카드의 조합. 손이 3장이어도 2장까지만 쓴다. */
export const handPicks = (size: number): readonly (readonly number[])[] => (size === 3 ? THREE_PICKS : [Array.from({ length: size }, (_, i) => i)])
const THREE_PICKS = [[0, 1], [0, 2], [1, 2]]

/** 족보에 쓰는 손 카드의 위치. 점수가 같으면 앞의 카드를 고른다. */
function playedOf(hand: readonly Card[], board: readonly Card[]): { played: readonly number[]; score: number } {
  let best = { played: [] as readonly number[], score: -1 }
  for (const played of handPicks(hand.length)) {
    const score = handScore([...board, ...played.map((i) => hand[i]!)])
    if (score > best.score) best = { played, score }
  }
  return best
}

/** 손과 가운데 카드로 만든 족보의 점수 */
export const playScore = (hand: readonly Card[], board: readonly Card[]): number => playedOf(hand, board).score

/** 족보를 만든 카드의 위치. 가운데, 손 순서로 센다. kickers면 키커까지 다섯 장을 모두 짚는다. */
export function playMarks(hand: readonly Card[], board: readonly Card[], kickers = false): number[] {
  const { played } = playedOf(hand, board)
  const at = [...board.map((_, i) => i), ...played.map((i) => board.length + i)]
  const cards = [...board, ...played.map((i) => hand[i]!)]
  return (kickers ? bestFive(cards) : madeCards(cards)).map((i) => at[i]!)
}

/** 카드 하나를 숫자의 비트와 문양(16번째 비트부터)을 합친 정수로 바꾼다. */
export const codeOf = (card: Card): number => (1 << card.rank) | (SUIT_INDEX[card.suit] << 16)

/** 앞에서부터 n장의 점수. AI가 한 번 고를 때 수백 번 부르므로 숫자를 비트로 모아 반복 없이 판정한다. */
export function codesScore(codes: Int32Array, n: number): number {
  /** 각각 1, 2, 3, 4, 5장 이상 있는 숫자 */
  let ones = 0
  let twos = 0
  let threes = 0
  let fours = 0
  let fives = 0
  /** 문양마다 몇 장인지. 4비트씩 */
  let suits = 0
  for (let i = 0; i < n; i++) {
    const bit = codes[i]! & 0xffff
    fives |= fours & bit
    fours |= threes & bit
    threes |= twos & bit
    twos |= ones & bit
    ones |= bit
    suits += 1 << ((codes[i]! >> 16) * 4)
  }

  /** 다섯 장 이상 모인 문양의 숫자들 */
  const flush = ((suits + 0x3333) & 0x8888) === 0 ? null : flushRanks(codes, n, suits)
  if (flush) {
    const high = straightHigh(flush.reduce((mask, r) => mask | (1 << r), 0))
    if (high) return pack(8, high)
  }
  if (fours) {
    const four = top(fours)
    return pack(7, four, top(without(ones, four) | fives))
  }
  const three = top(threes)
  const pair = top(three ? without(twos, three) : twos)
  if (three && pair) return pack(6, three, pair)
  if (flush) return pack(5, flush[0], flush[1], flush[2], flush[3], flush[4])
  const high = straightHigh(ones)
  if (high) return pack(4, high)

  // 여기부터는 족보에 쓴 숫자를 뺀 나머지가 모두 키커다.
  const main = three || pair
  const second = three ? 0 : top(without(twos, pair))
  const rest = without(without(ones, main), second)
  const a = top(rest)
  if (second) return pack(2, pair, second, a)
  const rest2 = without(rest, a)
  const b = top(rest2)
  if (three) return pack(3, three, a, b)
  const rest3 = without(rest2, b)
  const c = top(rest3)
  if (pair) return pack(1, pair, a, b, c)
  const rest4 = without(rest3, c)
  const d = top(rest4)
  return pack(0, a, b, c, d, top(without(rest4, d)))
}

/** 다섯 장 이상 모인 문양의 숫자를 높은 순서로. 같은 카드가 두 장이면 두 번 센다. */
function flushRanks(codes: Int32Array, n: number, suits: number): number[] {
  const ranks: number[] = []
  for (let i = 0; i < n; i++) {
    const suit = codes[i]! >> 16
    if (((suits >> (suit * 4)) & 15) >= 5) ranks.push(top(codes[i]! & 0xffff))
  }
  return ranks.sort((x, y) => y - x)
}

/** 가장 높은 숫자. 비어 있으면 0. */
const top = (mask: number) => (mask ? 31 - Math.clz32(mask) : 0)
const without = (mask: number, rank: number) => mask & ~(1 << rank)

export const scoreCategory = (score: number): HandCategory => CATEGORIES[Math.floor(score / CATEGORY_UNIT)]!
const POWERS = CATEGORIES.map((c) => CONFIG.handPower[c])
export const scorePower = (score: number): number => POWERS[(score / CATEGORY_UNIT) | 0]!
/** 족보를 대표하는 숫자. '하이 카드 K'의 K. */
export const scoreTopRank = (score: number): number => Math.floor((score % CATEGORY_UNIT) / BASE ** 4)
