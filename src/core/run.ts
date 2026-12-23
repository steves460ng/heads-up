import type { Action } from './ai.ts'
import { act, isBattleOver, nextRound, startBattle, useSkill, type Battle, type SkillUse } from './battle.ts'
import { CONFIG, ITEMS, OPPONENTS, SKILLS, type ItemId, type SkillId } from './config.ts'

export type Phase = 'pickSkill' | 'battle' | 'exchange' | 'revive' | 'result'

export interface Run {
  phase: Phase
  /** OPPONENTS에서의 위치 */
  opponentIndex: number
  /** 전투 밖에서의 체력. 전투 중에는 battle.hp를 쓴다. */
  hp: number
  skills: SkillId[]
  bought: ItemId[]
  battle: Battle | null
  revivesUsed: number
  won: boolean
  stats: { rounds: number; uses: Record<SkillId, number>; caught: number }
  rng: number
}

/** 하루 부활 횟수. 런이 끝나도 남는다. */
export interface Daily {
  date: string
  used: number
}

export interface Game {
  run: Run | null
  daily: Daily
}

export type GameAction =
  | { type: 'newRun'; seed: number }
  | { type: 'pickSkill'; skill: SkillId }
  | { type: 'useSkill'; use: SkillUse }
  | { type: 'act'; action: Action }
  /** 라운드 결과를 닫는다 */
  | { type: 'continue' }
  | { type: 'buy'; item: ItemId }
  | { type: 'leaveExchange' }
  | { type: 'revive' }
  | { type: 'giveUp' }

export const newDaily = (date: string): Daily => ({ date, used: 0 })

/** 기기의 현지 날짜 */
export function localDate(now: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export const revivesLeftToday = (daily: Daily, today: string) =>
  daily.date === today ? Math.max(0, CONFIG.revive.perDay - daily.used) : CONFIG.revive.perDay

export const canRevive = (run: Run, daily: Daily, today: string) =>
  run.revivesUsed < CONFIG.revive.perRun && revivesLeftToday(daily, today) > 0

export const unownedSkills = (run: Run) => SKILLS.filter((s) => !run.skills.includes(s))
/** 거래소에서 파는 스킬. 이때 남은 스킬은 하나다. */
export const skillForSale = (run: Run): SkillId | null => unownedSkills(run)[0] ?? null

/** 거래소에 진열할 품목. 산 것도 '구매함'으로 남는다. */
export const itemsOnShelf = (run: Run) =>
  ITEMS.filter((item) => item !== 'safeFirstAdd' || run.skills.includes('addCard'))

export function canBuy(run: Run, item: ItemId): boolean {
  return (
    run.phase === 'exchange' &&
    itemsOnShelf(run).includes(item) &&
    !run.bought.includes(item) &&
    (item !== 'skill' || skillForSale(run) !== null) &&
    run.hp - CONFIG.exchange.prices[item] >= CONFIG.exchange.minHpAfter
  )
}

function newRun(seed: number): Run {
  return {
    phase: 'pickSkill',
    opponentIndex: 0,
    hp: CONFIG.player.maxHp,
    skills: [],
    bought: [],
    battle: null,
    revivesUsed: 0,
    won: false,
    stats: { rounds: 0, uses: { addCard: 0, raiseRank: 0, changeSuit: 0 }, caught: 0 },
    rng: seed >>> 0,
  }
}

function enterBattle(run: Run): Run {
  const opponent = OPPONENTS[run.opponentIndex]!
  const foeHp = CONFIG.opponents[opponent].hp
  const battle = startBattle({
    opponent,
    skills: run.skills,
    hp: { player: run.hp, ai: foeHp },
    maxHp: { player: CONFIG.player.maxHp, ai: foeHp },
    // 거래소 품목은 거래소 다음 상대에게만 쓰인다. 지금은 거래소가 한 번뿐이라 따로 지울 필요가 없다.
    energy: run.bought.includes('fullEnergy') ? CONFIG.exchange.fullEnergyStart : CONFIG.energy.start,
    firstAddSafe: run.bought.includes('safeFirstAdd'),
    seed: run.rng,
  })
  return { ...run, phase: 'battle', battle }
}

function leaveBattle(run: Run, battle: Battle, reviveAllowed: boolean): Run {
  const left: Run = { ...run, hp: battle.hp.player, rng: battle.rng }
  if (battle.hp.player === 0) return { ...left, phase: reviveAllowed ? 'revive' : 'result' }
  const next = run.opponentIndex + 1
  if (next === OPPONENTS.length) return { ...left, phase: 'result', won: true }
  return {
    ...left,
    battle: null,
    opponentIndex: next,
    hp: Math.min(CONFIG.player.maxHp, battle.hp.player + CONFIG.run.healAfterWin),
    phase: 'pickSkill',
  }
}

/** 전투가 바뀐 만큼 기록을 더한다. */
function withBattle(run: Run, before: Battle, after: Battle): Run {
  if (after === before) return run
  const ended = !before.result && after.result
  return {
    ...run,
    battle: after,
    stats: {
      ...run.stats,
      rounds: run.stats.rounds + (ended ? 1 : 0),
      caught: run.stats.caught + (ended && after.result?.kind === 'caught' ? 1 : 0),
    },
  }
}

/** 게임의 유일한 진입점. 지금 할 수 없는 행동이면 받은 상태를 그대로 돌려준다. */
export function step(game: Game, action: GameAction, today: string): Game {
  if (action.type === 'newRun') return { ...game, run: newRun(action.seed) }
  const { run, daily } = game
  if (!run) return game
  const set = (next: Run): Game => (next === run ? game : { ...game, run: next })
  const { battle } = run

  switch (action.type) {
    case 'pickSkill': {
      if (run.phase !== 'pickSkill' || run.skills.includes(action.skill)) return game
      const picked: Run = { ...run, skills: [...run.skills, action.skill] }
      return set(run.opponentIndex === 0 ? enterBattle(picked) : { ...picked, phase: 'exchange' })
    }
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
    case 'continue':
      if (run.phase !== 'battle' || !battle?.result) return game
      return set(
        isBattleOver(battle)
          ? leaveBattle(run, battle, canRevive(run, daily, today))
          : { ...run, battle: nextRound(battle) },
      )
    case 'buy': {
      if (!canBuy(run, action.item)) return game
      const skill = action.item === 'skill' ? skillForSale(run) : null
      return set({
        ...run,
        hp: run.hp - CONFIG.exchange.prices[action.item],
        bought: [...run.bought, action.item],
        skills: skill ? [...run.skills, skill] : run.skills,
      })
    }
    case 'leaveExchange':
      return run.phase === 'exchange' ? set(enterBattle(run)) : game
    case 'revive': {
      if (run.phase !== 'revive' || !canRevive(run, daily, today)) return game
      const revived = enterBattle({ ...run, hp: CONFIG.revive.hp, revivesUsed: run.revivesUsed + 1 })
      const used = daily.date === today ? daily.used + 1 : 1
      return { run: revived, daily: { date: today, used } }
    }
    case 'giveUp':
      return run.phase === 'revive' ? set({ ...run, phase: 'result' }) : game
  }
}
