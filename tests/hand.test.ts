import { describe, expect, it } from 'vitest'
import { DECK, shuffleFront, type Card } from '../src/core/cards.ts'
import { CONFIG } from '../src/core/config.ts'
import { bestFive, CATEGORIES, handScore, madeCards, playMarks, playScore, scoreCategory, scorePower, scoreTopRank } from '../src/core/hand.ts'
import { makeRng } from '../src/core/rng.ts'
import { cards } from './helpers.ts'

const cat = (text: string) => scoreCategory(handScore(cards(text)))
const beats = (a: string, b: string) => expect(handScore(cards(a))).toBeGreaterThan(handScore(cards(b)))
const ties = (a: string, b: string) => expect(handScore(cards(a))).toBe(handScore(cards(b)))

describe('족보', () => {
  it.each([
    ['Ad Kr 9h 5x 2d', 'highCard', 2],
    ['Ad Ar 9h 5x 2d', 'onePair', 4],
    ['Ad Ar 9h 9x 2d', 'twoPair', 6],
    ['Ad Ar Ah 9x 2d', 'threeOfAKind', 8],
    ['9d Tr Jh Qx Kd', 'straight', 10],
    ['Ad Kd 9d 5d 2d', 'flush', 12],
    ['Ad Ar Ah 9x 9d', 'fullHouse', 14],
    ['Ad Ar Ah Ax 9d', 'fourOfAKind', 18],
    ['9d Td Jd Qd Kd', 'straightFlush', 25],
  ])('%s → %s (위력 %i)', (hand, category, power) => {
    expect(cat(hand)).toBe(category)
    expect(scorePower(handScore(cards(hand)))).toBe(power)
  })

  it('족보 순위는 순서대로 세다', () => {
    expect(CATEGORIES.map((c) => CONFIG.handPower[c])).toEqual([2, 4, 6, 8, 10, 12, 14, 18, 25])
  })

  it('A-2-3-4-5는 가장 낮은 스트레이트, 10-J-Q-K-A는 가장 높은 스트레이트', () => {
    expect(cat('Ad 2r 3h 4x 5d')).toBe('straight')
    expect(cat('Ad 2d 3d 4d 5d')).toBe('straightFlush')
    beats('2d 3r 4h 5x 6d', 'Ad 2r 3h 4x 5d')
    beats('Td Jr Qh Kx Ad', '9d Tr Jh Qx Kd')
    beats('2d 3d 4d 5d 6d', 'Ad 2d 3d 4d 5d')
  })

  it('K를 넘어 이어지는 스트레이트는 없다', () => expect(cat('Qd Kr Ah 2x 3d')).toBe('highCard'))
})

describe('키커', () => {
  it.each([
    ['하이 카드 마지막 장', 'Ad Kr 9h 5x 3d', 'Ax Kh 9d 5r 2d'],
    ['원 페어 숫자', '3d 3r 4h 5x 7d', '2d 2r Ah Kx Qd'],
    ['원 페어 키커', 'Ad Ar 9h 5x 3d', 'Ah Ax 9d 5r 2d'],
    ['투 페어 높은 쪽', 'Kd Kr 2h 2x 3d', 'Qd Qr Jh Jx Ad'],
    ['투 페어 낮은 쪽', 'Kd Kr 4h 4x 2d', 'Kh Kx 3h 3x Ad'],
    ['투 페어 키커', 'Kd Kr 4h 4x 3d', 'Kh Kx 4d 4r 2d'],
    ['트리플 키커', '8d 8r 8h Ax 3d', '8d 8r 8h Ax 2d'],
    ['플러시 마지막 장', 'Ad Kd 9d 5d 3d', 'Ax Kx 9x 5x 2x'],
    ['풀하우스는 트리플 먼저', '3d 3r 3h 2x 2d', '2d 2r 2h Ax Ad'],
    ['풀하우스 페어', '3d 3r 3h 5x 5d', '3d 3r 3h 4x 4d'],
    ['포카드 키커', '9d 9r 9h 9x Ad', '9d 9r 9h 9x Kd'],
  ])('%s', (_, a, b) => beats(a, b))

  it('문양만 다르면 비긴다', () => ties('Ad Kr 9h 5x 2d', 'Ax Kh 9d 5r 2h'))
  it('6번째 카드는 비교하지 않는다', () => ties('Ad Kr Qh Jx 9d 3r', 'Ad Kr Qh Jx 9d 2r'))
})

