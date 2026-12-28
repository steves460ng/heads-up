/** 족보 판정: 순위, 키커, 여러 장에서 고르기, 손 제한 */
import { describe, expect, it } from 'vitest'
import { DECK, shuffleFront, type Card } from '../src/core/cards.ts'
import { CONFIG } from '../src/core/config.ts'
import {
  findBestFive,
  CATEGORIES,
  scoreHand,
  findMadeCards,
  findPlayMarks,
  scorePlay,
  getScoreCategory,
  getScorePower,
  getScoreTopRank,
} from '../src/core/hand.ts'
import { makeRng } from '../src/core/rng.ts'
import { parseCards } from './helpers.ts'

/** 글로 적은 패의 족보 */
const getCategory = (text: string) => getScoreCategory(scoreHand(parseCards(text)))
/** 글로 적은 패의 점수 */
const scoreText = (text: string) => scoreHand(parseCards(text))
/** 앞의 패가 이긴다 */
const expectToBeat = (stronger: string, weaker: string) =>
  expect(scoreText(stronger)).toBeGreaterThan(scoreText(weaker))
/** 두 패가 비긴다 */
const expectToTie = (first: string, second: string) => expect(scoreText(first)).toBe(scoreText(second))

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
    expect(getCategory(hand)).toBe(category)
    expect(getScorePower(scoreHand(parseCards(hand)))).toBe(power)
  })

  it('족보 순위는 순서대로 세다', () => {
    expect(CATEGORIES.map((category) => CONFIG.handPower[category])).toEqual([2, 4, 6, 8, 10, 12, 14, 18, 25])
  })

  it('A-2-3-4-5는 가장 낮은 스트레이트, 10-J-Q-K-A는 가장 높은 스트레이트', () => {
    expect(getCategory('Ad 2r 3h 4x 5d')).toBe('straight')
    expect(getCategory('Ad 2d 3d 4d 5d')).toBe('straightFlush')
    expectToBeat('2d 3r 4h 5x 6d', 'Ad 2r 3h 4x 5d')
    expectToBeat('Td Jr Qh Kx Ad', '9d Tr Jh Qx Kd')
    expectToBeat('2d 3d 4d 5d 6d', 'Ad 2d 3d 4d 5d')
  })

  it('K를 넘어 이어지는 스트레이트는 없다', () => expect(getCategory('Qd Kr Ah 2x 3d')).toBe('highCard'))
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
  ])('%s', (_, stronger, weaker) => expectToBeat(stronger, weaker))

  it('문양만 다르면 비긴다', () => expectToTie('Ad Kr 9h 5x 2d', 'Ax Kh 9d 5r 2h'))
  it('6번째 카드는 비교하지 않는다', () => expectToTie('Ad Kr Qh Jx 9d 3r', 'Ad Kr Qh Jx 9d 2r'))
})

describe('여러 장에서 고르기', () => {
  it('트리플 두 개는 풀하우스', () => {
    expect(getCategory('9d 9r 9h 4x 4d 4h Ad')).toBe('fullHouse')
    expectToTie('9d 9r 9h 4x 4d 4h Ad', '9d 9r 9h 4x 4d')
  })
  it('페어 세 개면 남은 가장 높은 카드가 키커', () => expectToTie('Ad Ar Kd Kr Qd Qr 2h', 'Ad Ar Kd Kr Qd'))
  it('스트레이트와 플러시가 따로 있으면 플러시', () => expect(getCategory('9d Td Jd Qd Kr 2d 3h')).toBe('flush'))

  it('5~8장에서 고른 결과가 모든 5장 조합 중 최고와 같다 (중복 카드 포함)', () => {
    const rng = makeRng(7)
    for (let trial = 0; trial < 6000; trial++) {
      const deck: Card[] = [...DECK]
      shuffleFront(deck, 8, rng)
      const hand = deck.slice(0, 5 + (trial % 4))
      if (trial % 3 === 0) hand[1] = hand[0]!
      const tested = trial % 2 ? hand : hand.map(narrowRank)
      const best = Math.max(...listFives(tested).map(scoreSlowly))
      expect(scoreHand(tested)).toBe(best)
    }
  })
})

