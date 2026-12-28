/** 전투 한 판의 규칙. 상태를 받아 새 상태를 돌려주며, 받은 것은 바꾸지 않는다. */
import { decide, type Action, type AiView, type Memory } from './ai.ts'
import { ACE, DECK, getDeckWithout, isSameCard, shuffleFront, SUITS, type Card, type Rank, type Suit } from './cards.ts'
import {
  CONFIG,
  isActive,
  LAST_STREET,
  getLevel,
  PERSONALITIES,
  STREETS,
  type ActiveSkillId,
  type OpponentId,
  type Personality,
  type SkillId,
} from './config.ts'
import { scorePlay, getScorePower } from './hand.ts'
import { makeRng } from './rng.ts'
import {
  computeCaughtDamage,
  makeDamageParts,
  computeFoldDamage,
  findMatchedSuit,
  sumDamage,
  type DamageParts,
} from './rules.ts'

export type Side = 'player' | 'ai'
/** 맞은편 */
export const getOtherSide = (side: Side): Side => (side === 'player' ? 'ai' : 'player')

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
  /** 다섯 장 모두. 공개된 것은 getRevealedBoard로 본다. */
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

/** 첫 라운드의 카드까지 나눈 전투를 만든다 */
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

/** 끝난 라운드에서 공개된 것을 기억에 더한다 */
function rememberRound(battle: Battle): Memory {
  const { memory, result, heat } = battle
  if (!result) return memory
  const hasPlayerFolded = result.kind === 'bothFold' || (result.kind === 'fold' && result.loser === 'player')
  const isAiHurt =
    (result.kind === 'showdown' && result.winner === 'player') || (result.kind === 'fold' && result.loser === 'ai')
  return {
    lostLast: isAiHurt,
    foeLastHeat: heat.player,
    foeFolds: memory.foeFolds + (hasPlayerFolded ? 1 : 0),
    rounds: memory.rounds + 1,
    ...(battle.first ? { habit: rememberHabit(battle, result) } : {}),
  }
}

/** 플레이어가 자리마다 투지를 얼마나 태우는지. 모두 화면에 공개된 것이다. */
function rememberHabit(battle: Battle, result: RoundResult) {
  const { first, heat, memory } = battle
  const seat = first === 'player' ? 'lead' : 'follow'
  const hasFinished = result.kind === 'showdown' || result.kind === 'tie'
  const hasActed = hasFinished || (first === 'player' && result.kind === 'fold' && result.loser === 'ai')
  const old = memory.habit ?? { lead: { choices: 0, heat: 0 }, follow: { choices: 0, heat: 0 } }
  const burned = heat.player - getLeadHeat(first, 'player')
  return {
    ...old,
    [seat]: {
      choices: old[seat].choices + countFreeChoices(battle, 'player', hasActed),
      heat: old[seat].heat + burned,
    },
  }
}

/** 라운드마다 두 손과 가운데 카드로 나눠 주는 장수 */
const HAND_SIZE = 2
const DEALT_CARDS = HAND_SIZE * 2 + 5

/** 새 라운드를 시작한다. 쓰지 않은 카드도 버리고 새로 받게 해 좋은 카드를 아껴 두지 못하게 한다. */
function dealRound(battle: Battle, who?: Personality): Battle {
  const rng = makeRng(battle.rng)
  const hidden = battle.skills.includes('addCard') ? DECK[rng.nextInt(DECK.length)]! : null
  const deck = getDeckWithout(hidden ? [hidden] : [])
  shuffleFront(deck, DEALT_CARDS, rng)
  const moodSeed = rng.nextSeed()
  const aiSeed = rng.nextSeed()

  const dealt: Battle = {
    ...battle,
    ...startRound(battle),
    hands: { player: deck.slice(0, HAND_SIZE), ai: deck.slice(HAND_SIZE, HAND_SIZE * 2) },
    board: deck.slice(HAND_SIZE * 2, DEALT_CARDS),
    hidden,
    moodSeed,
    aiSeed,
    rng: rng.state,
  }
  return openStreet(dealt, who)
}

/** 카드 말고 라운드마다 새로 정하는 것 */
function startRound(battle: Battle) {
  const first = battle.first && battle.round > 0 ? getOtherSide(battle.first) : battle.first
  const energyGain = CONFIG.energy.perRound + (first === 'player' ? CONFIG.lead.energy : 0)
  return {
    ...(first ? { first, opened: null } : {}),
    round: battle.round + 1,
    street: 0,
    usedSkill: null,
    energy: Math.min(CONFIG.energy.max, battle.energy + energyGain),
    heat: { player: getLeadHeat(first, 'player'), ai: battle.next.aiHeat + getLeadHeat(first, 'ai') },
    held: battle.next.held,
    next: { held: null, aiHeat: 0 },
    lastActions: null,
    result: null,
    memory: rememberRound(battle),
  }
}

