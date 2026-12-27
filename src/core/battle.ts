import { decide, type Action, type AiView, type Memory } from './ai.ts'
import { ACE, DECK, deckWithout, sameCard, shuffleFront, SUITS, type Card, type Rank, type Suit } from './cards.ts'
import {
  CONFIG, isActive, LAST_STREET, levelOf, PERSONALITIES, STREETS, type ActiveSkillId, type OpponentId, type Personality, type SkillId,
} from './config.ts'
import { playScore, scorePower } from './hand.ts'
import { makeRng } from './rng.ts'
import { caughtDamage, damageParts, foldDamage, matchedSuit, totalDamage, type DamageParts } from './rules.ts'

export type Side = 'player' | 'ai'
export const otherSide = (side: Side): Side => (side === 'player' ? 'ai' : 'player')

export type SkillUse =
  | { skill: 'addCard' }
  | { skill: 'raiseRank'; index: number }
  | { skill: 'changeSuit'; index: number; suit: Suit }
  | { skill: 'swapCard'; index: number }
  | { skill: 'peekCard' }

/** survived: 쓰러질 피해를 자동 스킬로 버텼다 */
export type RoundResult =
  | { kind: 'showdown'; winner: Side; parts: DamageParts; damage: number; suit: Suit | null; survived: boolean }
  | { kind: 'tie' }
  | { kind: 'fold'; loser: Side; damage: number; survived: boolean }
  | { kind: 'bothFold' }
  | { kind: 'caught'; damage: number; survived: boolean }

export interface Battle {
  opponent: OpponentId
  /** 난이도 1~5. 상대의 판단력을 정한다 */
  level: number
  round: number
  /** 이번 라운드의 몇 번째 선택인지. 0부터. 공개된 카드 수는 STREETS에 있다 */
  street: number
  /** 다섯 장 모두. 공개된 것은 revealedBoard로 본다. */
  board: Card[]
  hands: Record<Side, Card[]>
  hidden: Card | null
  skills: SkillId[]
  /** 이번 라운드에 쓴 스킬 */
  usedSkill: ActiveSkillId | null
  addCardUses: number
  firstAddSafe: boolean
  /** 쓰러질 때 버티는 스킬을 아직 쓰지 않았는가 */
  canSurvive: boolean
  hp: Record<Side, number>
  maxHp: Record<Side, number>
  energy: number
  heat: Record<Side, number>
  /** 이번 라운드 첫 선택에서 참기만 할 수 있는 쪽 */
  held: Side | null
  /** 이번 라운드에 먼저 행동하는 쪽. 라운드마다 바뀐다. 없으면 동시에 고르며, 규칙을 비교하는 테스트에서만 쓴다 */
  first?: Side
  /** 상대가 선공일 때 이번 선택에서 먼저 공개한 행동 */
  opened?: Action | null
  /** 다음 라운드로 넘어가는 효과 */
  next: { held: Side | null; aiHeat: number }
  /** 직전에 함께 공개한 행동 */
  lastActions: Record<Side, Action> | null
  result: RoundResult | null
  /** 지난 라운드들에서 공개된 것. AI가 참고한다 */
  memory: Memory
  aiSeed: number
  moodSeed: number
  rng: number
}

export interface BattleSetup {
  opponent: OpponentId
  level: number
  skills: readonly SkillId[]
  hp: Record<Side, number>
  maxHp: Record<Side, number>
  energy: number
  firstAddSafe: boolean
  canSurvive: boolean
  /** 첫 라운드의 선공 */
  first?: Side
  seed: number
}

export function startBattle(setup: BattleSetup): Battle {
  return dealRound({
    ...setup,
    skills: [...setup.skills],
    round: 0,
    street: 0,
    board: [],
    hands: { player: [], ai: [] },
    hidden: null,
    usedSkill: null,
    addCardUses: 0,
    heat: { player: 0, ai: 0 },
    held: null,
    next: { held: null, aiHeat: 0 },
    lastActions: null,
    result: null,
    memory: { lostLast: false, foeLastHeat: null, foeFolds: 0, rounds: 0 },
    aiSeed: 0,
    moodSeed: 0,
    rng: setup.seed,
  })
}

