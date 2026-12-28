/** 처음부터 끝까지 런을 되풀이해 성공률과 단계마다의 통과율을 잰다. */
import { isBattleOver } from '../src/core/battle.ts'
import {
  BASE_LEVEL,
  MAX_LEVEL,
  PERSONALITIES,
  STAGES,
  type OpponentId,
  type Personality,
  type SkillId,
} from '../src/core/config.ts'
import { makeRng, type Rng } from '../src/core/rng.ts'
import { canBuy, getCurrentFoe, getSkillOfItem, isFull, makeGame, step, type Game, type Run } from '../src/core/run.ts'
import { playRound } from './duel.ts'
import { PLANS } from './plans.ts'

export interface RunTally {
  count: number
  won: number
  revived: number
  rounds: number
  /** 단계마다 들어간 횟수와 부활 없이 이긴 횟수 */
  stages: { entered: number; passed: number }[]
  /** 고른 첫 스킬별 */
  firstSkills: Partial<Record<SkillId, { runs: number; won: number }>>
  foes: Partial<Record<OpponentId, { met: number; lost: number }>>
}

interface RunPlan {
  count: number
  seed: number
  level?: number
  hasRevive?: boolean
  mine?: Personality
}

/** 부활 횟수를 날짜로 세므로 하루 안에 모두 한 것으로 친다 */
const TODAY = 'sim'
/** 체력이 이 이하이면 스킬을 바꾸지 않고 쉰다 */
const REST_BELOW_HP = 40
/** 체력이 이만큼은 있어야 거래소에서 스킬을 산다 */
const SHOP_FROM_HP = 45

/** 혼자 있을 때의 승률이 낮은 순서 (docs/balance.md) */
const SKILLS_BY_WORTH: SkillId[] = [
  'healOnWin',
  'extraDamage',
  'peekCard',
  'foldBonus',
  'swapCard',
  'addCard',
  'reduceDamage',
  'changeSuit',
  'raiseRank',
  'surviveOnce',
]

const makeTally = (count: number): RunTally => ({
  count,
  won: 0,
  revived: 0,
  rounds: 0,
  stages: STAGES.map(() => ({ entered: 0, passed: 0 })),
  firstSkills: {},
  foes: {},
})

/** 런을 되풀이한다. 정하지 않으면 기준 난이도에서 부활 없이 보통 작전으로 한다 */
export function runFullRuns(plan: RunPlan): RunTally {
  const { count, seed, level = BASE_LEVEL, hasRevive = false, mine = PLANS.neutral } = plan
  const tally = makeTally(count)
  const player = new RunPlayer(makeRng(seed), mine, hasRevive, tally)
  for (let index = 0; index < count; index++) player.playRun(level)
  return tally
}

/** 런 하나를 끝까지 진행하며 센다 */
class RunPlayer {
  private readonly rng: Rng
  private readonly mine: Personality
  private readonly hasRevive: boolean
  private readonly tally: RunTally
  private firstSkill: SkillId | null = null

  constructor(rng: Rng, mine: Personality, hasRevive: boolean, tally: RunTally) {
    this.rng = rng
    this.mine = mine
    this.hasRevive = hasRevive
    this.tally = tally
  }

  playRun(level: number) {
    this.firstSkill = null
    const fresh = { ...makeGame(TODAY), cleared: MAX_LEVEL }
    let game = step(fresh, { type: 'newRun', seed: this.rng.nextSeed(), level }, TODAY)
    while (game.run!.phase !== 'result') game = this.advance(game, game.run!)

    const firstSkill = (this.tally.firstSkills[this.firstSkill!] ??= { runs: 0, won: 0 })
    firstSkill.runs++
    if (!game.run!.won) return
    this.tally.won++
    firstSkill.won++
  }

  /** 지금 단계에서 한 가지를 하고 넘어간다 */
  private advance(game: Game, run: Run): Game {
    switch (run.phase) {
      case 'pickSkill':
        return this.pickSkill(game, run)
      case 'exchange':
        return shopSkills(game)
      case 'meet':
        return this.meetFoe(game, run)
      case 'revive':
        return this.answerRevive(game, run)
      default:
        return this.fightRound(game, run)
    }
  }

