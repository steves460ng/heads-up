/** 런의 진행: 스킬 고르기, 거래소, 전투, 부활, 결과 */
import type { Action } from './ai.ts'
import { act, isBattleOver, startBattle, startNextRound, useSkill, type Battle, type SkillUse } from './battle.ts'
import { shuffleFront } from './cards.ts'
import {
  ACTIVE_SKILLS,
  COMMON_SKILLS,
  CONFIG,
  getFoeHp,
  ITEMS,
  MAX_LEVEL,
  RARE_SKILL,
  STAGES,
  type ActiveSkillId,
  type ItemId,
  type OpponentId,
  type SkillId,
} from './config.ts'
import { makeRecords, recordBattle, recordRound, recordRun, type Records } from './records.ts'
import { makeRng, type Rng } from './rng.ts'

export type Phase = 'pickSkill' | 'exchange' | 'meet' | 'battle' | 'revive' | 'result'

export interface Run {
  phase: Phase
  /** 난이도 1~5 */
  level: number
  /** STAGES에서의 위치 */
  stage: number
  /** 단계마다 만날 상대. 런을 시작할 때 정한다. */
  foes: OpponentId[]
  /** 전투 밖에서의 체력. 전투 중에는 battle.hp를 쓴다. */
  hp: number
  skills: SkillId[]
  /** 이번에 고를 수 있는 스킬 */
  offer: SkillId[]
  /** 이번 거래소에 나온 스킬. 산 뒤에도 '구매함'으로 보여 주려고 남긴다. */
  stock: { skill: SkillId | null; rare: boolean }
  /** 이번 거래소에서 산 것. 다음 상대에게만 쓰인다. */
  bought: ItemId[]
  battle: Battle | null
  revivesUsed: number
  /** 버티는 스킬이 이번 런에 이미 발동했는가 */
  survived: boolean
  won: boolean
  stats: { rounds: number; uses: Record<ActiveSkillId, number>; caught: number }
  rng: number
}

/** 하루 부활 횟수. 런이 끝나도 남는다. */
export interface Daily {
  date: string
  used: number
}

/** 부활을 몇 번까지 쓸 수 있는가. null은 제한 없음 */
export interface ReviveLimits {
  perRun: number | null
  perDay: number | null
}

export interface Game {
  run: Run | null
  daily: Daily
  /** 이긴 난이도 중 가장 높은 것. 아직 없으면 0 */
  cleared: number
  records: Records
  revives: ReviveLimits
}

export type GameAction =
  | { type: 'newRun'; seed: number; level: number }
  /** drop은 스킬이 꽉 찼을 때 대신 버릴 스킬 */
  | { type: 'pickSkill'; skill: SkillId; drop?: SkillId }
  /** 새 스킬 대신 체력을 더 회복한다 */
  | { type: 'rest' }
  | { type: 'useSkill'; use: SkillUse }
  | { type: 'act'; action: Action }
  /** 라운드 결과를 닫는다 */
  | { type: 'continue' }
  | { type: 'buy'; item: ItemId; drop?: SkillId }
  | { type: 'leaveExchange' }
  /** 소개를 보고 전투를 시작한다 */
  | { type: 'fight' }
  | { type: 'revive' }
  | { type: 'giveUp' }

/** 고를 수 있는 가장 높은 난이도. 이기면 다음이 열린다. */
export const getTopLevel = (cleared: number) => Math.min(MAX_LEVEL, cleared + 1)

/** 처음 켰을 때의 상태 */
export const makeGame = (today: string): Game => ({
  run: null,
  daily: makeDaily(today),
  cleared: 0,
  records: makeRecords(),
  revives: CONFIG.revive.default,
})
/** 오늘 부활을 아직 쓰지 않은 상태 */
export const makeDaily = (date: string): Daily => ({ date, used: 0 })

/** 기기의 현지 날짜 */
export function formatLocalDate(now: Date): string {
  const padTwoDigits = (value: number) => String(value).padStart(2, '0')
  return `${now.getFullYear()}-${padTwoDigits(now.getMonth() + 1)}-${padTwoDigits(now.getDate())}`
}

/** 남은 횟수. 제한이 없으면 null */
const countRemaining = (limit: number | null, used: number) => (limit === null ? null : Math.max(0, limit - used))

/** 오늘 남은 부활. 제한이 없으면 null */
export const countRevivesLeftToday = ({ daily, revives }: Pick<Game, 'daily' | 'revives'>, today: string) =>
  countRemaining(revives.perDay, daily.date === today ? daily.used : 0)
/** 이번 런에 남은 부활. 제한이 없으면 null */
export const countRevivesLeftInRun = (run: Run, { perRun }: ReviveLimits) => countRemaining(perRun, run.revivesUsed)