function remember(b: Battle): Memory {
  const { memory, result, heat } = b
  if (!result) return memory
  const playerFolded = result.kind === 'bothFold' || (result.kind === 'fold' && result.loser === 'player')
  const aiHurt =
    (result.kind === 'showdown' && result.winner === 'player') || (result.kind === 'fold' && result.loser === 'ai')
  return {
    lostLast: aiHurt,
    foeLastHeat: heat.player,
    foeFolds: memory.foeFolds + (playerFolded ? 1 : 0),
    rounds: memory.rounds + 1,
    ...(b.first ? { habit: rememberHabit(b, result) } : {}),
  }
}

/** 플레이어가 자리마다 투지를 얼마나 태우는지. 모두 화면에 공개된 것이다. */
function rememberHabit(b: Battle, result: RoundResult) {
  const { first, heat, memory } = b
  const seat = first === 'player' ? 'lead' : 'follow'
  const finished = result.kind === 'showdown' || result.kind === 'tie'
  const acted = finished || (first === 'player' && result.kind === 'fold' && result.loser === 'ai')
  const old = memory.habit ?? { lead: { choices: 0, heat: 0 }, follow: { choices: 0, heat: 0 } }
  const burned = heat.player - leadHeat(first, 'player')
  return { ...old, [seat]: { choices: old[seat].choices + freeChoices(b, 'player', acted), heat: old[seat].heat + burned } }
}

function dealRound(b: Battle, who?: Personality): Battle {
  const rng = makeRng(b.rng)
  // 쓰지 않은 카드도 버리고 새로 받는다. 좋은 카드를 아껴 두지 못하게 한다.
  const hidden = b.skills.includes('addCard') ? DECK[rng.int(DECK.length)]! : null
  const deck = deckWithout(hidden ? [hidden] : [])
  shuffleFront(deck, 9, rng)
  const moodSeed = rng.seed()
  const aiSeed = rng.seed()
  const first = b.first && b.round > 0 ? otherSide(b.first) : b.first
  return openStreet({
    ...b,
    ...(first ? { first, opened: null } : {}),
    round: b.round + 1,
    street: 0,
    hands: { player: deck.slice(0, 2), ai: deck.slice(2, 4) },
    board: deck.slice(4, 9),
    hidden,
    usedSkill: null,
    energy: Math.min(CONFIG.energy.max, b.energy + CONFIG.energy.perRound + (first === 'player' ? CONFIG.lead.energy : 0)),
    heat: { player: leadHeat(first, 'player'), ai: b.next.aiHeat + leadHeat(first, 'ai') },
    held: b.next.held,
    next: { held: null, aiHeat: 0 },
    lastActions: null,
    result: null,
    memory: remember(b),
    moodSeed,
    aiSeed,
    rng: rng.state,
  }, who)
}

const leadHeat = (first: Side | undefined, side: Side) => (first === side ? CONFIG.lead.heat : 0)

/** 갓 시작한 전투를 선후공으로 바꾼다. 선공은 라운드마다 번갈아 맡는다. */
export const takeTurns = (b: Battle, first: Side, who?: Personality): Battle =>
  dealRound({ ...b, first, round: 0, energy: b.energy - CONFIG.energy.perRound }, who)

export const revealedBoard = (b: Battle) => b.board.slice(0, STREETS[b.street])
/** 스킬로 이번 라운드에 본 상대 카드 */
export const seenCards = (b: Battle) => (b.usedSkill === 'peekCard' ? b.hands.ai.slice(0, 1) : [])
export const isBattleOver = (b: Battle) => b.result !== null && (b.hp.player === 0 || b.hp.ai === 0)
export const isHeld = (b: Battle, side: Side) => b.held === side && b.street === 0
export const canFold = (b: Battle, side: Side) => b.result === null && !isHeld(b, side)
/** 이번에 불태울 수 있는 가장 큰 투지. 가득 차면 더 태울 수 없다. */
export const maxBurn = (b: Battle, side: Side) =>
  isHeld(b, side) ? 0 : Math.min(CONFIG.heat.maxBurn, CONFIG.heat.max - b.heat[side])

/** 지금 패를 공개해서 이기면 줄 피해 */
export function damageIfWin(b: Battle, side: Side): number {
  const hand = b.hands[side]
  const power = scorePower(playScore(hand, revealedBoard(b)))
  return totalDamage(damageParts(power, hand, b.heat[side], b.heat[otherSide(side)], extraDamage(b, side)))
}