  private pickSkill(game: Game, run: Run): Game {
    const skill = isFull(run) ? findBestSkill(run.offer) : run.offer[this.rng.nextInt(run.offer.length)]!
    this.firstSkill ??= skill
    // 스킬이 꽉 찼으면 체력이 모자랄 때, 바꿀 만한 스킬이 없을 때 쉰다.
    const shouldRest = isFull(run) && run.hp <= REST_BELOW_HP
    const swap = shouldRest ? null : findSwap(run, skill)
    return step(game, swap ? { type: 'pickSkill', skill, ...swap } : { type: 'rest' }, TODAY)
  }

  private meetFoe(game: Game, run: Run): Game {
    this.tally.stages[run.stage]!.entered++
    const foe = (this.tally.foes[getCurrentFoe(run)] ??= { met: 0, lost: 0 })
    foe.met++
    return step(game, { type: 'fight' }, TODAY)
  }

  private answerRevive(game: Game, run: Run): Game {
    this.tally.foes[getCurrentFoe(run)]!.lost++
    if (this.hasRevive) this.tally.revived++
    return step(game, { type: this.hasRevive ? 'revive' : 'giveUp' }, TODAY)
  }

  private fightRound(game: Game, run: Run): Game {
    const { battle } = playRound(run.battle!, this.mine, PERSONALITIES[getCurrentFoe(run)], this.rng)
    this.tally.rounds++
    const hasBeatenFoe = isBattleOver(battle) && battle.hp.ai === 0
    if (hasBeatenFoe && run.revivesUsed === 0) this.tally.stages[run.stage]!.passed++
    return step({ ...game, run: { ...run, battle } }, { type: 'continue' }, TODAY)
  }
}

/** 거래소에서 체력이 넉넉할 때만 스킬을 사고 나온다 */
function shopSkills(start: Game): Game {
  let game = start
  for (const item of ['rareSkill', 'skill'] as const) {
    const run = game.run!
    if (run.hp < SHOP_FROM_HP || !canBuy(run, item)) continue
    const swap = findSwap(run, getSkillOfItem(run, item)!)
    if (swap) game = step(game, { type: 'buy', item, ...swap }, TODAY)
  }
  return step(game, { type: 'leaveExchange' }, TODAY)
}

/** 가장 쓸모 있는 스킬 */
const findBestSkill = (skills: readonly SkillId[]) =>
  skills.reduce((best, skill) => (SKILLS_BY_WORTH.indexOf(skill) > SKILLS_BY_WORTH.indexOf(best) ? skill : best))

/** 꽉 찼으면 가장 약한 스킬을 버린다. 새 스킬이 더 약하면 null */
function findSwap(run: Run, incoming: SkillId): { drop?: SkillId } | null {
  if (!isFull(run)) return {}
  // 이미 쓴 surviveOnce는 더 쓸 데가 없다.
  const rateSkill = (skill: SkillId) => (skill === 'surviveOnce' && run.survived ? -1 : SKILLS_BY_WORTH.indexOf(skill))
  const drop = run.skills.reduce((worst, skill) => (rateSkill(skill) < rateSkill(worst) ? skill : worst))
  return rateSkill(incoming) > rateSkill(drop) ? { drop } : null
}

/** 나눠 돌린 두 결과를 합친다. */
export function mergeRunTallies(first: RunTally, second: RunTally): RunTally {
  return {
    count: first.count + second.count,
    won: first.won + second.won,
    revived: first.revived + second.revived,
    rounds: first.rounds + second.rounds,
    stages: first.stages.map((stage, index) => addCounts(stage, second.stages[index]!)),
    firstSkills: mergeCounts(first.firstSkills, second.firstSkills),
    foes: mergeCounts(first.foes, second.foes),
  }
}

type Counts = Record<string, number>

/** 이름이 같은 수끼리 더한다 */
const addCounts = <T extends object>(first: T, second: T): T => {
  const sums = Object.entries(first as Counts).map(([name, count]) => [name, count + (second as Counts)[name]!])
  return Object.fromEntries(sums) as T
}

/** 한쪽에만 있는 이름은 그대로 옮긴다 */
function mergeCounts<T extends Partial<Record<string, object>>>(first: T, second: T): T {
  const merged: Partial<Record<string, object>> = { ...first }
  for (const [name, counts] of Object.entries(second)) {
    const existing = merged[name]
    merged[name] = existing ? addCounts(existing, counts!) : counts
  }
  return merged as T
}
