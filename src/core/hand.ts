/** 족보의 점수. 점수는 정수 하나라서 크기만 견주면 승부가 난다. */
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

/** 족보의 순위. 반복해서 쓰므로 미리 찾아 둔다 */
const CATEGORY = Object.fromEntries(CATEGORIES.map((category, order) => [category, order])) as Record<
  HandCategory,
  number
>

/** 숫자가 14까지라서 15진수 한 자리에 하나씩 담는다 */
const BASE = 15
const CATEGORY_UNIT = BASE ** 5
const SUIT_INDEX: Record<Suit, number> = { damage: 0, resource: 1, heal: 2, disrupt: 3 }

/** 족보 순위와 비교할 숫자(최대 5개)를 정수 하나로 합친다. */
function pack(category: number, first = 0, second = 0, third = 0, fourth = 0, fifth = 0): number {
  return ((((category * BASE + first) * BASE + second) * BASE + third) * BASE + fourth) * BASE + fifth
}

/** 비트로 모은 숫자에서 가장 높은 스트레이트의 끝 숫자. 없으면 0. A는 1로도 쓴다. */
function findStraightHigh(mask: number): number {
  const bits = mask & (1 << 14) ? mask | 2 : mask
  const run = bits & (bits << 1) & (bits << 2) & (bits << 3) & (bits << 4)
  return run ? 31 - Math.clz32(run) : 0
}

/** 자주 부르므로 배열을 새로 만들지 않고 함께 쓴다 */
const buffer = new Int32Array(16)
/**
 * 카드 5장 이상에서 가장 좋은 5장의 점수. 클수록 세고, 같으면 비긴다.
 * 같은 카드가 두 장 있어도 되고, 같은 숫자 5장은 포카드다.
 */
export function scoreHand(cards: readonly Card[]): number {
  for (let index = 0; index < cards.length; index++) buffer[index] = encodeCard(cards[index]!)
  return scoreCodes(buffer, cards.length)
}

/** 가장 좋은 5장이 몇 번째 카드들인지. 화면에서 이긴 카드를 짚어 줄 때 쓴다. 점수가 같으면 앞의 카드를 고른다. */
export function findBestFive(cards: readonly Card[]): number[] {
  const best = scoreHand(cards)
  const search = (picked: number[], from: number): number[] | null => {
    if (picked.length === 5) return scoreHand(picked.map((index) => cards[index]!)) === best ? picked : null
    for (let index = from; index <= cards.length - (5 - picked.length); index++) {
      const found = search([...picked, index], index + 1)
      if (found) return found
    }
    return null
  }
  return search([], 0) ?? []
}

/** 지금 족보를 만든 카드들의 위치. 키커는 빼고, 하이 카드면 비어 있다. 5장보다 적어도 된다. */
export function findMadeCards(cards: readonly Card[]): number[] {
  const category = getScoreCategory(scoreHand(cards))
  if (category === 'highCard') return []
  const five = cards.length < 5 ? cards.map((_, position) => position) : findBestFive(cards)
  if (category === 'straight' || category === 'flush' || category === 'straightFlush') return five
  return five.filter((position) =>
    five.some((other) => other !== position && cards[other]!.rank === cards[position]!.rank),
  )
}

/** 손 카드 수마다, 족보에 쓸 수 있는 손 카드의 조합. 손이 3장이어도 2장까지만 쓴다. */
export const listHandPicks = (size: number): readonly (readonly number[])[] =>
  size === 3 ? THREE_PICKS : [Array.from({ length: size }, (_, index) => index)]
const THREE_PICKS = [
  [0, 1],
  [0, 2],
  [1, 2],
]

/** 족보에 쓰는 손 카드의 위치. 점수가 같으면 앞의 카드를 고른다. */
function findBestPlay(hand: readonly Card[], board: readonly Card[]): { played: readonly number[]; score: number } {
  let best = { played: [] as readonly number[], score: -1 }
  for (const played of listHandPicks(hand.length)) {
    const score = scoreHand([...board, ...played.map((index) => hand[index]!)])
    if (score > best.score) best = { played, score }
  }
  return best
}

/** 손과 가운데 카드로 만든 족보의 점수 */
export const scorePlay = (hand: readonly Card[], board: readonly Card[]): number => findBestPlay(hand, board).score

/** 족보를 만든 카드의 위치. 가운데, 손 순서로 센다. kickers면 키커까지 다섯 장을 모두 짚는다. */
export function findPlayMarks(hand: readonly Card[], board: readonly Card[], hasKickers = false): number[] {
  const { played } = findBestPlay(hand, board)
  const positions = [...board.map((_, index) => index), ...played.map((index) => board.length + index)]
  const cards = [...board, ...played.map((index) => hand[index]!)]
  return (hasKickers ? findBestFive(cards) : findMadeCards(cards)).map((index) => positions[index]!)
}

/** 카드 하나를 숫자의 비트와 문양(16번째 비트부터)을 합친 정수로 바꾼다. */
export const encodeCard = (card: Card): number => (1 << card.rank) | (SUIT_INDEX[card.suit] << SUIT_SHIFT)