/** 이긴 쪽의 자동 스킬이 더하는 양. 자동 스킬은 플레이어에게만 있다. */
const bonus = (b: Battle, winner: Side, skill: 'extraDamage' | 'foldBonus') =>
  winner === 'player' && b.skills.includes(skill) ? CONFIG.autoSkills[skill].amount : 0
const extraDamage = (b: Battle, winner: Side) => bonus(b, winner, 'extraDamage')

export function catchPercent(b: Pick<Battle, 'addCardUses' | 'firstAddSafe'>): number {
  if (b.firstAddSafe && b.addCardUses === 0) return 0
  return Math.min(100, CONFIG.caught.basePercent + CONFIG.caught.stepPercent * b.addCardUses)
}

// --- 스킬 ---

/** 카드를 고르기 전에 판단할 수 있는 조건: 보유, 마나, 시점, 라운드당 1번 */
export function isSkillReady(b: Battle, skill: SkillId): boolean {
  if (!isActive(skill)) return false
  const rule = CONFIG.skills[skill]
  return (
    b.result === null &&
    b.skills.includes(skill) &&
    b.usedSkill === null &&
    b.energy >= rule.cost &&
    b.street <= rule.lastStreet &&
    (skill !== 'addCard' || b.hidden !== null)
  )
}

/** 바뀐 뒤의 카드. 바꿀 수 없으면 null. */
export function changedCard(b: Battle, use: Extract<SkillUse, { skill: 'raiseRank' | 'changeSuit' }>): Card | null {
  const card = b.hands.player[use.index]
  if (!card) return null
  if (use.skill === 'raiseRank') {
    return card.rank === ACE ? null : { rank: (card.rank + 1) as Rank, suit: card.suit }
  }
  return card.suit === use.suit ? null : { rank: card.rank, suit: use.suit }
}

/** 플레이어가 볼 수 있는 카드와 겹치는지만 본다. 상대 패나 덱과 겹치는 것은 허용한다. */
export function canUseSkill(b: Battle, use: SkillUse): boolean {
  if (!isSkillReady(b, use.skill)) return false
  if (use.skill === 'addCard' || use.skill === 'peekCard') return true
  if (use.skill === 'swapCard') return b.hands.player[use.index] !== undefined
  const card = changedCard(b, use)
  if (!card) return false
  const visible = [...b.hands.player, ...revealedBoard(b), ...(b.hidden ? [b.hidden] : [])]
  return !visible.some((c) => sameCard(c, card))
}

/** 지금 쓸 수 있는 모든 스킬 사용 */
export function skillOptions(b: Battle, skill: SkillId): SkillUse[] {
  if (!isActive(skill)) return []
  const indexes = b.hands.player.map((_, index) => index)
  const all: SkillUse[] =
    skill === 'addCard' || skill === 'peekCard'
      ? [{ skill }]
      : skill === 'raiseRank' || skill === 'swapCard'
        ? indexes.map((index) => ({ skill, index }))
        : indexes.flatMap((index) => SUITS.map((suit) => ({ skill, index, suit })))
  return all.filter((use) => canUseSkill(b, use))
}

export function useSkill(b: Battle, use: SkillUse): Battle {
  if (!canUseSkill(b, use)) return b
  const spent: Battle = { ...b, usedSkill: use.skill, energy: b.energy - CONFIG.skills[use.skill].cost }
  const withCard = (index: number, card: Card) => ({ ...b.hands, player: b.hands.player.map((c, i) => (i === index ? card : c)) })
  if (use.skill === 'peekCard') return spent
  if (use.skill === 'raiseRank' || use.skill === 'changeSuit') return { ...spent, hands: withCard(use.index, changedCard(b, use)!) }

  const rng = makeRng(b.rng)
  if (use.skill === 'swapCard') {
    const deck = deckWithout([...b.hands.player, ...b.hands.ai, ...b.board, ...(b.hidden ? [b.hidden] : [])])
    return { ...spent, hands: withCard(use.index, deck[rng.int(deck.length)]!), rng: rng.state }
  }
  const caught = rng.chance(catchPercent(b))
  const after: Battle = {
    ...spent,
    addCardUses: b.addCardUses + 1,
    hands: { ...b.hands, player: [...b.hands.player, b.hidden!] },
    hidden: null,
    rng: rng.state,
  }
  if (!caught) return after
  const damage = caughtDamage(b.heat.ai)
  return hurt(after, 'player', { kind: 'caught', damage, survived: false })
}

