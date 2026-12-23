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
function pack(category: number, ...ranks: number[]): number {
  let score = category
  for (let i = 0; i < 5; i++) score = score * BASE + (ranks[i] ?? 0)
  return score
}

/** 비트로 모은 숫자에서 가장 높은 스트레이트의 끝 숫자. 없으면 0. A는 1로도 쓴다. */
function straightHigh(mask: number): number {
  const bits = mask & (1 << 14) ? mask | 2 : mask
  for (let high = 14; high >= 5; high--) {
    const run = 0b11111 << (high - 4)
    if ((bits & run) === run) return high
  }
  return 0
}

/**
 * 카드 5장 이상에서 가장 좋은 5장의 점수. 클수록 세고, 같으면 비긴다.
 * 같은 카드가 두 장 있어도 되고, 같은 숫자 5장은 포카드다.
 */
export function handScore(cards: readonly Card[]): number {
  const counts = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
  const suitCounts = [0, 0, 0, 0]
  const suitMasks = [0, 0, 0, 0]
  let mask = 0
  for (const card of cards) {
    const s = SUIT_INDEX[card.suit]
    counts[card.rank]!++
    suitCounts[s]!++
    suitMasks[s]! |= 1 << card.rank
    mask |= 1 << card.rank
  }

  const flushSuit = suitCounts.findIndex((n) => n >= 5)
  if (flushSuit >= 0) {
    const high = straightHigh(suitMasks[flushSuit]!)
    if (high) return pack(8, high)
  }

  let four = 0
  let three = 0
  let pair = 0
  let secondPair = 0
  for (let r = 14; r >= 2; r--) {
    const n = counts[r]!
    if (n >= 4 && !four) four = r
    else if (n >= 3 && !three) three = r
    else if (n >= 2) {
      if (!pair) pair = r
      else if (!secondPair) secondPair = r
    }
  }

  /** 족보에 쓴 카드를 counts에서 뺀 뒤, 남은 것에서 높은 숫자를 n개 고른다. */
  const use = (rank: number, n: number) => void (counts[rank]! -= n)
  const kickers = (n: number) => {
    const out: number[] = []
    for (let r = 14; r >= 2 && out.length < n; r--) {
      for (let left = counts[r]!; left > 0 && out.length < n; left--) out.push(r)
    }
    return out
  }

  if (four) {
    use(four, 4)
    return pack(7, four, ...kickers(1))
  }
  if (three && pair) return pack(6, three, pair)
  if (flushSuit >= 0) {
    const ranks = cards
      .filter((c) => SUIT_INDEX[c.suit] === flushSuit)
      .map((c) => c.rank)
      .sort((a, b) => b - a)
    return pack(5, ...ranks) // 앞의 5개만 쓴다
  }
  const high = straightHigh(mask)
  if (high) return pack(4, high)
  if (three) {
    use(three, 3)
    return pack(3, three, ...kickers(2))
  }
  if (pair && secondPair) {
    use(pair, 2)
    use(secondPair, 2)
    return pack(2, pair, secondPair, ...kickers(1))
  }
  if (pair) {
    use(pair, 2)
    return pack(1, pair, ...kickers(3))
  }
  return pack(0, ...kickers(5))
}

export const scoreCategory = (score: number): HandCategory => CATEGORIES[Math.floor(score / CATEGORY_UNIT)]!
export const scorePower = (score: number): number => CONFIG.handPower[scoreCategory(score)]
/** 족보를 대표하는 숫자. '하이 카드 K'의 K. */
export const scoreTopRank = (score: number): number => Math.floor((score % CATEGORY_UNIT) / BASE ** 4)
