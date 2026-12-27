/**
 * AI끼리 싸우게 해 균형을 본다. 사용법: npm run sim -- [전투 수] [시드] [turns] [runs]
 * turns면 선후공 시험판으로, runs면 난이도별 런만 돌린다.
 * 서로 독립인 실험을 CPU 수만큼 나눠 돌린다. 시드가 실험마다 정해져 있어 순서와 상관없이 결과가 같다.
 */
import { availableParallelism } from 'node:os'
import { isMainThread, parentPort, Worker } from 'node:worker_threads'
import { act, isBattleOver, nextRound, startBattle, takeTurns, type Battle, type Side } from '../src/core/battle.ts'
import {
  BASE_LEVEL, CONFIG, MAX_LEVEL, OPPONENTS, PERSONALITIES, SKILLS, STAGES, type OpponentId, type Personality, type SkillId,
} from '../src/core/config.ts'
import { handScore, scorePower } from '../src/core/hand.ts'
import { makeRng, type Rng } from '../src/core/rng.ts'
import { canBuy, currentFoe, isFull, newGame, skillOfItem, step, type Game, type Run } from '../src/core/run.ts'
import { maybeUseSkill, playerAction } from './player.ts'

const BATTLES = Number(process.argv[2] ?? 1000)
const SEED = Number(process.argv[3] ?? 1)
/** 'turns'면 선후공 시험판으로 돌린다. 첫 라운드의 선공은 반반이다. */
const TURNS = process.argv.includes('turns')
const RUNS_ONLY = process.argv.includes('runs')
const coin = (rng: Rng): Side => (rng.chance(50) ? 'player' : 'ai')
const RUNS = BATTLES
/** 스킬끼리는 차이가 작아서 더 많이 싸운다. */
const SKILL_BATTLES = BATTLES * 3
/** 기준이 아닌 난이도는 흐름만 보면 되므로 덜 돌린다. */
const LEVEL_RUNS = Math.ceil(BATTLES / 2)
const OTHER_LEVELS = Array.from({ length: MAX_LEVEL }, (_, i) => i + 1).filter((level) => level !== BASE_LEVEL)

/** 플레이어 역할의 작전. 어느 상대에게 어느 작전이 통하는지 비교한다. */
const PLANS = {
  neutral: { bluff: 20, aggression: 50, retreatAt: 100, fear: 18 },
  bluff: { bluff: 70, aggression: 50, retreatAt: 100, fear: 18 },
  honest: { bluff: 0, aggression: 50, retreatAt: 100, fear: 18 },
  stubborn: { bluff: 0, aggression: 50, retreatAt: 170, fear: 18 },
  /** 거의 늘 세게 태우고, 나쁜 패는 싸게 버린다 */
  pressure: { bluff: 95, aggression: 95, retreatAt: 60, fear: 40 },
} satisfies Record<string, Personality>
type Plan = keyof typeof PLANS
const PLAN_NAMES = Object.keys(PLANS) as Plan[]

interface Tally {
  battles: number
  wins: number
  rounds: number
  folds: number
  foeFolds: number
  ties: number
  caught: number
  skillUses: number
  /** 상대가 끝까지 간 라운드에서 불태운 투지. 약한 패(원 페어 이하)와 강한 패로 나눈다 */
  weak: { n: number; heat: number }
  strong: { n: number; heat: number }
}

/** 결과가 나올 때까지 한 라운드를 진행한다. */
function playRound(b: Battle, me: Personality, foe: Personality, rng: Rng): { battle: Battle; used: boolean } {
  let used = false
  while (!b.result) {
    const after = maybeUseSkill(b, rng)
    if (after !== b) used = true
    b = after.result ? after : act(after, playerAction(after, me, rng.seed()), foe)
  }
  return { battle: b, used }
}