// --- 행동 ---

/** 이번 라운드에 스스로 고른 횟수. 방해받아 참을 수밖에 없던 선택은 약하다는 낌새가 아니므로 세지 않는다. */
export const freeChoices = (b: Battle, side: Side, acted: boolean) =>
  Math.max(0, b.street + (acted ? 1 : 0) - (b.held === side ? 1 : 0))

/** AI에게 넘길 정보만 골라 담는다. */
export function aiView(b: Battle): AiView {
  return {
    hand: b.hands.ai,
    board: revealedBoard(b),
    canFold: canFold(b, 'ai'),
    mustHold: isHeld(b, 'ai'),
    myHeat: b.heat.ai,
    foeHeat: b.heat.player,
    foeChoices: b.first ? freeChoices(b, 'player', b.first === 'player') : null,
    foeLeads: b.first === 'player',
    myHp: b.hp.ai,
    foeHp: b.hp.player,
    memory: b.memory,
  }
}

export function isLegal(b: Battle, side: Side, action: Action): boolean {
  if (b.result) return false
  if (action.type === 'fold') return canFold(b, side)
  return Number.isInteger(action.amount) && action.amount >= 0 && action.amount <= maxBurn(b, side)
}

/** 플레이어의 선택을 받아 AI의 선택과 함께 공개한다. */
export function act(
  b: Battle,
  action: Action,
  personality: Personality = PERSONALITIES[b.opponent],
): Battle {
  if (!isLegal(b, 'player', action)) return b
  if (b.first === 'ai') return closeStreet(takeTurn(b, 'player', action), { player: action, ai: b.opened! }, personality)
  if (b.first === 'player') {
    const led = takeTurn(b, 'player', action)
    // 내가 선공으로 물러나면 상대는 행동하지 않으므로 직전 선택의 행동을 남기지 않는다.
    if (led.result) return { ...led, lastActions: null }
    const ai = choose(led, personality)
    return closeStreet(takeTurn(led, 'ai', ai), { player: action, ai }, personality)
  }
  return resolve(b, { player: action, ai: choose(b, personality) })
}

const choose = (b: Battle, who: Personality) =>
  decide(aiView(b), who, b.aiSeed, b.moodSeed, levelOf(b.level).sense)

// --- 선후공 ---

/** 상대가 선공이면 플레이어가 고르기 전에 먼저 행동한다. 그래서 플레이어의 스킬과 행동을 알 수 없다. */
function openStreet(b: Battle, who: Personality = PERSONALITIES[b.opponent]): Battle {
  if (b.first !== 'ai') return b
  const opened = choose(b, who)
  // lastActions에는 방금 끝난 선택의 행동이 남아 있어야 한다. 상대가 바로 물러나도 화면이 내 불꽃을 이 값으로 그린다.
  return { ...takeTurn(b, 'ai', opened), opened }
}

/** 후퇴 피해에는 상대가 이번에 이미 공개한 투지까지 들어간다. */
function takeTurn(b: Battle, side: Side, action: Action): Battle {
  if (action.type === 'burn') return { ...b, heat: { ...b.heat, [side]: addHeat(b.heat[side], action) } }
  const foe = otherSide(side)
  const damage = foldDamage(b.heat[foe], b.street) + bonus(b, foe, 'foldBonus')
  return hurt(b, side, { kind: 'fold', loser: side, damage, survived: false })
}

function closeStreet(b: Battle, lastActions: Record<Side, Action>, who: Personality): Battle {
  const done: Battle = { ...b, lastActions, opened: null }
  if (done.result) return done
  return b.street === LAST_STREET ? showdown(done) : openStreet(nextStreet(done), who)
}

function nextStreet(b: Battle): Battle {
  const rng = makeRng(b.rng)
  const aiSeed = rng.seed()
  return { ...b, street: b.street + 1, aiSeed, rng: rng.state }
}