/** 선공이 라운드를 시작할 때 이미 쌓여 있는 투지 */
const getLeadHeat = (first: Side | undefined, side: Side) => (first === side ? CONFIG.lead.heat : 0)

/** 갓 시작한 전투를 선후공으로 바꾼다. 선공은 라운드마다 번갈아 맡는다. */
export const takeTurns = (battle: Battle, first: Side, who?: Personality): Battle =>
  dealRound({ ...battle, first, round: 0, energy: battle.energy - CONFIG.energy.perRound }, who)

/** 지금까지 공개된 가운데 카드 */
export const getRevealedBoard = (battle: Battle) => battle.board.slice(0, STREETS[battle.street])
/** 스킬로 이번 라운드에 본 상대 카드 */
export const getSeenCards = (battle: Battle) => (battle.usedSkill === 'peekCard' ? battle.hands.ai.slice(0, 1) : [])
/** 누군가 쓰러져 전투가 끝났는지 */
export const isBattleOver = (battle: Battle) => battle.result !== null && (battle.hp.player === 0 || battle.hp.ai === 0)
/** 방해받아 이번 선택에서 참기만 할 수 있는지 */
export const isHeld = (battle: Battle, side: Side) => battle.held === side && battle.street === 0
/** 물러날 수 있는지 */
export const canFold = (battle: Battle, side: Side) => battle.result === null && !isHeld(battle, side)
/** 이번에 불태울 수 있는 가장 큰 투지. 가득 차면 더 태울 수 없다. */
export const getMaxBurn = (battle: Battle, side: Side) =>
  isHeld(battle, side) ? 0 : Math.min(CONFIG.heat.maxBurn, CONFIG.heat.max - battle.heat[side])

/** 지금 패를 공개해서 이기면 줄 피해 */
export function computeDamageIfWin(battle: Battle, side: Side): number {
  const hand = battle.hands[side]
  const power = getScorePower(scorePlay(hand, getRevealedBoard(battle)))
  return sumDamage(
    makeDamageParts(power, hand, battle.heat[side], battle.heat[getOtherSide(side)], getExtraDamage(battle, side)),
  )
}

/** 이긴 쪽의 자동 스킬이 더하는 양. 자동 스킬은 플레이어에게만 있다. */
const getBonus = (battle: Battle, winner: Side, skill: 'extraDamage' | 'foldBonus') =>
  winner === 'player' && battle.skills.includes(skill) ? CONFIG.autoSkills[skill].amount : 0
/** 패를 공개해 이겼을 때 자동 스킬이 더하는 피해 */
const getExtraDamage = (battle: Battle, winner: Side) => getBonus(battle, winner, 'extraDamage')

/** 카드를 더할 때 들킬 확률. 쓸 때마다 커진다 */
export function getCatchPercent(battle: Pick<Battle, 'addCardUses' | 'firstAddSafe'>): number {
  if (battle.firstAddSafe && battle.addCardUses === 0) return 0
  return Math.min(100, CONFIG.caught.basePercent + CONFIG.caught.stepPercent * battle.addCardUses)
}

// --- 스킬 ---

/** 카드를 고르기 전에 판단할 수 있는 조건: 보유, 마나, 시점, 라운드당 1번 */
export function isSkillReady(battle: Battle, skill: SkillId): boolean {
  if (!isActive(skill)) return false
  const rule = CONFIG.skills[skill]
  return (
    battle.result === null &&
    battle.skills.includes(skill) &&
    battle.usedSkill === null &&
    battle.energy >= rule.cost &&
    battle.street <= rule.lastStreet &&
    (skill !== 'addCard' || battle.hidden !== null)
  )
}

/** 바뀐 뒤의 카드. 바꿀 수 없으면 null. */
export function makeChangedCard(
  battle: Battle,
  use: Extract<SkillUse, { skill: 'raiseRank' | 'changeSuit' }>,
): Card | null {
  const card = battle.hands.player[use.index]
  if (!card) return null
  if (use.skill === 'raiseRank') {
    return card.rank === ACE ? null : { rank: (card.rank + 1) as Rank, suit: card.suit }
  }
  return card.suit === use.suit ? null : { rank: card.rank, suit: use.suit }
}