function duel(me: Personality, foe: Personality, skills: readonly SkillId[], seed: number, battles = BATTLES): Tally {
  const rng = makeRng(seed)
  const hp = { player: 50, ai: 50 }
  const t: Tally = {
    battles, wins: 0, rounds: 0, folds: 0, foeFolds: 0, ties: 0, caught: 0, skillUses: 0,
    weak: { n: 0, heat: 0 }, strong: { n: 0, heat: 0 },
  }
  for (let i = 0; i < battles; i++) {
    let b = startBattle({
      opponent: OPPONENTS[0]!, level: BASE_LEVEL, skills, hp, maxHp: hp, energy: CONFIG.energy.start, firstAddSafe: false,
      canSurvive: skills.includes('surviveOnce'), seed: rng.seed(),
    })
    if (TURNS) b = takeTurns(b, coin(rng), foe)
    for (;;) {
      const played = playRound(b, me, foe, rng)
      b = played.battle
      t.rounds++
      if (played.used) t.skillUses++
      const r = b.result!
      if (r.kind === 'fold' || r.kind === 'bothFold') t.folds++
      if (r.kind === 'bothFold' || (r.kind === 'fold' && r.loser === 'ai')) t.foeFolds++
      if (r.kind === 'tie') t.ties++
      if (r.kind === 'caught') t.caught++
      if (r.kind === 'showdown') {
        const power = scorePower(handScore([...b.hands.ai, ...b.board]))
        const group = power <= CONFIG.handPower.onePair ? t.weak : t.strong
        group.n++
        group.heat += b.heat.ai
      }
      if (isBattleOver(b)) break
      b = nextRound(b, foe)
    }
    if (b.hp.ai === 0) t.wins++
  }
  return t
}

const pct = (part: number, whole: number) => `${((part / whole) * 100).toFixed(1)}%`
const avg = (t: Tally) => (t.rounds / t.battles).toFixed(1)
const row = (label: string, ...cells: string[]) => console.log(`  ${label}  ${cells.join('  ')}`)
const error = (n: number) => `±${(98 / Math.sqrt(n)).toFixed(1)}%p`

interface RunTally {
  count: number
  won: number
  revived: number
  rounds: number
  /** 단계마다 들어간 횟수와 부활 없이 이긴 횟수 */
  stages: { entered: number; passed: number }[]
  /** 고른 첫 스킬별 */
  first: Partial<Record<SkillId, { n: number; won: number }>>
  foes: Partial<Record<OpponentId, { n: number; lost: number }>>
}

/** 혼자 있을 때의 승률이 낮은 순서 (docs/balance.md) */
const WORTH: SkillId[] = [
  'healOnWin', 'extraDamage', 'peekCard', 'foldBonus', 'swapCard', 'addCard', 'reduceDamage', 'changeSuit', 'raiseRank', 'surviveOnce',
]

/** 꽉 찼으면 가장 약한 스킬을 버린다. 새 스킬이 더 약하면 null */
function dropFor(run: Run, incoming: SkillId): { drop?: SkillId } | null {
  if (!isFull(run)) return {}
  const worth = (s: SkillId) => (s === 'surviveOnce' && run.survived ? -1 : WORTH.indexOf(s))
  const drop = run.skills.reduce((a, b) => (worth(b) < worth(a) ? b : a))
  return worth(incoming) > worth(drop) ? { drop } : null
}

export function fullRuns(useRevive: boolean, seed: number, count: number, level: number = BASE_LEVEL, plan: Plan = 'neutral'): RunTally {
  const rng = makeRng(seed)
  const today = 'sim'
  const t: RunTally = {
    count, won: 0, revived: 0, rounds: 0, stages: STAGES.map(() => ({ entered: 0, passed: 0 })), first: {}, foes: {},
  }
  for (let i = 0; i < count; i++) {
    let g: Game = step({ ...newGame(today), cleared: MAX_LEVEL }, { type: 'newRun', seed: rng.seed(), level }, today)
    let picked: SkillId | null = null
    while (g.run!.phase !== 'result') {
      const run = g.run!
      const foe = currentFoe(run)
      switch (run.phase) {
        case 'pickSkill': {
          const skill = isFull(run)
            ? run.offer.reduce((a, b) => (WORTH.indexOf(b) > WORTH.indexOf(a) ? b : a))
            : run.offer[rng.int(run.offer.length)]!
          // 스킬이 꽉 찼으면 체력이 모자랄 때, 바꿀 만한 스킬이 없을 때 쉰다.
          picked ??= skill
          const drop = isFull(run) && run.hp <= 40 ? null : dropFor(run, skill)
          g = step(g, drop ? { type: 'pickSkill', skill, ...drop } : { type: 'rest' }, today)
          break
        }
        case 'exchange':
          // 체력이 넉넉할 때만 스킬을 산다.
          for (const item of ['rareSkill', 'skill'] as const) {
            if (g.run!.hp < 45 || !canBuy(g.run!, item)) continue
            const drop = dropFor(g.run!, skillOfItem(g.run!, item)!)
            if (drop) g = step(g, { type: 'buy', item, ...drop }, today)
          }
          g = step(g, { type: 'leaveExchange' }, today)
          break
        case 'meet':
          t.stages[run.stage]!.entered++
          ;(t.foes[foe] ??= { n: 0, lost: 0 }).n++
          g = step(g, { type: 'fight' }, today)
          break
        case 'revive':
          t.foes[foe]!.lost++
          if (useRevive) t.revived++
          g = step(g, { type: useRevive ? 'revive' : 'giveUp' }, today)
          break
        default: {
          const start = TURNS && !run.battle!.first ? takeTurns(run.battle!, coin(rng)) : run.battle!
          const { battle } = playRound(start, PLANS[plan], PERSONALITIES[foe], rng)
          t.rounds++
          if (isBattleOver(battle) && battle.hp.ai === 0 && run.revivesUsed === 0) t.stages[run.stage]!.passed++
          g = step({ ...g, run: { ...run, battle } }, { type: 'continue' }, today)
        }
      }
    }
    const first = (t.first[picked!] ??= { n: 0, won: 0 })
    first.n++
    if (g.run!.won) {
      t.won++
      first.won++
    }
  }
  return t
}