/** 지금 부활할 수 있는지 */
export const canRevive = (run: Run, game: Pick<Game, 'daily' | 'revives'>, today: string) =>
  countRevivesLeftInRun(run, game.revives) !== 0 && countRevivesLeftToday(game, today) !== 0

/** 지금 단계의 상대 */
export const getCurrentFoe = (run: Run): OpponentId => run.foes[run.stage]!

/** 쉬고 난 뒤의 체력 */
export const getHpAfterRest = (run: Run) => Math.min(CONFIG.player.maxHp, run.hp + CONFIG.run.rest)

/** 스킬이 꽉 찼는지 */
export const isFull = (run: Run) => run.skills.length >= CONFIG.run.maxSkills

/** 새 스킬을 더한 목록. 꽉 찼을 때는 버릴 것을 꼭 정해야 하고, 자리가 있으면 버릴 수 없다. 어기면 null */
function addSkill(run: Run, skill: SkillId, drop: SkillId | undefined): SkillId[] | null {
  if (!isFull(run)) return drop === undefined ? [...run.skills, skill] : null
  if (drop === undefined || !run.skills.includes(drop)) return null
  // 버린 스킬의 자리에 넣어 남은 스킬의 버튼이 움직이지 않게 한다.
  return run.skills.map((owned) => (owned === drop ? skill : owned))
}

/** 품목이 스킬이면 어떤 스킬인지 */
export function getSkillOfItem(run: Run, item: ItemId): SkillId | null {
  if (item === 'skill') return run.stock.skill
  return item === 'rareSkill' ? RARE_SKILL : null
}

/** 거래소에 진열할 품목. 산 것도 '구매함'으로 남는다. */
export const listItemsOnShelf = (run: Run) =>
  ITEMS.filter((item) => {
    if (item === 'skill') return run.stock.skill !== null
    if (item === 'rareSkill') return run.stock.rare
    // 산 뒤에 그 스킬을 버려도 산 것은 '구매함'으로 남긴다.
    return item !== 'safeFirstAdd' || run.skills.includes('addCard') || run.bought.includes(item)
  })

/** 지금 살 수 있는지. 사고 나서도 체력이 남아야 한다 */
export function canBuy(run: Run, item: ItemId): boolean {
  return (
    run.phase === 'exchange' &&
    listItemsOnShelf(run).includes(item) &&
    !run.bought.includes(item) &&
    run.hp - CONFIG.exchange.prices[item] >= CONFIG.exchange.minHpAfter
  )
}

/** 갖지 않은 일반 스킬에서 무작위로 count개 */
function drawSkills(run: Run, count: number): { drawn: SkillId[]; rng: number } {
  const rng = makeRng(run.rng)
  const left = COMMON_SKILLS.filter((owned) => !run.skills.includes(owned))
  const drawCount = Math.min(count, left.length)
  shuffleFront(left, drawCount, rng)
  return { drawn: left.slice(0, drawCount), rng: rng.state }
}

/** 고를 스킬을 뽑아 내놓는다 */
function offerSkills(run: Run): Run {
  const { drawn, rng } = drawSkills(run, CONFIG.run.skillChoices)
  return { ...run, phase: 'pickSkill', offer: drawn, rng }
}

/** 이미 발동한 희귀 스킬은 다시 얻어도 쓸 수 없으므로 내놓지 않는다. */
function openExchange(run: Run): Run {
  const { drawn, rng: state } = drawSkills(run, 1)
  const rng = makeRng(state)
  const hasRareSkill = rng.rollPercent(CONFIG.exchange.rarePercent) && !run.skills.includes(RARE_SKILL) && !run.survived
  return {
    ...run,
    phase: 'exchange',
    offer: [],
    bought: [],
    stock: { skill: drawn[0] ?? null, rare: hasRareSkill },
    rng: rng.state,
  }
}

/** 홀수 번째로 이기면 스킬을 거저 고르고, 짝수 번째로 이기면 거래소에 들른다. stage는 지금까지 이긴 상대 수와 같다. */
const openReward = (run: Run): Run => (run.stage % 2 === 1 ? offerSkills(run) : openExchange(run))

/** 스킬을 골랐거나 쉬었으면 다음 상대에게 간다. 앞 거래소에서 산 것은 이미 쓴 것이므로 비운다. */
const leaveOffer = (run: Run): Run => ({ ...run, phase: 'meet', offer: [], bought: [] })

/** 단계마다 한 명씩. 이미 뽑은 상대는 뺀다. */
function drawFoes(rng: Rng): OpponentId[] {
  const foes: OpponentId[] = []
  for (const { pool } of STAGES) {
    const left = pool.filter((who) => !foes.includes(who))
    foes.push(left[rng.nextInt(left.length)]!)
  }
  return foes
}

