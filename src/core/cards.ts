import type { Rng } from './rng.ts'

/** 문양은 이름이 아니라 역할로 부른다. 이름과 그림은 테마가 정한다. */
export const SUITS = ['damage', 'resource', 'heal', 'disrupt'] as const
export type Suit = (typeof SUITS)[number]

/** 11 = J, 12 = Q, 13 = K, 14 = A */
export const RANKS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14] as const
export type Rank = (typeof RANKS)[number]
export const ACE = 14

export interface Card {
  readonly rank: Rank
  readonly suit: Suit
}

export const DECK: readonly Card[] = SUITS.flatMap((suit) => RANKS.map((rank) => ({ rank, suit })))

export const sameCard = (a: Card, b: Card) => a.rank === b.rank && a.suit === b.suit

/** 덱 순서대로 매긴 0~51 번호 */
export const cardIndex = (card: Card) => SUITS.indexOf(card.suit) * RANKS.length + card.rank - 2

export function deckWithout(excluded: readonly Card[]): Card[] {
  const gone = new Set(excluded.map(cardIndex))
  return DECK.filter((_, i) => !gone.has(i))
}

/** 앞에서부터 count장만 섞는다. 배열을 직접 바꾼다. */
export function shuffleFront<T>(items: { [i: number]: T; readonly length: number }, count: number, rng: Rng): void {
  for (let i = 0; i < count; i++) {
    const j = i + rng.int(items.length - i)
    const held = items[i]!
    items[i] = items[j]!
    items[j] = held
  }
}