/** 두 행동을 동시에 적용한다. */
export function resolve(b: Battle, actions: Record<Side, Action>): Battle {
  if (!isLegal(b, 'player', actions.player) || !isLegal(b, 'ai', actions.ai)) return b
  const acted: Battle = { ...b, lastActions: actions }
  const folded = (['player', 'ai'] as const).filter((side) => actions[side].type === 'fold')
  if (folded.length === 2) return { ...acted, result: { kind: 'bothFold' } }

  const loser = folded[0]
  if (loser) {
    const damage = foldDamage(b.heat[otherSide(loser)], b.street) + bonus(b, otherSide(loser), 'foldBonus')
    return hurt(acted, loser, { kind: 'fold', loser, damage, survived: false })
  }

  const burned: Battle = {
    ...acted,
    heat: { player: addHeat(b.heat.player, actions.player), ai: addHeat(b.heat.ai, actions.ai) },
  }
  if (b.street === LAST_STREET) return showdown(burned)
  return nextStreet(burned)
}

const addHeat = (heat: number, action: Action) => heat + (action.type === 'burn' ? action.amount : 0)

/** 피해를 주고 라운드를 끝낸다. 쓰러질 피해면 버티는 스킬이 먼저 발동한다. */
function hurt(b: Battle, side: Side, result: Exclude<RoundResult, { kind: 'tie' | 'bothFold' }>): Battle {
  const left = Math.max(0, b.hp[side] - result.damage)
  if (left === 0 && side === 'player' && b.canSurvive) {
    const { amount } = CONFIG.autoSkills.surviveOnce
    return { ...b, canSurvive: false, hp: { ...b.hp, player: amount }, result: { ...result, survived: true } }
  }
  return { ...b, hp: { ...b.hp, [side]: left }, result }
}

function showdown(b: Battle): Battle {
  const scores = {
    player: playScore(b.hands.player, b.board),
    ai: playScore(b.hands.ai, b.board),
  }
  if (scores.player === scores.ai) return { ...b, result: { kind: 'tie' } }

  const winner: Side = scores.player > scores.ai ? 'player' : 'ai'
  const loser = otherSide(winner)
  const suit = matchedSuit(b.hands[winner])
  const full = damageParts(
    scorePower(scores[winner]), b.hands[winner], b.heat[winner], b.heat[loser], extraDamage(b, winner),
  )
  const parts = { ...full, blocked: blockedDamage(b, loser, totalDamage(full)) }
  const damage = totalDamage(parts)
  const after = hurt(b, loser, { kind: 'showdown', winner, parts, damage, suit, survived: false })
  return heal(applySuit(after, winner, suit), winner, healOnWin(b, winner, damage))
}

const blockedDamage = (b: Battle, loser: Side, damage: number) =>
  loser === 'player' && b.skills.includes('reduceDamage') ? Math.floor(damage / CONFIG.autoSkills.reduceDamage.amount) : 0

/** 이긴 쪽이 자동 스킬로 회복하는 체력 */
export const healOnWin = (b: Battle, winner: Side, damage: number) =>
  winner === 'player' && b.skills.includes('healOnWin') ? Math.ceil(damage / CONFIG.autoSkills.healOnWin.amount) : 0

const heal = (b: Battle, side: Side, amount: number): Battle =>
  amount ? { ...b, hp: { ...b.hp, [side]: Math.min(b.maxHp[side], b.hp[side] + amount) } } : b

function applySuit(b: Battle, winner: Side, suit: Suit | null): Battle {
  const effect = CONFIG.suitEffect
  switch (suit) {
    case 'heal':
      return heal(b, winner, effect.heal)
    case 'resource':
      return winner === 'player'
        ? { ...b, energy: Math.min(CONFIG.energy.max, b.energy + effect.playerEnergy) }
        : { ...b, next: { ...b.next, aiHeat: effect.aiStartHeat } }
    case 'disrupt':
      return { ...b, next: { ...b.next, held: otherSide(winner) } }
    default:
      return b // 피해 문양은 피해 계산에 이미 들어 있다.
  }
}

export function nextRound(b: Battle, who?: Personality): Battle {
  return b.result && !isBattleOver(b) ? dealRound(b, who) : b
}