/** 스킬을 한 번도 쓰지 않은 횟수표 */
export const makeNoUses = () =>
  Object.fromEntries(ACTIVE_SKILLS.map((owned) => [owned, 0])) as Record<ActiveSkillId, number>

/** 상대를 정하고 첫 스킬을 내놓는다 */
function makeRun(seed: number, level: number): Run {
  const rng = makeRng(seed)
  return offerSkills({
    phase: 'pickSkill',
    level,
    stage: 0,
    foes: drawFoes(rng),
    hp: CONFIG.player.maxHp,
    skills: [],
    offer: [],
    stock: { skill: null, rare: false },
    bought: [],
    battle: null,
    revivesUsed: 0,
    survived: false,
    won: false,
    stats: { rounds: 0, uses: makeNoUses(), caught: 0 },
    rng: rng.state,
  })
}

/** 카드를 섞는 난수와 엮이지 않게, 선공을 정할 때는 시드를 바꾼다 */
const FIRST_SEED_MASK = 0x5f3759df

/** 지금 상대와 전투를 시작한다 */
function enterBattle(run: Run): Run {
  const foeHp = getFoeHp(run.level, run.stage)
  const battle = startBattle({
    opponent: getCurrentFoe(run),
    level: run.level,
    skills: run.skills,
    hp: { player: run.hp, ai: foeHp },
    maxHp: { player: CONFIG.player.maxHp, ai: foeHp },
    energy: run.bought.includes('fullEnergy') ? CONFIG.exchange.fullEnergyStart : CONFIG.energy.start,
    firstAddSafe: run.bought.includes('safeFirstAdd'),
    canSurvive: run.skills.includes(RARE_SKILL) && !run.survived,
    first: makeRng(run.rng ^ FIRST_SEED_MASK).rollPercent(50) ? 'player' : 'ai',
    seed: run.rng,
  })
  return countOpening({ ...run, phase: 'battle', battle })
}

/** 선공인 상대가 새 라운드를 시작하자마자 물러나면 그것도 한 라운드다. */
const countOpening = (run: Run): Run =>
  run.battle?.result ? { ...run, stats: { ...run.stats, rounds: run.stats.rounds + 1 } } : run

/** 끝난 전투에서 나온다. 졌으면 부활이나 결과로, 이겼으면 보상으로 간다 */
function leaveBattle(run: Run, battle: Battle, canStillRevive: boolean): Run {
  const left: Run = { ...run, hp: battle.hp.player, rng: battle.rng }
  if (battle.hp.player === 0) return { ...left, phase: canStillRevive ? 'revive' : 'result' }
  if (run.stage + 1 === STAGES.length) return { ...left, phase: 'result', won: true }
  return openReward({
    ...left,
    battle: null,
    stage: run.stage + 1,
    hp: Math.min(CONFIG.player.maxHp, battle.hp.player + CONFIG.run.healAfterWin),
  })
}

/** 전투가 바뀐 만큼 기록을 더한다. */
function applyBattle(run: Run, before: Battle, after: Battle): Run {
  if (after === before) return run
  const ended = !before.result && after.result
  return {
    ...run,
    battle: after,
    survived: run.survived || (before.canSurvive && !after.canSurvive),
    stats: {
      ...run.stats,
      rounds: run.stats.rounds + (ended ? 1 : 0),
      caught: run.stats.caught + (ended && after.result?.kind === 'caught' ? 1 : 0),
    },
  }
}

/** 이번 행동으로 라운드, 전투, 런이 끝났으면 기록에 더한다. */
function applyRecords(before: Game, after: Game): Game {
  const old = before.run
  const now = after.run
  if (!old || !now || old === now) return after

  let { records } = after
  if (now.phase === 'battle' && hasRoundEnded(old, now)) records = recordRound(records, now.battle!)
  if (old.phase === 'battle' && now.phase !== 'battle') {
    records = recordBattle(records, getCurrentFoe(old), old.battle!.hp.ai === 0)
  }
  if (old.phase !== 'result' && now.phase === 'result') records = recordRun(records, now)
  return records === after.records ? after : { ...after, records }
}

/** 이번 행동으로 라운드의 결과가 새로 나왔는지. 이미 나와 있던 결과는 다시 세지 않는다 */
function hasRoundEnded(old: Run, now: Run): boolean {
  if (!now.battle?.result) return false
  const isSameRound = old.phase === 'battle' && old.battle?.round === now.battle.round
  return !(isSameRound && old.battle?.result)
}

