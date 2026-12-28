/** 상대 손과 남은 카드를 무작위로 상상해 승률을 어림한다. */
import { DECK, getCardIndex, shuffleFront, type Card } from './cards.ts'
import { encodeCard, getScorePower, listHandPicks, scoreCodes } from './hand.ts'
import type { Rng } from './rng.ts'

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

/** 상상한 승부의 결과. 배열은 표본마다 한 칸이다 */
interface Samples {
  /** 이기면 내 위력, 지면 -상대 위력, 비기면 0 */
  outcomes: Int32Array
  /** 지금 공개된 카드만으로 본 상대의 점수와 내 점수 */
  theirScores: Float64Array
  myScore: number
}

const BOARD_SIZE = 5
/** 상대의 손은 언제나 두 장이다 */
const THEIR_HAND_SIZE = 2
/** 낌새가 없을 때 표본 하나의 무게 */
const BASE_WEIGHT = 1000
/** 점수를 두 배로 세므로(이기면 2, 비기면 1) 천분율로 바꾸려면 500을 곱한다 */
const POINTS_TO_PERMILLE = 500

/** 상대 손을 2장으로 보고 나머지 카드를 무작위로 채워 승률을 추정한다. seen은 이미 본 상대 카드 */
export function estimate(
  hand: readonly Card[],
  board: readonly Card[],
  sampleCount: number,
  rng: Rng,
  seen: readonly Card[] = [],
  tell = 0,
): Estimate {
  const samples = drawSamples(hand, board, sampleCount, rng, seen)
  const getWeight = tell ? weighByTell(samples.theirScores, tell) : () => BASE_WEIGHT
  return summarize(samples, getWeight)
}

/** 모르는 카드를 뽑아 승부를 여러 번 상상한다. AI가 고를 때마다 수백 번 도므로 배열을 새로 만들지 않고 갈아 끼운다. */
function drawSamples(
  hand: readonly Card[],
  board: readonly Card[],
  sampleCount: number,
  rng: Rng,
  seen: readonly Card[],
): Samples {
  const deck = listUnknownCards([...hand, ...board, ...seen])
  const missing = BOARD_SIZE - board.length
  const unseen = THEIR_HAND_SIZE - seen.length

  const myPlays = listMyPlays(hand, board)
  const mySize = myPlays[0]!.length
  const myKnownSize = mySize - missing
  // 다섯 장이 모두 공개됐으면 내 점수는 하나뿐이다.
  const myFinalScore = missing === 0 ? scoreBestPlay(myPlays, mySize) : null

  const theirCards = new Int32Array(BOARD_SIZE + THEIR_HAND_SIZE)
  theirCards.set([...board, ...seen].map(encodeCard))
  const theirKnownSize = board.length + seen.length
  const theirShownSize = board.length + THEIR_HAND_SIZE

  const outcomes = new Int32Array(sampleCount)
  const theirScores = new Float64Array(sampleCount)
  for (let sample = 0; sample < sampleCount; sample++) {
    // 앞의 카드는 상대 손으로, 그다음 카드는 가운데로 간다.
    shuffleFront(deck, unseen + missing, rng)
    copyCards(deck, 0, theirCards, theirKnownSize, unseen)
    copyCards(deck, unseen, theirCards, theirShownSize, missing)
    for (const play of myPlays) copyCards(deck, unseen, play, myKnownSize, missing)

    const mine = myFinalScore ?? scoreBestPlay(myPlays, mySize)
    outcomes[sample] = computeOutcome(mine, scoreCodes(theirCards, theirCards.length))
    theirScores[sample] = scoreCodes(theirCards, theirShownSize)
  }
  return { outcomes, theirScores, myScore: scoreBestPlay(myPlays, myKnownSize) }
}

/** 아직 어디 있는지 모르는 카드 */
function listUnknownCards(known: readonly Card[]): Int32Array {
  const knownIndexes = new Set(known.map(getCardIndex))
  return Int32Array.from(DECK.filter((_, index) => !knownIndexes.has(index)).map(encodeCard))
}