/** 실험 목록. 이름으로 불러 worker에서 돌린다. */
const JOBS: Record<string, () => unknown> = {
  base: () => duel(PLANS.neutral, PLANS.neutral, [], SEED, SKILL_BATTLES),
  ...Object.fromEntries(
    SKILLS.map((skill, i) => [`skill:${skill}`, () => duel(PLANS.neutral, PLANS.neutral, [skill], SEED + 10 + i, SKILL_BATTLES)]),
  ),
  ...Object.fromEntries(
    OPPONENTS.flatMap((foe, i) =>
      PLAN_NAMES.map((plan, k) => [
        `foe:${foe}:${plan}`,
        () => duel(PLANS[plan], PERSONALITIES[foe], [], SEED + 100 + i * 10 + k),
      ]),
    ),
  ),
  ...Object.fromEntries([0, 1].map((k) => [`run:${k}`, () => fullRuns(false, SEED + 20 + k, Math.ceil(RUNS / 2))])),
  ...Object.fromEntries([0, 1].map((k) => [`revive:${k}`, () => fullRuns(true, SEED + 30 + k, Math.ceil(RUNS / 2))])),
  ...Object.fromEntries(
    OTHER_LEVELS.flatMap((level) => [
      [`runlevel:${level}`, () => fullRuns(false, SEED + 40 + level, LEVEL_RUNS, level)],
      [`runlevel:${level}:revive`, () => fullRuns(true, SEED + 50 + level, LEVEL_RUNS, level)],
    ]),
  ),
}

const PRESS_LEVELS = [BASE_LEVEL, MAX_LEVEL]
for (const level of PRESS_LEVELS) JOBS[`runpress:${level}`] = () => fullRuns(false, SEED + 60 + level, LEVEL_RUNS, level, 'pressure')

async function runAll(): Promise<Record<string, unknown>> {
  // 오래 걸리는 런을 먼저 돌려야 마지막에 CPU가 놀지 않는다.
  const queue = Object.keys(JOBS).filter((name) => !RUNS_ONLY || /^r/.test(name)).sort((a, b) => Number(/^r/.test(b)) - Number(/^r/.test(a)))
  const results: Record<string, unknown> = {}
  const runWorker = () =>
    new Promise<void>((done, fail) => {
      const worker = new Worker(new URL(import.meta.url), { argv: process.argv.slice(2) })
      const next = () => worker.postMessage(queue.shift() ?? null)
      worker.on('message', ([name, value]: [string, unknown]) => {
        results[name] = value
        next()
      })
      worker.on('error', fail)
      worker.on('exit', () => done())
      next()
    })
  await Promise.all(Array.from({ length: Math.min(availableParallelism(), queue.length) }, runWorker))
  return results
}

/** 나눠 돌린 런 결과를 합친다. */
function merge(parts: RunTally[]): RunTally {
  const add = (a: any, b: any): any =>
    a === undefined ? b
    : b === undefined ? a
    : typeof a === 'number' ? a + b
    : Array.isArray(a) ? a.map((v, i) => add(v, b[i]))
    : Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, add(a[k], b[k])]))
  return parts.reduce(add)
}