/** 플레이어가 볼 수 있는 카드와 겹치는지만 본다. 상대 패나 덱과 겹치는 것은 허용한다. */
export function canUseSkill(battle: Battle, use: SkillUse): boolean {
  if (!isSkillReady(battle, use.skill)) return false
  if (use.skill === 'addCard' || use.skill === 'peekCard') return true
  if (use.skill === 'swapCard') return battle.hands.player[use.index] !== undefined
  const card = makeChangedCard(battle, use)
  if (!card) return false
  const visible = [...battle.hands.player, ...getRevealedBoard(battle), ...(battle.hidden ? [battle.hidden] : [])]
  return !visible.some((held) => isSameCard(held, card))
}

/** 카드와 문양을 고르는 모든 경우. 쓸 수 있는지는 따지지 않는다 */
function listAllUses(skill: ActiveSkillId, handSize: number): SkillUse[] {
  const indexes = Array.from({ length: handSize }, (_, index) => index)
  switch (skill) {
    case 'addCard':
    case 'peekCard':
      return [{ skill }]
    case 'raiseRank':
    case 'swapCard':
      return indexes.map((index) => ({ skill, index }))
    case 'changeSuit':
      return indexes.flatMap((index) => SUITS.map((suit) => ({ skill, index, suit })))
  }
}

/** 지금 쓸 수 있는 모든 스킬 사용 */
export function listSkillOptions(battle: Battle, skill: SkillId): SkillUse[] {
  if (!isActive(skill)) return []
  return listAllUses(skill, battle.hands.player.length).filter((use) => canUseSkill(battle, use))
}

/** 마나를 내고 스킬을 쓴다. 쓸 수 없으면 받은 상태를 그대로 돌려준다 */
export function useSkill(battle: Battle, use: SkillUse): Battle {
  if (!canUseSkill(battle, use)) return battle
  const spent: Battle = { ...battle, usedSkill: use.skill, energy: battle.energy - CONFIG.skills[use.skill].cost }
  switch (use.skill) {
    case 'peekCard':
      return spent
    case 'raiseRank':
    case 'changeSuit':
      return replaceCard(spent, use.index, makeChangedCard(battle, use)!)
    case 'swapCard':
      return drawNewCard(spent, use.index)
    case 'addCard':
      return addHiddenCard(spent)
  }
}

/** 내 손의 카드 한 장을 바꾼다 */
function replaceCard(battle: Battle, index: number, card: Card): Battle {
  const player = battle.hands.player.map((held, position) => (position === index ? card : held))
  return { ...battle, hands: { ...battle.hands, player } }
}

/** 카드 한 장을 버리고 이번 라운드에 나오지 않은 카드에서 새로 뽑는다 */
function drawNewCard(battle: Battle, index: number): Battle {
  const { hands, board, hidden } = battle
  const deck = getDeckWithout([...hands.player, ...hands.ai, ...board, ...(hidden ? [hidden] : [])])
  const rng = makeRng(battle.rng)
  const card = deck[rng.nextInt(deck.length)]!
  return { ...replaceCard(battle, index, card), rng: rng.state }
}

/** 숨긴 카드를 손에 더한다. 들키면 피해를 받고 라운드가 끝난다 */
function addHiddenCard(battle: Battle): Battle {
  const rng = makeRng(battle.rng)
  const isCaught = rng.rollPercent(getCatchPercent(battle))
  const added: Battle = {
    ...battle,
    addCardUses: battle.addCardUses + 1,
    hands: { ...battle.hands, player: [...battle.hands.player, battle.hidden!] },
    hidden: null,
    rng: rng.state,
  }
  if (!isCaught) return added
  const damage = computeCaughtDamage(battle.heat.ai)
  return hurt(added, 'player', { kind: 'caught', damage, survived: false })
}

// --- 행동 ---

/** 이번 라운드에 스스로 고른 횟수. 방해받아 참을 수밖에 없던 선택은 약하다는 낌새가 아니므로 세지 않는다. */
export const countFreeChoices = (battle: Battle, side: Side, hasActed: boolean) =>
  Math.max(0, battle.street + (hasActed ? 1 : 0) - (battle.held === side ? 1 : 0))