/** 족보에 쓸 손 카드의 조합마다 한 벌. 손이 2장이면 하나뿐이다. 뒤쪽에는 아직 공개되지 않은 카드의 자리를 비워 둔다. */
function listMyPlays(hand: readonly Card[], board: readonly Card[]): Int32Array[] {
  return listHandPicks(hand.length).map((pick) => {
    const play = new Int32Array(pick.length + BOARD_SIZE)
    play.set([...pick.map((index) => hand[index]!), ...board].map(encodeCard))
    return play
  })
}

/** 덱의 카드를 다른 묶음의 정해진 자리에 넣는다 */
function copyCards(deck: Int32Array, deckStart: number, target: Int32Array, targetStart: number, count: number) {
  for (let offset = 0; offset < count; offset++) target[targetStart + offset] = deck[deckStart + offset]!
}

/** 앞에서부터 cardCount장만 보고 매긴 가장 좋은 점수 */
function scoreBestPlay(plays: readonly Int32Array[], cardCount: number): number {
  let best = 0
  for (const play of plays) best = Math.max(best, scoreCodes(play, cardCount))
  return best
}

/** 이기면 내 위력, 지면 -상대 위력, 비기면 0 */
function computeOutcome(mine: number, theirs: number): number {
  if (mine > theirs) return getScorePower(mine)
  return mine < theirs ? -getScorePower(theirs) : 0
}

/** 이기면 2점, 비기면 1점 */
function countPoints(mine: number, theirs: number): number {
  if (mine > theirs) return 2
  return mine < theirs ? 0 : 1
}

/** 표본을 무게대로 모아 평균을 낸다 */
function summarize({ outcomes, theirScores, myScore }: Samples, getWeight: (sample: number) => number): Estimate {
  let totalWeight = 0
  let finalPoints = 0
  let currentPoints = 0
  let winWeight = 0
  let loseWeight = 0
  let winPower = 0
  let losePower = 0

  for (let sample = 0; sample < outcomes.length; sample++) {
    const weight = getWeight(sample)
    const outcome = outcomes[sample]!
    totalWeight += weight
    finalPoints += countPoints(outcome, 0) * weight
    currentPoints += countPoints(myScore, theirScores[sample]!) * weight
    if (outcome > 0) {
      winWeight += weight
      winPower += outcome * weight
    } else if (outcome < 0) {
      loseWeight += weight
      losePower -= outcome * weight
    }
  }

  return {
    win: Math.round((finalPoints * POINTS_TO_PERMILLE) / totalWeight),
    winPower: winWeight ? Math.round(winPower / winWeight) : 0,
    losePower: loseWeight ? Math.round(losePower / loseWeight) : 0,
    ahead: Math.round((currentPoints * POINTS_TO_PERMILLE) / totalWeight),
  }
}

/**
 * 상대 손을 상상한 표본의 무게. tell이 양수면 지금 족보가 센 손일수록, 음수면 약한 손일수록 무겁게 센다.
 * 공통 카드와 맞물린 족보로 순위를 매기므로, 같은 투지라도 바닥과 내 패에 따라 겁나는 정도가 다르다.
 */
function weighByTell(scores: Float64Array, tell: number): (sample: number) => number {
  const sortedScores = scores.slice().sort()
  return (sample) => {
    const place = countLowerScores(sortedScores, scores[sample]!) / sortedScores.length
    return BASE_WEIGHT + Math.round(Math.abs(tell) * (tell > 0 ? place : 1 - place))
  }
}

/** 정렬된 점수에서 score보다 낮은 것의 수. 표본마다 부르므로 반씩 좁혀 찾는다. */
function countLowerScores(sortedScores: Float64Array, score: number): number {
  let low = 0
  let high = sortedScores.length
  while (low < high) {
    const middle = (low + high) >> 1
    if (sortedScores[middle]! < score) low = middle + 1
    else high = middle
  }
  return low
}