describe('중복 카드', () => {
  it('같은 카드 두 장은 원 페어', () => expect(getCategory('Kd Kd 9h 5x 2d')).toBe('onePair'))
  it('같은 숫자 5장은 포카드이고 다섯 번째가 키커', () => {
    expect(getCategory('9d 9d 9r 9h 9x')).toBe('fourOfAKind')
    expectToTie('9d 9d 9r 9h 9x 3d', '9d 9r 9h 9x 9d')
    expectToBeat('9d 9d 9r 9h 9x Kd', '9d 9d 9r 9h 9x Qd')
  })
  it('겹친 카드는 스트레이트 플러시를 막지 않는다', () =>
    expect(getCategory('5d 5d 6d 7d 8d 9d')).toBe('straightFlush'))
  it('플러시에서는 겹친 숫자를 모두 센다', () => {
    expect(getCategory('Kd Kd 9d 5d 2d')).toBe('flush')
    expectToBeat('Kd Kd 9d 5d 2d', 'Kd Qd 9d 5d 2d')
  })
})

it('족보를 대표하는 숫자', () => {
  expect(getScoreTopRank(scoreHand(parseCards('Kd 7d Th Jx 4r')))).toBe(13)
  expect(getScoreTopRank(scoreHand(parseCards('4d 4r Ah Jx 9r')))).toBe(4)
})

/** 숫자를 다섯 가지로 좁혀 높은 족보도 자주 나오게 한다 */
const narrowRank = (card: Card): Card => ({ ...card, rank: (10 + (card.rank % 5)) as Card['rank'] })

/** 위치로 짚은 카드를 글로 돌려준다 */
const pickNames = (text: string, indexes: readonly number[]) => {
  const names = text.split(' ')
  return indexes.map((index) => names[index]).join(' ')
}

/** 다섯 장을 고르는 모든 방법 */
function listFives(cards: readonly Card[]): Card[][] {
  const found: Card[][] = []
  const pickFrom = (start: number, chosen: Card[]) => {
    if (chosen.length === 5) {
      found.push(chosen)
      return
    }
    for (let index = start; index < cards.length; index++) pickFrom(index + 1, [...chosen, cards[index]!])
  }
  pickFrom(0, [])
  return found
}

/** 같은 숫자끼리 묶어 [숫자, 장수]로. 많이 모인 것부터, 같으면 높은 숫자부터 */
function groupRanks(five: readonly Card[]): [rank: number, count: number][] {
  const counts = new Map<number, number>()
  for (const { rank } of five) counts.set(rank, (counts.get(rank) ?? 0) + 1)
  const groups = [...counts].sort((first, second) => second[1] - first[1] || second[0] - first[0])
  const [rank, count] = groups[0]!
  // 같은 숫자 다섯 장은 포카드와 키커로 본다.
  return count === 5
    ? [
        [rank, 4],
        [rank, 1],
      ]
    : groups
}

/** 본 코드와 다른 방식(정확히 5장, 묶음 크기순 정렬)으로 고른 족보와 견줄 숫자 */
function judgeSlowly(five: readonly Card[]): [category: number, tiebreak: number[]] {
  const groups = groupRanks(five)
  const groupedRanks = groups.map(([rank]) => rank)
  const sizes = groups.map(([, count]) => count).join('')
  const ranks = five.map((card) => card.rank).sort((first, second) => second - first)
  const isWheel = ranks.join() === '14,5,4,3,2'
  const isStraight = sizes === '11111' && (isWheel || ranks[0]! - ranks[4]! === 4)
  const isFlush = five.every((card) => card.suit === five[0]!.suit)
  const straightTop = [isWheel ? 5 : ranks[0]!]

  if (isStraight && isFlush) return [8, straightTop]
  if (sizes === '41') return [7, groupedRanks]
  if (sizes === '32') return [6, groupedRanks]
  if (isFlush) return [5, ranks]
  if (isStraight) return [4, straightTop]
  const categoryBySizes: Record<string, number> = { '311': 3, '221': 2, '2111': 1, '11111': 0 }
  return [categoryBySizes[sizes]!, groupedRanks]
}

