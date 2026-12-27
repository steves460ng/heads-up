import type { Action } from './ai.ts'
import { act, isBattleOver, nextRound, startBattle, useSkill, type Battle, type SkillUse } from './battle.ts'
import { shuffleFront } from './cards.ts'
import {
  ACTIVE_SKILLS, COMMON_SKILLS, CONFIG, foeHpAt, ITEMS, MAX_LEVEL, RARE_SKILL, STAGES, type ActiveSkillId, type ItemId, type OpponentId, type SkillId,
} from './config.ts'
import { newRecords, recordBattle, recordRound, recordRun, type Records } from './records.ts'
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
export const topLevel = (cleared: number) => Math.min(MAX_LEVEL, cleared + 1)

export const newGame = (today: string): Game => ({ run: null, daily: newDaily(today), cleared: 0, records: newRecords(), revives: CONFIG.revive.default })
export const newDaily = (date: string): Daily => ({ date, used: 0 })

/** 기기의 현지 날짜 */
export function localDate(now: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

const remaining = (limit: number | null, used: number) => (limit === null ? null : Math.max(0, limit - used))

/** 오늘과 이번 런에 남은 부활. 제한이 없으면 null */
export const revivesLeftToday = ({ daily, revives }: Pick<Game, 'daily' | 'revives'>, today: string) =>
  remaining(revives.perDay, daily.date === today ? daily.used : 0)
export const revivesLeftInRun = (run: Run, { perRun }: ReviveLimits) => remaining(perRun, run.revivesUsed)

export const canRevive = (run: Run, game: Pick<Game, 'daily' | 'revives'>, today: string) =>
  revivesLeftInRun(run, game.revives) !== 0 && revivesLeftToday(game, today) !== 0

export const currentFoe = (run: Run): OpponentId => run.foes[run.stage]!

export const hpAfterRest = (run: Run) => Math.min(CONFIG.player.maxHp, run.hp + CONFIG.run.rest)

export const isFull = (run: Run) => run.skills.length >= CONFIG.run.maxSkills

/** 새 스킬을 더한 목록. 꽉 찼을 때는 버릴 것을 꼭 정해야 하고, 자리가 있으면 버릴 수 없다. 어기면 null */
function withSkill(run: Run, skill: SkillId, drop: SkillId | undefined): SkillId[] | null {
  if (!isFull(run)) return drop === undefined ? [...run.skills, skill] : null
  if (drop === undefined || !run.skills.includes(drop)) return null
  // 버린 스킬의 자리에 넣어 남은 스킬의 버튼이 움직이지 않게 한다.
  return run.skills.map((s) => (s === drop ? skill : s))
}

/** 품목이 스킬이면 어떤 스킬인지 */
export const skillOfItem = (run: Run, item: ItemId): SkillId | null =>
  item === 'skill' ? run.stock.skill : item === 'rareSkill' ? RARE_SKILL : null

/** 거래소에 진열할 품목. 산 것도 '구매함'으로 남는다. */
export const itemsOnShelf = (run: Run) =>
  ITEMS.filter((item) => {
    if (item === 'skill') return run.stock.skill !== null
    if (item === 'rareSkill') return run.stock.rare
    // 산 뒤에 그 스킬을 버려도 산 것은 '구매함'으로 남긴다.
    return item !== 'safeFirstAdd' || run.skills.includes('addCard') || run.bought.includes(item)
  })

export function canBuy(run: Run, item: ItemId): boolean {
  return (
    run.phase === 'exchange' &&
    itemsOnShelf(run).includes(item) &&
    !run.bought.includes(item) &&
    run.hp - CONFIG.exchange.prices[item] >= CONFIG.exchange.minHpAfter
  )
}

/** 갖지 않은 일반 스킬에서 무작위로 count개 */
function drawSkills(run: Run, count: number): { drawn: SkillId[]; rng: number } {
  const rng = makeRng(run.rng)
  const left = COMMON_SKILLS.filter((s) => !run.skills.includes(s))
  const n = Math.min(count, left.length)
  shuffleFront(left, n, rng)
  return { drawn: left.slice(0, n), rng: rng.state }
}

function offerSkills(run: Run): Run {
  const { drawn, rng } = drawSkills(run, CONFIG.run.skillChoices)
  return { ...run, phase: 'pickSkill', offer: drawn, rng }
}

/** 이미 발동한 희귀 스킬은 다시 얻어도 쓸 수 없으므로 내놓지 않는다. */
function openExchange(run: Run): Run {
  const { drawn, rng: state } = drawSkills(run, 1)
  const rng = makeRng(state)
  const rare = rng.chance(CONFIG.exchange.rarePercent) && !run.skills.includes(RARE_SKILL) && !run.survived
  return { ...run, phase: 'exchange', offer: [], bought: [], stock: { skill: drawn[0] ?? null, rare }, rng: rng.state }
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
    foes.push(left[rng.int(left.length)]!)
  }
  return foes
}

export const noUses = () => Object.fromEntries(ACTIVE_SKILLS.map((s) => [s, 0])) as Record<ActiveSkillId, number>

function newRun(seed: number, level: number): Run {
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
    stats: { rounds: 0, uses: noUses(), caught: 0 },
    rng: rng.state,
  })
}