if (import.meta.main && isMainThread) {
  const started = performance.now()
  const results = await runAll()
  const tally = (name: string) => results[name] as Tally
  const runs = (name: string) => merge([0, 1].map((k) => results[`${name}:${k}`] as RunTally))

  console.log(`전투 ${BATTLES}번씩, 시드 ${SEED}. 승률의 95% 오차는 약 ${error(BATTLES)}\n`)

  if (!RUNS_ONLY) {
    console.log('[체력 50 대 50, 같은 성격, 스킬 없음]')
    const base = tally('base')
    row('평균 라운드 수', avg(base))
    row('후퇴로 끝난 라운드', pct(base.folds, base.rounds))
    row('비긴 라운드', pct(base.ties, base.rounds))

    console.log('\n[스킬별 승률, 체력 50 대 50, 같은 성격, ' + SKILL_BATTLES + '번씩, 오차 약 ' + error(SKILL_BATTLES) + ']')
    row('스킬 없음   ', pct(base.wins, base.battles))
    for (const skill of SKILLS) {
      const t = tally(`skill:${skill}`)
      row(skill.padEnd(12), pct(t.wins, t.battles), `라운드 ${avg(t)}`,
        ...(skill in CONFIG.skills ? [`사용 ${pct(t.skillUses, t.rounds)}`] : []),
        ...(skill === 'addCard' ? [`사용 중 발각 ${pct(t.caught, t.skillUses)}`] : []))
    }

    console.log('\n[성격별 플레이어 승률, 체력 50 대 50, 스킬 없음. 열은 플레이어의 작전]')
    row(''.padEnd(9), ...PLAN_NAMES.map((p) => p.padStart(8)), '| 상대 후퇴', '약한 패 투지', '강한 패 투지')
    for (const foe of OPPONENTS) {
      const n = tally(`foe:${foe}:neutral`)
      const heat = (g: Tally['weak']) => (g.n ? (g.heat / g.n).toFixed(1) : '-').padStart(8)
      row(foe.padEnd(9), ...PLAN_NAMES.map((p) => pct(tally(`foe:${foe}:${p}`).wins, BATTLES).padStart(8)),
        `| ${pct(n.foeFolds, n.rounds).padStart(6)}`, heat(n.weak), heat(n.strong))
    }
  }

  console.log(`\n[런, 난이도 ${BASE_LEVEL}, 상대 ${STAGES.length}명, 스킬은 무작위로 고름, 오차 약 ${error(RUNS)}]`)
  for (const [name, label] of [['run', '부활 없이'], ['revive', '부활 1회']] as const) {
    const t = runs(name)
    row(label, `성공 ${pct(t.won, t.count)}`, `런당 라운드 ${(t.rounds / t.count).toFixed(1)}`,
      ...(name === 'run' ? t.stages.map((s, i) => `상대 ${i + 1} 통과 ${pct(s.passed, s.entered)}`) : [`부활 사용 ${pct(t.revived, t.count)}`]))
  }
  const t = runs('run')
  row('첫 스킬별 성공', ...Object.entries(t.first).map(([s, v]) => `${s} ${pct(v.won, v.n)}`))
  row('상대별 패배', ...OPPONENTS.filter((o) => t.foes[o]).map((o) => `${o} ${pct(t.foes[o]!.lost, t.foes[o]!.n)}`))

  console.log(`\n[난이도별 런 성공률. 기준(${BASE_LEVEL})이 아니면 ${LEVEL_RUNS}번씩, 오차 약 ${error(LEVEL_RUNS)}]`)
  for (let level = 1; level <= MAX_LEVEL; level++) {
    const [plain, revived] =
      level === BASE_LEVEL
        ? [t, runs('revive')]
        : [results[`runlevel:${level}`] as RunTally, results[`runlevel:${level}:revive`] as RunTally]
    row(`난이도 ${level}`, `부활 없이 ${pct(plain.won, plain.count)}`, `부활 1회 ${pct(revived.won, revived.count)}`,
      ...plain.stages.map((s, i) => `상대 ${i + 1} 통과 ${pct(s.passed, s.entered)}`))
  }
  row('압박 작전, 부활 없이', ...PRESS_LEVELS.map((level) => {
    const press = results[`runpress:${level}`] as RunTally
    return `난이도 ${level} ${pct(press.won, press.count)}`
  }))
  console.log(`\n${((performance.now() - started) / 1000).toFixed(0)}초`)
} else if (parentPort) {
  parentPort.on('message', (name: string | null) => {
    if (name === null) return parentPort!.close()
    parentPort!.postMessage([name, JOBS[name]!()])
  })
}