describe('여러 장에서 고르기', () => {
  it('트리플 두 개는 풀하우스', () => {
    expect(cat('9d 9r 9h 4x 4d 4h Ad')).toBe('fullHouse')
    ties('9d 9r 9h 4x 4d 4h Ad', '9d 9r 9h 4x 4d')
  })
  it('페어 세 개면 남은 가장 높은 카드가 키커', () => ties('Ad Ar Kd Kr Qd Qr 2h', 'Ad Ar Kd Kr Qd'))
  it('스트레이트와 플러시가 따로 있으면 플러시', () => expect(cat('9d Td Jd Qd Kr 2d 3h')).toBe('flush'))

  it('5~8장에서 고른 결과가 모든 5장 조합 중 최고와 같다 (중복 카드 포함)', () => {
    const rng = makeRng(7)
    for (let trial = 0; trial < 6000; trial++) {
      const deck: Card[] = [...DECK]
      shuffleFront(deck, 8, rng)
      const hand = deck.slice(0, 5 + (trial % 4))
      if (trial % 3 === 0) hand[1] = hand[0]!
      // 좁은 범위의 숫자로 높은 족보도 자주 나오게 한다.
      const tight = trial % 2 ? hand : hand.map((c) => ({ ...c, rank: (10 + (c.rank % 5)) as Card['rank'] }))
      const best = Math.max(...fives(tight).map((five) => slowScore(five)))
      expect(handScore(tight)).toBe(best)
    }
  })
})

describe('중복 카드', () => {
  it('같은 카드 두 장은 원 페어', () => expect(cat('Kd Kd 9h 5x 2d')).toBe('onePair'))
  it('같은 숫자 5장은 포카드이고 다섯 번째가 키커', () => {
    expect(cat('9d 9d 9r 9h 9x')).toBe('fourOfAKind')
    ties('9d 9d 9r 9h 9x 3d', '9d 9r 9h 9x 9d')
    beats('9d 9d 9r 9h 9x Kd', '9d 9d 9r 9h 9x Qd')
  })
  it('겹친 카드는 스트레이트 플러시를 막지 않는다', () => expect(cat('5d 5d 6d 7d 8d 9d')).toBe('straightFlush'))
  it('플러시에서는 겹친 숫자를 모두 센다', () => {
    expect(cat('Kd Kd 9d 5d 2d')).toBe('flush')
    beats('Kd Kd 9d 5d 2d', 'Kd Qd 9d 5d 2d')
  })
})

it('족보를 대표하는 숫자', () => {
  expect(scoreTopRank(handScore(cards('Kd 7d Th Jx 4r')))).toBe(13)
  expect(scoreTopRank(handScore(cards('4d 4r Ah Jx 9r')))).toBe(4)
})

function fives(list: Card[]): Card[][] {
  const out: Card[][] = []
  const pick = (from: number, chosen: Card[]) => {
    if (chosen.length === 5) return void out.push(chosen)
    for (let i = from; i < list.length; i++) pick(i + 1, [...chosen, list[i]!])
  }
  pick(0, [])
  return out
}

/** 본 코드와 다른 방식(정확히 5장, 묶음 크기순 정렬)으로 계산한 점수 */
function slowScore(five: Card[]): number {
  const groups = new Map<number, number>()
  for (const c of five) groups.set(c.rank, (groups.get(c.rank) ?? 0) + 1)
  let sorted = [...groups].sort((a, b) => b[1] - a[1] || b[0] - a[0])
  if (sorted[0]![1] === 5) sorted = [[sorted[0]![0], 4], [sorted[0]![0], 1]]
  const sizes = sorted.map(([, n]) => n).join('')
  const flush = five.every((c) => c.suit === five[0]!.suit)
  const ranks = five.map((c) => c.rank).sort((a, b) => b - a)
  const wheel = ranks.join() === '14,5,4,3,2'
  const straight = sizes === '11111' && (wheel || ranks[0]! - ranks[4]! === 4)
  const byGroup = sorted.map(([r]) => r)
  const line = [wheel ? 5 : ranks[0]!]
  const [category, tiebreak]: [number, number[]] =
    straight && flush ? [8, line]
    : sizes === '41' ? [7, byGroup]
    : sizes === '32' ? [6, byGroup]
    : flush ? [5, ranks]
    : straight ? [4, line]
    : [{ '311': 3, '221': 2, '2111': 1, '11111': 0 }[sizes]!, byGroup]
  return [0, 1, 2, 3, 4].reduce((s, i) => s * 15 + (tiebreak[i] ?? 0), category)
}