function enterBattle(run: Run): Run {
  const foeHp = foeHpAt(run.level, run.stage)
  const battle = startBattle({
    opponent: currentFoe(run),
    level: run.level,
    skills: run.skills,
    hp: { player: run.hp, ai: foeHp },
    maxHp: { player: CONFIG.player.maxHp, ai: foeHp },
    energy: run.bought.includes('fullEnergy') ? CONFIG.exchange.fullEnergyStart : CONFIG.energy.start,
    firstAddSafe: run.bought.includes('safeFirstAdd'),
    canSurvive: run.skills.includes(RARE_SKILL) && !run.survived,
    // 카드를 섞는 난수와 엮이지 않게 시드를 바꾼다.
    first: makeRng(run.rng ^ 0x5f3759df).chance(50) ? 'player' : 'ai',
    seed: run.rng,
  })
  return countOpening({ ...run, phase: 'battle', battle })
}

/** 선공인 상대가 새 라운드를 시작하자마자 물러나면 그것도 한 라운드다. */
const countOpening = (run: Run): Run =>
  run.battle?.result ? { ...run, stats: { ...run.stats, rounds: run.stats.rounds + 1 } } : run

function leaveBattle(run: Run, battle: Battle, reviveAllowed: boolean): Run {
  const left: Run = { ...run, hp: battle.hp.player, rng: battle.rng }
  if (battle.hp.player === 0) return { ...left, phase: reviveAllowed ? 'revive' : 'result' }
  if (run.stage + 1 === STAGES.length) return { ...left, phase: 'result', won: true }
  return openReward({
    ...left,
    battle: null,
    stage: run.stage + 1,
    hp: Math.min(CONFIG.player.maxHp, battle.hp.player + CONFIG.run.healAfterWin),
  })
}

/** 전투가 바뀐 만큼 기록을 더한다. */
function withBattle(run: Run, before: Battle, after: Battle): Run {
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
function withRecords(before: Game, after: Game): Game {
  const [old, now] = [before.run, after.run]
  if (!old || !now || old === now) return after
  let { records } = after
  const sameRound = old.phase === 'battle' && old.battle?.round === now.battle?.round
  if (now.phase === 'battle' && now.battle?.result && !(sameRound && old.battle?.result)) records = recordRound(records, now.battle)
  if (old.phase === 'battle' && now.phase !== 'battle') records = recordBattle(records, currentFoe(old), old.battle!.hp.ai === 0)
  if (old.phase !== 'result' && now.phase === 'result') records = recordRun(records, now)
  return records === after.records ? after : { ...after, records }
}

/** 게임의 유일한 진입점. 지금 할 수 없는 행동이면 받은 상태를 그대로 돌려준다. */
export function step(game: Game, action: GameAction, today: string): Game {
  const next = advance(game, action, today)
  return action.type === 'newRun' ? next : withRecords(game, next)
}

function advance(game: Game, action: GameAction, today: string): Game {
  if (action.type === 'newRun') {
    const { seed, level } = action
    return level >= 1 && level <= topLevel(game.cleared) ? { ...game, run: newRun(seed, level) } : game
  }
  const { run, daily } = game
  if (!run) return game
  const set = (next: Run): Game => (next === run ? game : { ...game, run: next })
  const { battle } = run

  switch (action.type) {
    case 'pickSkill': {
      if (run.phase !== 'pickSkill' || !run.offer.includes(action.skill)) return game
      const skills = withSkill(run, action.skill, action.drop)
      return skills ? set(leaveOffer({ ...run, skills })) : game
    }
    case 'rest':
      return run.phase === 'pickSkill' && run.stage > 0 ? set(leaveOffer({ ...run, hp: hpAfterRest(run) })) : game
    case 'useSkill': {
      if (run.phase !== 'battle' || !battle) return game
      const after = useSkill(battle, action.use)
      if (after === battle) return game
      const next = withBattle(run, battle, after)
      const uses = { ...next.stats.uses, [action.use.skill]: next.stats.uses[action.use.skill] + 1 }
      return set({ ...next, stats: { ...next.stats, uses } })
    }
    case 'act':
      if (run.phase !== 'battle' || !battle) return game
      return set(withBattle(run, battle, act(battle, action.action)))
    case 'continue': {
      if (run.phase !== 'battle' || !battle?.result) return game
      if (!isBattleOver(battle)) return set(countOpening({ ...run, battle: nextRound(battle) }))
      const next = leaveBattle(run, battle, canRevive(run, game, today))
      return { ...game, run: next, cleared: next.won ? Math.max(game.cleared, run.level) : game.cleared }
    }
    case 'buy': {
      if (!canBuy(run, action.item)) return game
      const skill = skillOfItem(run, action.item)
      const skills = skill ? withSkill(run, skill, action.drop) : run.skills
      if (!skills) return game
      return set({
        ...run,
        hp: run.hp - CONFIG.exchange.prices[action.item],
        bought: [...run.bought, action.item],
        skills,
      })
    }
    case 'leaveExchange':
      return run.phase === 'exchange' ? set({ ...run, phase: 'meet' }) : game
    case 'fight':
      return run.phase === 'meet' ? set(enterBattle(run)) : game
    case 'revive': {
      if (run.phase !== 'revive' || !canRevive(run, game, today)) return game
      const revived = enterBattle({ ...run, hp: CONFIG.revive.hp, revivesUsed: run.revivesUsed + 1 })
      const used = daily.date === today ? daily.used + 1 : 1
      return { ...game, run: revived, daily: { date: today, used } }
    }
    case 'giveUp':
      return run.phase === 'revive' ? set({ ...run, phase: 'result' }) : game
  }
}