/** 게임의 유일한 진입점. 지금 할 수 없는 행동이면 받은 상태를 그대로 돌려준다. */
export function step(game: Game, action: GameAction, today: string): Game {
  const next = advance(game, action, today)
  return action.type === 'newRun' ? next : applyRecords(game, next)
}

/** 행동마다 맡은 함수로 넘긴다. 할 수 없는 행동이면 받은 상태를 그대로 돌려준다. */
function advance(game: Game, action: GameAction, today: string): Game {
  if (action.type === 'newRun') return startRun(game, action.seed, action.level)
  const { run } = game
  if (!run) return game

  switch (action.type) {
    case 'pickSkill':
      return replaceRun(game, pickSkill(run, action.skill, action.drop))
    case 'rest':
      return replaceRun(game, restInstead(run))
    case 'buy':
      return replaceRun(game, buyItem(run, action.item, action.drop))
    case 'leaveExchange':
      return run.phase === 'exchange' ? replaceRun(game, { ...run, phase: 'meet' }) : game
    case 'fight':
      return run.phase === 'meet' ? replaceRun(game, enterBattle(run)) : game
    case 'useSkill':
      return replaceRun(game, useSkillInRun(run, action.use))
    case 'act':
      if (run.phase !== 'battle' || !run.battle) return game
      return replaceRun(game, applyBattle(run, run.battle, act(run.battle, action.action)))
    case 'continue':
      return closeRound(game, run, today)
    case 'revive':
      return reviveRun(game, run, today)
    case 'giveUp':
      return run.phase === 'revive' ? replaceRun(game, { ...run, phase: 'result' }) : game
  }
}

/** 런이 그대로면 게임도 그대로 돌려주어, 할 수 없는 행동이었음을 알린다 */
const replaceRun = (game: Game, run: Run): Game => (run === game.run ? game : { ...game, run })

/** 열린 난이도로 새 런을 시작한다 */
function startRun(game: Game, seed: number, level: number): Game {
  const isOpen = level >= 1 && level <= getTopLevel(game.cleared)
  return isOpen ? { ...game, run: makeRun(seed, level) } : game
}

/** 고를 수 있는 스킬 하나를 얻는다 */
function pickSkill(run: Run, skill: SkillId, drop: SkillId | undefined): Run {
  if (run.phase !== 'pickSkill' || !run.offer.includes(skill)) return run
  const skills = addSkill(run, skill, drop)
  return skills ? leaveOffer({ ...run, skills }) : run
}

/** 스킬 대신 체력을 회복한다. 첫 스킬은 꼭 골라야 한다 */
function restInstead(run: Run): Run {
  if (run.phase !== 'pickSkill' || run.stage === 0) return run
  return leaveOffer({ ...run, hp: getHpAfterRest(run) })
}

/** 체력을 내고 거래소의 품목을 산다 */
function buyItem(run: Run, item: ItemId, drop: SkillId | undefined): Run {
  if (!canBuy(run, item)) return run
  const skill = getSkillOfItem(run, item)
  const skills = skill ? addSkill(run, skill, drop) : run.skills
  if (!skills) return run
  return { ...run, hp: run.hp - CONFIG.exchange.prices[item], bought: [...run.bought, item], skills }
}

/** 전투에서 스킬을 쓰고 쓴 횟수를 센다 */
function useSkillInRun(run: Run, use: SkillUse): Run {
  if (run.phase !== 'battle' || !run.battle) return run
  const after = useSkill(run.battle, use)
  if (after === run.battle) return run
  const next = applyBattle(run, run.battle, after)
  const uses = { ...next.stats.uses, [use.skill]: next.stats.uses[use.skill] + 1 }
  return { ...next, stats: { ...next.stats, uses } }
}

/** 라운드 결과를 닫는다. 전투가 끝났으면 전투에서 나온다 */
function closeRound(game: Game, run: Run, today: string): Game {
  const { battle } = run
  if (run.phase !== 'battle' || !battle?.result) return game
  if (!isBattleOver(battle)) return replaceRun(game, countOpening({ ...run, battle: startNextRound(battle) }))
  const next = leaveBattle(run, battle, canRevive(run, game, today))
  return { ...game, run: next, cleared: next.won ? Math.max(game.cleared, run.level) : game.cleared }
}

/** 부활해 같은 상대와 다시 싸운다. 날짜가 바뀌었으면 오늘 쓴 횟수를 새로 센다 */
function reviveRun(game: Game, run: Run, today: string): Game {
  if (run.phase !== 'revive' || !canRevive(run, game, today)) return game
  const revived = enterBattle({ ...run, hp: CONFIG.revive.hp, revivesUsed: run.revivesUsed + 1 })
  const usedToday = game.daily.date === today ? game.daily.used : 0
  return { ...game, run: revived, daily: { date: today, used: usedToday + 1 } }
}