describe('이긴 다섯 장', () => {
  const pick = (text: string) => bestFive(cards(text)).map((i) => text.split(' ')[i]).join(' ')
  it('족보를 만든 카드와 키커를 고른다', () => {
    expect(pick('Ad 9r 5h 2x 9d Kr 3h')).toBe('Ad 9r 5h 9d Kr')
    expect(pick('2d 3r 4h 5x 9d Ar 9h')).toBe('2d 3r 4h 5x Ar')
    expect(pick('Ad Kd 9r 5d 2d 3d 4h')).toBe('Ad Kd 5d 2d 3d')
  })
  it('카드가 5장부터 8장까지일 때 고른 다섯 장의 점수가 전체와 같다', () => {
    const rng = makeRng(7)
    for (let n = 0; n < 400; n++) {
      const deck = [...DECK]
      const size = 5 + (n % 4)
      shuffleFront(deck, size, rng)
      const hand = deck.slice(0, size)
      if (n % 5 === 0) hand[size - 1] = hand[0]! // 스킬로 같은 카드가 생길 수 있다
      const best = bestFive(hand)
      expect(new Set(best).size).toBe(5)
      expect(handScore(best.map((i) => hand[i]!))).toBe(handScore(hand))
    }
  })
})

describe('족보를 만든 카드', () => {
  const made = (text: string) => madeCards(cards(text)).map((i) => text.split(' ')[i]).join(' ')
  it.each([
    ['Ad Kr', ''],
    ['Ad Ar', 'Ad Ar'],
    ['Ad Kr Ax', 'Ad Ax'],
    ['Kd 9r 5h 2x 9d', '9r 9d'],
    ['Kd 9r 5h 2x 7d Ar 3h', ''],
    ['Kd 9r Kh 2x 9d Ar 3h', 'Kd 9r Kh 9d'],
    ['Kd 9r Kh 9x 9d Ar Ah', '9r 9x 9d Ar Ah'],
    ['Kd 9r 9h 9x 9d Ar Ah', '9r 9h 9x 9d'],
    ['2d 3r 4h 5x 9d Ar 9h', '2d 3r 4h 5x Ar'],
    ['Ad Kd 9r 5d 2d 3d 4h', 'Ad Kd 5d 2d 3d'],
  ])('%s → %s', (hand, expected) => expect(made(hand)).toBe(expected))
})

describe('손에서는 2장까지만 쓴다', () => {
  const play = (hand: string, board: string) => scoreCategory(playScore(cards(hand), cards(board)))
  const marks = (hand: string, board: string) => {
    const all = [...board.split(' '), ...hand.split(' ')]
    return playMarks(cards(hand), cards(board)).map((i) => all[i]).join(' ')
  }
  it('손 4 A 4와 가운데 A 4 5는 풀하우스가 아니라 트리플이고, 쓴 카드만 짚는다', () => {
    expect(play('4d Ar 4h', 'Ah 4r 5d')).toBe('threeOfAKind')
    expect(marks('4d Ar 4h', 'Ah 4r 5d')).toBe('4r 4d 4h')
  })
  it.each([
    ['4d 4r 4h', 'Ah 9r 5d 2x Kd', 'onePair'],
    ['Ad Kd Qd', '2d 3d 9r 9h Tx', 'onePair'],
    ['Ad Kd Qd', '2d 3d 4d 9h Tx', 'flush'],
    ['9d Tr Jh', 'Qx Kd 2r 3h 4x', 'highCard'],
    ['9d Tr Jh', '8x Qd 7r 2h 2x', 'onePair'],
    ['9d Tr Jh', '8x Qd Jr 2h 3x', 'straight'],
    ['3d 2r 4h', '9d 9r 9h 9x Kd', 'fourOfAKind'],
    ['Ad 2r 3h', 'Kd Qd Jd 9d 4r', 'flush'],
  ])('%s + %s → %s', (hand, board, expected) => expect(play(hand, board)).toBe(expected))
  it('손이 2장이면 전과 같고, 3장이면 손을 2장까지 쓰는 조합 중 최고다. 카드를 더해 나빠지지 않는다', () => {
    const rng = makeRng(11)
    for (let n = 0; n < 2000; n++) {
      const deck = DECK.map((c) => (n % 2 ? c : { ...c, rank: (10 + (c.rank % 5)) as Card['rank'] }))
      shuffleFront(deck, 8, rng)
      const [hand, board] = [deck.slice(0, 3), deck.slice(3, 8)]
      const two = playScore(hand.slice(0, 2), board)
      expect(two).toBe(handScore(deck.slice(0, 2).concat(board)))
      const best = Math.max(...fives([...hand, ...board]).filter((five) => five.filter((c) => hand.includes(c)).length <= 2).map(slowScore))
      const score = playScore(hand, board)
      expect(score).toBe(best)
      expect(score).toBeGreaterThanOrEqual(two)
      const five = playMarks(hand, board, true)
      expect(five.filter((i) => i >= 5).length).toBeLessThanOrEqual(2)
      expect(handScore(five.map((i) => [...board, ...hand][i]!))).toBe(score)
    }
  })
})
