/** 라운드 결과를 화면에 보여 줄 문구와 내역으로 바꾼다. */
import type { Battle, RoundResult } from '../../core/battle.ts'
import type { Suit } from '../../core/cards.ts'
import { CONFIG } from '../../core/config.ts'
import { getScoreCategory, scorePlay } from '../../core/hand.ts'
import type { Strings } from '../../themes/types.ts'

type Line = [label: string, value: string]
export interface Receipt {
  title: string
  isGood: boolean
  /** 피해를 이루는 조각 */
  lines: Line[]
  total: { label: string; damage: number } | null
  note: string | null
}
type ResultOf<Kind extends RoundResult['kind']> = Extract<RoundResult, { kind: Kind }>

/** 결과의 종류마다 맡은 함수로 넘긴다 */
export function makeReceipt(battle: Battle, text: Strings): Receipt {
  const result = battle.result!
  switch (result.kind) {
    case 'tie':
      return makeEmptyReceipt(text.round.tie, text)
    case 'bothFold':
      return makeEmptyReceipt(text.round.bothFolded, text)
    case 'caught':
      return makeCaughtReceipt(battle, result, text)
    case 'fold':
      return makeFoldReceipt(battle, result, text)
    case 'showdown':
      return makeShowdownReceipt(battle, result, text)
  }
}

/** 아무도 다치지 않은 라운드 */
const makeEmptyReceipt = (title: string, text: Strings): Receipt => ({
  title,
  isGood: false,
  lines: [],
  total: null,
  note: text.round.noDamage,
})

/** 숨긴 카드를 들킨 라운드 */
function makeCaughtReceipt(battle: Battle, result: ResultOf<'caught'>, text: Strings): Receipt {
  const { round, meet, opponents } = text
  return {
    title: round.caught,
    isGood: false,
    lines: [
      [round.caughtBase, `${CONFIG.caught.damage}`],
      [round.foeHeat, `+${battle.heat.ai}`],
    ],
    total: { label: round.youTake, damage: result.damage },
    note: result.survived ? makeSurvivedNote(text) : meet.quote(opponents[battle.opponent].caught),
  }
}

/** 한쪽이 물러난 라운드 */
function makeFoldReceipt(battle: Battle, result: ResultOf<'fold'>, text: Strings): Receipt {
  const { round, skills } = text
  const isMine = result.loser === 'player'
  const hasBonus = !isMine && battle.skills.includes('foldBonus')
  const bonus = hasBonus ? CONFIG.autoSkills.foldBonus.amount : 0
  const base = CONFIG.retreat.base[battle.street]!
  // 투지 몫은 실제로 준 피해에서 거꾸로 구한다. 예전 규칙으로 저장한 결과도 합계와 맞는다.
  const heatDamage = result.damage - base - bonus

  const lines: Line[] = [
    [round.foldBase, `${base}`],
    [isMine ? round.foeHeatFold : round.myHeatFold, `+${heatDamage}`],
  ]
  if (bonus) lines.push([skills.foldBonus.name, `+${bonus}`])
  return {
    title: isMine ? round.youFolded : round.foeFolded,
    isGood: !isMine,
    lines,
    total: { label: isMine ? round.youTake : round.foeTakes, damage: result.damage },
    note: result.survived ? makeSurvivedNote(text) : makeDefeatNote(battle, text),
  }
}

/** 패를 공개해 승부가 난 라운드 */
function makeShowdownReceipt(battle: Battle, result: ResultOf<'showdown'>, text: Strings): Receipt {
  const { round } = text
  const hasWon = result.winner === 'player'
  const handName = text.hands[getScoreCategory(scorePlay(battle.hands[result.winner], battle.board))]
  const makeNote = () => {
    if (result.survived) return makeSurvivedNote(text)
    return makeDefeatNote(battle, text) ?? makeSuitNote(result.suit, hasWon, round)
  }
  return {
    title: hasWon ? round.wonWith(handName) : round.lostTo(handName),
    isGood: hasWon,
    lines: listShowdownLines(result, text),
    total: { label: hasWon ? round.foeTakes : round.youTake, damage: result.damage },
    note: makeNote(),
  }
}

/** 승부가 난 피해의 조각. 문양과 자동 스킬은 있을 때만 적는다 */
function listShowdownLines({ winner, parts }: ResultOf<'showdown'>, { round, suits, skills }: Strings): Line[] {
  const hasWon = winner === 'player'
  const lines: Line[] = [
    [round.power, `${parts.power}`],
    [hasWon ? round.myHeat : round.foeHeat, `+${parts.winnerHeat}`],
    [hasWon ? round.foeHeatLost : round.myHeatLost, `+${parts.loserHeat}`],
  ]
  if (parts.suitDamage) lines.push([round.suitPower(suits.damage.name), `+${parts.suitDamage}`])
  if (parts.extra) lines.push([skills.extraDamage.name, `+${parts.extra}`])
  if (parts.blocked) lines.push([skills.reduceDamage.name, `-${parts.blocked}`])
  return lines
}

/** 쓰러질 피해를 버텼다는 말 */
const makeSurvivedNote = (text: Strings) =>
  text.round.survived(text.skills.surviveOnce.name, CONFIG.autoSkills.surviveOnce.amount)

/** 상대가 쓰러지면 마지막 말을 남긴다. 다음 라운드가 없으니 문양 효과 대신 보여 준다. */
const makeDefeatNote = (battle: Battle, text: Strings) =>
  battle.hp.ai === 0 ? text.meet.quote(text.opponents[battle.opponent].defeat) : null

/** 문양의 효과를 알리는 말. 피해 문양은 계산 줄에 나오므로 뺀다 */
function makeSuitNote(suit: Suit | null, hasWon: boolean, round: Strings['round']): string | null {
  if (!suit || suit === 'damage') return null
  const { playerEnergy, aiStartHeat, heal } = CONFIG.suitEffect
  const amounts = { resource: hasWon ? playerEnergy : aiStartHeat, heal, disrupt: 0 }
  const notes = hasWon ? round.suitForYou : round.suitForFoe
  return notes[suit](amounts[suit])
}
