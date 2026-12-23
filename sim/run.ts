/**
 * AI끼리 싸우게 해 균형을 본다. 사용법: npm run sim -- [전투 수] [시드]
 * 서로 독립인 실험을 CPU 수만큼 나눠 돌린다. 시드가 실험마다 정해져 있어 순서와 상관없이 결과가 같다.
 */
import { availableParallelism } from 'node:os'
import { isMainThread, parentPort, Worker } from 'node:worker_threads'
import { act, isBattleOver, nextRound, startBattle, type Battle } from '../src/core/battle.ts'
import { CONFIG, OPPONENTS, SKILLS, type Personality, type SkillId } from '../src/core/config.ts'
import { makeRng, type Rng } from '../src/core/rng.ts'
import { canBuy, newDaily, skillForSale, step, type Game } from '../src/core/run.ts'
import { maybeUseSkill, playerAction } from './player.ts'

const BATTLES = Number(process.argv[2] ?? 1000)
const SEED = Number(process.argv[3] ?? 1)

const NEUTRAL: Personality = { bluff: 20, aggression: 50, retreatAt: 100 }
const HONEST: Personality = { ...NEUTRAL, bluff: 0 }
const BLUFFER: Personality = { ...NEUTRAL, bluff: 35 }

interface Tally {
  battles: number
  wins: number
  rounds: number
  folds: number
  ties: number
  caught: number
  skillUses: number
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

function duel(me: Personality, foe: Personality, skills: readonly SkillId[], seed: number, hp = { player: 50, ai: 50 }): Tally {
  const rng = makeRng(seed)
  const t: Tally = { battles: BATTLES, wins: 0, rounds: 0, folds: 0, ties: 0, caught: 0, skillUses: 0 }
  for (let i = 0; i < BATTLES; i++) {
    let b = startBattle({
      opponent: OPPONENTS[0]!, skills, hp, maxHp: hp, energy: CONFIG.energy.start, firstAddSafe: false, seed: rng.seed(),
    })
    for (;;) {
      const played = playRound(b, me, foe, rng)
      b = played.battle
      t.rounds++
      if (played.used) t.skillUses++
      const kind = b.result!.kind
      if (kind === 'fold' || kind === 'bothFold') t.folds++
      if (kind === 'tie') t.ties++
      if (kind === 'caught') t.caught++
      if (isBattleOver(b)) break
      b = nextRound(b)
    }
    if (b.hp.ai === 0) t.wins++
  }
  return t
}

const pct = (part: number, whole: number) => `${((part / whole) * 100).toFixed(1)}%`
const avg = (t: Tally) => (t.rounds / t.battles).toFixed(1)
const row = (label: string, ...cells: string[]) => console.log(`  ${label}  ${cells.join('  ')}`)

function fullRuns(first: SkillId, useRevive: boolean, seed: number) {
  const rng = makeRng(seed)
  const today = 'sim'
  const count = Math.ceil(BATTLES / 3)
  let won = 0
  let passedFirst = 0
  let rounds = 0
  for (let i = 0; i < count; i++) {
    const other = SKILLS.filter((s) => s !== first)[rng.int(2)]!
    let g: Game = step({ run: null, daily: newDaily(today) }, { type: 'newRun', seed: rng.seed() }, today)
    while (g.run!.phase !== 'result') {
      const run = g.run!
      switch (run.phase) {
        case 'pickSkill':
          g = step(g, { type: 'pickSkill', skill: run.opponentIndex === 0 ? first : other }, today)
          break
        case 'exchange':
          // 체력이 넉넉할 때만 남은 스킬을 산다.
          if (run.hp >= 45 && skillForSale(run) && canBuy(run, 'skill')) g = step(g, { type: 'buy', item: 'skill' }, today)
          g = step(g, { type: 'leaveExchange' }, today)
          break
        case 'revive':
          g = step(g, { type: useRevive ? 'revive' : 'giveUp' }, today)
          break
        default: {
          const b = run.battle!
          const { battle } = playRound(b, NEUTRAL, CONFIG.opponents[b.opponent].personality, rng)
          rounds++
          g = step({ ...g, run: { ...run, battle } }, { type: 'continue' }, today)
        }
      }
    }
    if (g.run!.won) won++
    if (g.run!.opponentIndex > 0) passedFirst++
  }
  return { count, won, passedFirst, rounds }
}

/** 실험 목록. 이름으로 불러 worker에서 돌린다. */
const JOBS: Record<string, () => unknown> = {
  base: () => duel(NEUTRAL, NEUTRAL, [], SEED),
  bluffAsPlayer: () => duel(BLUFFER, HONEST, [], SEED + 1),
  bluffAsAi: () => duel(HONEST, BLUFFER, [], SEED + 2),
  ...Object.fromEntries(
    SKILLS.flatMap((skill, i) => [
      [`skill:${skill}`, () => duel(NEUTRAL, NEUTRAL, [skill], SEED + 10 + i)],
      [`run:${skill}`, () => fullRuns(skill, false, SEED + 20 + i)],
      [`revive:${skill}`, () => fullRuns(skill, true, SEED + 30 + i)],
    ]),
  ),
}

async function runAll(): Promise<Record<string, unknown>> {
  const queue = Object.keys(JOBS)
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

if (isMainThread) {
  const started = performance.now()
  const results = await runAll()
  const tally = (name: string) => results[name] as Tally
  const runs = (name: string) => results[name] as ReturnType<typeof fullRuns>

  console.log(`전투 ${BATTLES}번씩, 시드 ${SEED}. 승률의 95% 오차는 약 ±${(98 / Math.sqrt(BATTLES)).toFixed(1)}%p\n`)

  console.log('[체력 50 대 50, 같은 성격, 스킬 없음]')
  const base = tally('base')
  row('평균 라운드 수', avg(base))
  row('후퇴로 끝난 라운드', pct(base.folds, base.rounds))
  row('비긴 라운드', pct(base.ties, base.rounds))

  console.log('\n[블러프, 체력 50 대 50, 스킬 없음]')
  const blufferWins = tally('bluffAsPlayer').wins + BATTLES - tally('bluffAsAi').wins
  row('블러프를 하는 쪽', pct(blufferWins, BATTLES * 2))
  row('안 하는 쪽      ', pct(BATTLES * 2 - blufferWins, BATTLES * 2))

  console.log('\n[스킬별 승률, 체력 50 대 50, 같은 성격]')
  row('스킬 없음 ', pct(base.wins, base.battles))
  for (const skill of SKILLS) {
    const t = tally(`skill:${skill}`)
    row(skill.padEnd(10), pct(t.wins, t.battles), `라운드 ${avg(t)}`, `사용 ${pct(t.skillUses, t.rounds)}`,
      ...(skill === 'addCard' ? [`사용 중 발각 ${pct(t.caught, t.skillUses)}`] : []))
  }

  const runCount = Math.ceil(BATTLES / 3)
  console.log(`\n[런 성공률, 실제 상대와 규칙, ${runCount}번씩, 오차 약 ±${(98 / Math.sqrt(runCount)).toFixed(1)}%p]`)
  for (const skill of SKILLS) {
    const no = runs(`run:${skill}`)
    const yes = runs(`revive:${skill}`)
    row(`첫 스킬 ${skill.padEnd(10)}`, `부활 없이 ${pct(no.won, no.count)}`, `부활 1회 ${pct(yes.won, yes.count)}`,
      `상대 1 통과 ${pct(no.passedFirst, no.count)}`, `런당 라운드 ${(no.rounds / no.count).toFixed(1)}`)
  }
  console.log(`\n${((performance.now() - started) / 1000).toFixed(0)}초`)
} else {
  parentPort!.on('message', (name: string | null) => {
    if (name === null) return parentPort!.close()
    parentPort!.postMessage([name, JOBS[name]!()])
  })
}