/** AI에게 넘길 정보만 골라 담는다. */
export function makeAiView(battle: Battle): AiView {
  return {
    hand: battle.hands.ai,
    board: getRevealedBoard(battle),
    canFold: canFold(battle, 'ai'),
    isHeld: isHeld(battle, 'ai'),
    myHeat: battle.heat.ai,
    foeHeat: battle.heat.player,
    foeChoices: battle.first ? countFreeChoices(battle, 'player', battle.first === 'player') : null,
    isFoeLeading: battle.first === 'player',
    myHp: battle.hp.ai,
    foeHp: battle.hp.player,
    memory: battle.memory,
  }
}

/** 지금 할 수 있는 행동인지 */
export function isLegal(battle: Battle, side: Side, action: Action): boolean {
  if (battle.result) return false
  if (action.type === 'fold') return canFold(battle, side)
  return Number.isInteger(action.amount) && action.amount >= 0 && action.amount <= getMaxBurn(battle, side)
}

/** 플레이어의 선택을 받아 AI의 선택과 함께 공개한다. */
export function act(battle: Battle, action: Action, personality: Personality = PERSONALITIES[battle.opponent]): Battle {
  if (!isLegal(battle, 'player', action)) return battle
  if (battle.first === 'ai') {
    const answered = takeTurn(battle, 'player', action)
    return closeStreet(answered, { player: action, ai: battle.opened! }, personality)
  }
  if (battle.first === 'player') return leadStreet(battle, action, personality)
  return resolve(battle, { player: action, ai: chooseAiAction(battle, personality) })
}

/** 내가 먼저 행동하고 상대가 그것을 보고 답한다 */
function leadStreet(battle: Battle, action: Action, personality: Personality): Battle {
  const led = takeTurn(battle, 'player', action)
  // 내가 선공으로 물러나면 상대는 행동하지 않으므로 직전 선택의 행동을 남기지 않는다.
  if (led.result) return { ...led, lastActions: null }
  const answer = chooseAiAction(led, personality)
  return closeStreet(takeTurn(led, 'ai', answer), { player: action, ai: answer }, personality)
}

/** 상대 AI가 공개된 것만 보고 고른 행동 */
const chooseAiAction = (battle: Battle, who: Personality) =>
  decide(makeAiView(battle), who, battle.aiSeed, battle.moodSeed, getLevel(battle.level).sense)

// --- 선후공 ---

/** 상대가 선공이면 플레이어가 고르기 전에 먼저 행동한다. 그래서 플레이어의 스킬과 행동을 알 수 없다. */
function openStreet(battle: Battle, who: Personality = PERSONALITIES[battle.opponent]): Battle {
  if (battle.first !== 'ai') return battle
  const opened = chooseAiAction(battle, who)
  // lastActions에는 방금 끝난 선택의 행동이 남아 있어야 한다. 상대가 바로 물러나도 화면이 내 불꽃을 이 값으로 그린다.
  return { ...takeTurn(battle, 'ai', opened), opened }
}

/** 한쪽이 태우거나 물러난다. 후퇴 피해에는 상대가 이번에 이미 공개한 투지까지 들어간다. */
function takeTurn(battle: Battle, side: Side, action: Action): Battle {
  if (action.type === 'fold') return foldRound(battle, side)
  return { ...battle, heat: { ...battle.heat, [side]: battle.heat[side] + action.amount } }
}

/** 물러난 쪽이 피해를 받고 라운드가 끝난다 */
function foldRound(battle: Battle, loser: Side): Battle {
  const winner = getOtherSide(loser)
  const damage = computeFoldDamage(battle.heat[winner], battle.street) + getBonus(battle, winner, 'foldBonus')
  return hurt(battle, loser, { kind: 'fold', loser, damage, survived: false })
}

/** 두 쪽이 모두 행동했다. 마지막 차례였으면 패를 공개한다 */
function closeStreet(battle: Battle, lastActions: Record<Side, Action>, who: Personality): Battle {
  const done: Battle = { ...battle, lastActions, opened: null }
  if (done.result) return done
  return battle.street === LAST_STREET ? resolveShowdown(done) : openStreet(advanceStreet(done), who)
}

/** 가운데 카드를 더 공개하고 다음 선택으로 넘어간다 */
function advanceStreet(battle: Battle): Battle {
  const rng = makeRng(battle.rng)
  const aiSeed = rng.nextSeed()
  return { ...battle, street: battle.street + 1, aiSeed, rng: rng.state }
}