/** 본 코드와 같은 모양으로 합친 점수 */
function scoreSlowly(five: readonly Card[]): number {
  const [category, tiebreak] = judgeSlowly(five)
  return [0, 1, 2, 3, 4].reduce((score, place) => score * 15 + (tiebreak[place] ?? 0), category)
}

describe('이긴 다섯 장', () => {
  const pickBest = (text: string) => pickNames(text, findBestFive(parseCards(text)))
  it('족보를 만든 카드와 키커를 고른다', () => {
    expect(pickBest('Ad 9r 5h 2x 9d Kr 3h')).toBe('Ad 9r 5h 9d Kr')
    expect(pickBest('2d 3r 4h 5x 9d Ar 9h')).toBe('2d 3r 4h 5x Ar')
    expect(pickBest('Ad Kd 9r 5d 2d 3d 4h')).toBe('Ad Kd 5d 2d 3d')
  })
  it('카드가 5장부터 8장까지일 때 고른 다섯 장의 점수가 전체와 같다', () => {
    const rng = makeRng(7)
    for (let trial = 0; trial < 400; trial++) {
      const deck = [...DECK]
      const size = 5 + (trial % 4)
      shuffleFront(deck, size, rng)
      const hand = deck.slice(0, size)
      if (trial % 5 === 0) hand[size - 1] = hand[0]! // 스킬로 같은 카드가 생길 수 있다
      const best = findBestFive(hand)
      expect(new Set(best).size).toBe(5)
      expect(scoreHand(best.map((index) => hand[index]!))).toBe(scoreHand(hand))
    }
  })
})

describe('족보를 만든 카드', () => {
  const pickMade = (text: string) => pickNames(text, findMadeCards(parseCards(text)))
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
  ])('%s → %s', (hand, expected) => expect(pickMade(hand)).toBe(expected))
})

describe('손에서는 2장까지만 쓴다', () => {
  const getPlayCategory = (hand: string, board: string) =>
    getScoreCategory(scorePlay(parseCards(hand), parseCards(board)))
  const pickMarked = (hand: string, board: string) =>
    pickNames(`${board} ${hand}`, findPlayMarks(parseCards(hand), parseCards(board)))
  it('손 4 A 4와 가운데 A 4 5는 풀하우스가 아니라 트리플이고, 쓴 카드만 짚는다', () => {
    expect(getPlayCategory('4d Ar 4h', 'Ah 4r 5d')).toBe('threeOfAKind')
    expect(pickMarked('4d Ar 4h', 'Ah 4r 5d')).toBe('4r 4d 4h')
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
  ])('%s + %s → %s', (hand, board, expected) => expect(getPlayCategory(hand, board)).toBe(expected))
  it('손이 2장이면 전과 같고, 3장이면 손을 2장까지 쓰는 조합 중 최고다. 카드를 더해 나빠지지 않는다', () => {
    const rng = makeRng(11)
    for (let trial = 0; trial < 2000; trial++) {
      const deck = trial % 2 ? [...DECK] : DECK.map(narrowRank)
      shuffleFront(deck, 8, rng)
      const hand = deck.slice(0, 3)
      const board = deck.slice(3, 8)
      const scoreWithTwo = scorePlay(hand.slice(0, 2), board)
      expect(scoreWithTwo).toBe(scoreHand(deck.slice(0, 2).concat(board)))
      const countFromHand = (five: Card[]) => five.filter((card) => hand.includes(card)).length
      const allowedFives = listFives([...hand, ...board]).filter((five) => countFromHand(five) <= 2)
      const best = Math.max(...allowedFives.map(scoreSlowly))
      const score = scorePlay(hand, board)
      expect(score).toBe(best)
      expect(score).toBeGreaterThanOrEqual(scoreWithTwo)
      const marks = findPlayMarks(hand, board, true)
      expect(marks.filter((index) => index >= board.length).length).toBeLessThanOrEqual(2)
      expect(scoreHand(marks.map((index) => [...board, ...hand][index]!))).toBe(score)
    }
  })
})
