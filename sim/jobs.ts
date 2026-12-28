/** 실험 목록. 서로 독립이고 시드가 실험마다 정해져 있어, 어떤 순서로 나눠 돌려도 결과가 같다. */
import {
  BASE_LEVEL,
  MAX_LEVEL,
  OPPONENTS,
  PERSONALITIES,
  SKILLS,
  type OpponentId,
  type SkillId,
} from '../src/core/config.ts'
import { runDuels, type DuelTally } from './duel.ts'
import { mergeRunTallies, runFullRuns, type RunTally } from './fullRun.ts'
import { PLAN_NAMES, PLANS, type Plan } from './plans.ts'

export const BATTLES = Number(process.argv[2] ?? 1000)
export const SEED = Number(process.argv[3] ?? 1)
export const IS_RUNS_ONLY = process.argv.includes('runs')

/** 스킬끼리는 차이가 작아서 더 많이 싸운다. */
export const SKILL_BATTLES = BATTLES * 3
/** 기준이 아닌 난이도는 흐름만 보면 되므로 덜 돌린다. */
export const LEVEL_RUNS = Math.ceil(BATTLES / 2)
/** 압박 작전이 통하는지 보는 난이도 */
export const PRESSURE_LEVELS = [BASE_LEVEL, MAX_LEVEL]

type JobResult = DuelTally | RunTally
export type JobResults = Record<string, JobResult>
type Job = () => JobResult

/** 스킬 하나만 들고 싸우는 실험의 이름. 스킬이 없으면 null */
const nameSkillJob = (skill: SkillId | null) => `duel:skill:${skill ?? 'none'}`
const nameFoeJob = (foe: OpponentId, plan: Plan) => `duel:foe:${foe}:${plan}`
const namePressureJob = (level: number) => `run:pressure:${level}`
/** 기준 난이도는 오래 걸려 둘로 나눠 돌린다 */
const HALVES = [0, 1]
const nameRunJob = (level: number, hasRevive: boolean, half = 0) =>
  `run:level:${level}:${hasRevive ? 'revive' : 'plain'}:${half}`

/** 스킬별, 상대별 전투 */
function makeDuelJobs(): Record<string, Job> {
  const jobs: Record<string, Job> = {}
  const { neutral } = PLANS
  jobs[nameSkillJob(null)] = () => runDuels(neutral, neutral, [], SEED, SKILL_BATTLES)
  for (const [index, skill] of SKILLS.entries()) {
    jobs[nameSkillJob(skill)] = () => runDuels(neutral, neutral, [skill], SEED + 10 + index, SKILL_BATTLES)
  }
  for (const [foeIndex, foe] of OPPONENTS.entries()) {
    for (const [planIndex, plan] of PLAN_NAMES.entries()) {
      const seed = SEED + 100 + foeIndex * 10 + planIndex
      jobs[nameFoeJob(foe, plan)] = () => runDuels(PLANS[plan], PERSONALITIES[foe], [], seed, BATTLES)
    }
  }
  return jobs
}

/** 난이도별 런 */
function makeRunJobs(): Record<string, Job> {
  const jobs: Record<string, Job> = {}
  for (const hasRevive of [false, true]) {
    for (const half of HALVES) {
      const seed = SEED + (hasRevive ? 30 : 20) + half
      jobs[nameRunJob(BASE_LEVEL, hasRevive, half)] = () =>
        runFullRuns({ count: Math.ceil(BATTLES / 2), seed, hasRevive })
    }
    for (let level = 1; level <= MAX_LEVEL; level++) {
      if (level === BASE_LEVEL) continue
      const seed = SEED + (hasRevive ? 50 : 40) + level
      jobs[nameRunJob(level, hasRevive)] = () => runFullRuns({ count: LEVEL_RUNS, seed, level, hasRevive })
    }
  }
  for (const level of PRESSURE_LEVELS) {
    jobs[namePressureJob(level)] = () =>
      runFullRuns({ count: LEVEL_RUNS, seed: SEED + 60 + level, level, mine: PLANS.pressure })
  }
  return jobs
}

const RUN_JOBS = makeRunJobs()
const DUEL_JOBS = makeDuelJobs()

/** 돌릴 실험의 이름. 오래 걸리는 런을 먼저 돌려야 마지막에 CPU가 놀지 않는다. */
export const listJobs = () => [...Object.keys(RUN_JOBS), ...(IS_RUNS_ONLY ? [] : Object.keys(DUEL_JOBS))]

/** 실험 하나를 돌린다 */
export const runJob = (name: string): JobResult => (RUN_JOBS[name] ?? DUEL_JOBS[name]!)()

/** 끝난 실험에서 필요한 결과를 찾아 준다 */
export const makeResultReader = (results: JobResults) => ({
  getSkillDuel: (skill: SkillId | null) => results[nameSkillJob(skill)] as DuelTally,
  getFoeDuel: (foe: OpponentId, plan: Plan) => results[nameFoeJob(foe, plan)] as DuelTally,
  getPressureRuns: (level: number) => results[namePressureJob(level)] as RunTally,
  getRuns: (level: number, hasRevive: boolean): RunTally => {
    if (level !== BASE_LEVEL) return results[nameRunJob(level, hasRevive)] as RunTally
    const halves = HALVES.map((half) => results[nameRunJob(level, hasRevive, half)] as RunTally)
    return mergeRunTallies(halves[0]!, halves[1]!)
  },
})
export type ResultReader = ReturnType<typeof makeResultReader>