/** 두 행동을 동시에 적용한다. */
export function resolve(battle: Battle, actions: Record<Side, Action>): Battle {
  if (!isLegal(battle, 'player', actions.player) || !isLegal(battle, 'ai', actions.ai)) return battle
  const acted: Battle = { ...battle, lastActions: actions }
  const hasPlayerFolded = actions.player.type === 'fold'
  const hasAiFolded = actions.ai.type === 'fold'
  if (hasPlayerFolded && hasAiFolded) return { ...acted, result: { kind: 'bothFold' } }
  // 동시에 고른 투지는 후퇴 피해에 들어가지 않으므로 태우기 전에 먼저 끝낸다.
  if (hasPlayerFolded) return foldRound(acted, 'player')
  if (hasAiFolded) return foldRound(acted, 'ai')

  const burned = takeTurn(takeTurn(acted, 'player', actions.player), 'ai', actions.ai)
  return battle.street === LAST_STREET ? resolveShowdown(burned) : advanceStreet(burned)
}

/** 피해를 주고 라운드를 끝낸다. 쓰러질 피해면 버티는 스킬이 먼저 발동한다. */
function hurt(battle: Battle, side: Side, result: Exclude<RoundResult, { kind: 'tie' | 'bothFold' }>): Battle {
  const left = Math.max(0, battle.hp[side] - result.damage)
  if (left === 0 && side === 'player' && battle.canSurvive) {
    const { amount } = CONFIG.autoSkills.surviveOnce
    return { ...battle, canSurvive: false, hp: { ...battle.hp, player: amount }, result: { ...result, survived: true } }
  }
  return { ...battle, hp: { ...battle.hp, [side]: left }, result }
}

/** 패를 공개해 이긴 쪽이 피해를 주고, 자동 스킬과 문양 효과를 적용한다 */
function resolveShowdown(battle: Battle): Battle {
  const scores = {
    player: scorePlay(battle.hands.player, battle.board),
    ai: scorePlay(battle.hands.ai, battle.board),
  }
  if (scores.player === scores.ai) return { ...battle, result: { kind: 'tie' } }

  const winner: Side = scores.player > scores.ai ? 'player' : 'ai'
  const loser = getOtherSide(winner)
  const suit = findMatchedSuit(battle.hands[winner])
  const full = makeDamageParts(
    getScorePower(scores[winner]),
    battle.hands[winner],
    battle.heat[winner],
    battle.heat[loser],
    getExtraDamage(battle, winner),
  )
  const parts = { ...full, blocked: getBlockedDamage(battle, loser, sumDamage(full)) }
  const damage = sumDamage(parts)
  const after = hurt(battle, loser, { kind: 'showdown', winner, parts, damage, suit, survived: false })
  return heal(applySuit(after, winner, suit), winner, healOnWin(battle, winner, damage))
}

/** 진 쪽의 자동 스킬이 막는 피해 */
const getBlockedDamage = (battle: Battle, loser: Side, damage: number) =>
  loser === 'player' && battle.skills.includes('reduceDamage')
    ? Math.floor(damage / CONFIG.autoSkills.reduceDamage.amount)
    : 0

/** 이긴 쪽이 자동 스킬로 회복하는 체력 */
export const healOnWin = (battle: Battle, winner: Side, damage: number) =>
  winner === 'player' && battle.skills.includes('healOnWin')
    ? Math.ceil(damage / CONFIG.autoSkills.healOnWin.amount)
    : 0

/** 최대 체력까지만 회복한다 */
const heal = (battle: Battle, side: Side, amount: number): Battle =>
  amount ? { ...battle, hp: { ...battle.hp, [side]: Math.min(battle.maxHp[side], battle.hp[side] + amount) } } : battle

/** 이긴 쪽 손에 모인 문양의 효과 */
function applySuit(battle: Battle, winner: Side, suit: Suit | null): Battle {
  const effect = CONFIG.suitEffect
  switch (suit) {
    case 'heal':
      return heal(battle, winner, effect.heal)
    case 'resource':
      return winner === 'player'
        ? { ...battle, energy: Math.min(CONFIG.energy.max, battle.energy + effect.playerEnergy) }
        : { ...battle, next: { ...battle.next, aiHeat: effect.aiStartHeat } }
    case 'disrupt':
      return { ...battle, next: { ...battle.next, held: getOtherSide(winner) } }
    default:
      return battle // 피해 문양은 피해 계산에 이미 들어 있다.
  }
}

/** 결과를 닫고 다음 라운드로 넘어간다 */
export function startNextRound(battle: Battle, who?: Personality): Battle {
  return battle.result && !isBattleOver(battle) ? dealRound(battle, who) : battle
}