/** 숫자와 문양을 센 결과. 숫자는 비트로 모은다 */
interface Tally {
  /** 각각 1, 2, 3, 4, 5장 이상 있는 숫자 */
  ones: number
  twos: number
  threes: number
  fours: number
  fives: number
  /** 문양마다 몇 장인지. 4비트씩 */
  suits: number
}
/** 한 번에 하나만 쓰므로 새로 만들지 않고 함께 쓴다 */
const tally: Tally = { ones: 0, twos: 0, threes: 0, fours: 0, fives: 0, suits: 0 }

const RANK_BITS = 0xffff
const SUIT_SHIFT = 16
/** 문양마다 3을 더했을 때 8의 자리가 켜지면 다섯 장 이상이다 */
const FLUSH_OFFSET = 0x3333
const FLUSH_BITS = 0x8888

/** 앞에서부터 count장의 숫자와 문양을 센다 */
function countCards(codes: Int32Array, count: number): Tally {
  let ones = 0
  let twos = 0
  let threes = 0
  let fours = 0
  let fives = 0
  let suits = 0
  for (let index = 0; index < count; index++) {
    const bit = codes[index]! & RANK_BITS
    fives |= fours & bit
    fours |= threes & bit
    threes |= twos & bit
    twos |= ones & bit
    ones |= bit
    suits += 1 << ((codes[index]! >> SUIT_SHIFT) * 4)
  }
  tally.ones = ones
  tally.twos = twos
  tally.threes = threes
  tally.fours = fours
  tally.fives = fives
  tally.suits = suits
  return tally
}

/** 앞에서부터 count장의 점수. AI가 한 번 고를 때 수백 번 부르므로 숫자를 비트로 모아 반복 없이 판정한다. */
export function scoreCodes(codes: Int32Array, count: number): number {
  const { ones, twos, threes, fours, fives, suits } = countCards(codes, count)
  const hasFlush = ((suits + FLUSH_OFFSET) & FLUSH_BITS) !== 0
  const flush = hasFlush ? listFlushRanks(codes, count, suits) : null
  if (flush) {
    const high = findStraightHigh(flush.reduce((mask, rank) => mask | (1 << rank), 0))
    if (high) return pack(CATEGORY.straightFlush, high)
  }
  if (fours) {
    const four = findTopRank(fours)
    return pack(CATEGORY.fourOfAKind, four, findTopRank(removeRank(ones, four) | fives))
  }

  const three = findTopRank(threes)
  const pair = findTopRank(three ? removeRank(twos, three) : twos)
  if (three && pair) return pack(CATEGORY.fullHouse, three, pair)
  if (flush) return pack(CATEGORY.flush, flush[0], flush[1], flush[2], flush[3], flush[4])
  const high = findStraightHigh(ones)
  if (high) return pack(CATEGORY.straight, high)
  return scoreWithKickers(ones, twos, three, pair)
}

/** 트리플 이하. 족보에 쓴 숫자를 뺀 나머지가 모두 키커다. three나 pair가 없으면 0 */
function scoreWithKickers(ones: number, twos: number, three: number, pair: number): number {
  const secondPair = three ? 0 : findTopRank(removeRank(twos, pair))
  const afterMade = removeRank(removeRank(ones, three || pair), secondPair)
  const kicker1 = findTopRank(afterMade)
  if (secondPair) return pack(CATEGORY.twoPair, pair, secondPair, kicker1)

  const afterFirst = removeRank(afterMade, kicker1)
  const kicker2 = findTopRank(afterFirst)
  if (three) return pack(CATEGORY.threeOfAKind, three, kicker1, kicker2)

  const afterSecond = removeRank(afterFirst, kicker2)
  const kicker3 = findTopRank(afterSecond)
  if (pair) return pack(CATEGORY.onePair, pair, kicker1, kicker2, kicker3)

  const afterThird = removeRank(afterSecond, kicker3)
  const kicker4 = findTopRank(afterThird)
  const kicker5 = findTopRank(removeRank(afterThird, kicker4))
  return pack(CATEGORY.highCard, kicker1, kicker2, kicker3, kicker4, kicker5)
}

/** 다섯 장 이상 모인 문양의 숫자를 높은 순서로. 같은 카드가 두 장이면 두 번 센다. */
function listFlushRanks(codes: Int32Array, count: number, suits: number): number[] {
  const ranks: number[] = []
  for (let index = 0; index < count; index++) {
    const suit = codes[index]! >> SUIT_SHIFT
    if (((suits >> (suit * 4)) & 15) >= 5) ranks.push(findTopRank(codes[index]! & RANK_BITS))
  }
  return ranks.sort((rank, other) => other - rank)
}

/** 가장 높은 숫자. 비어 있으면 0. */
const findTopRank = (mask: number) => (mask ? 31 - Math.clz32(mask) : 0)
/** 비트로 모은 숫자에서 하나를 뺀다 */
const removeRank = (mask: number, rank: number) => mask & ~(1 << rank)

/** 점수에서 족보를 꺼낸다 */
export const getScoreCategory = (score: number): HandCategory => CATEGORIES[Math.floor(score / CATEGORY_UNIT)]!
const POWERS = CATEGORIES.map((category) => CONFIG.handPower[category])
/** 점수에서 족보의 위력을 꺼낸다 */
export const getScorePower = (score: number): number => POWERS[(score / CATEGORY_UNIT) | 0]!
/** 족보를 대표하는 숫자. '하이 카드 K'의 K. */
export const getScoreTopRank = (score: number): number => Math.floor((score % CATEGORY_UNIT) / BASE ** 4)
