/**
 * 선후공 시험판에서 선공과 후공의 차이를 잰다. 사용법: node sim/turns.ts [판 수] [작전 이름]
 * 한 판은 같은 상대와 8라운드다. 라운드마다 체력을 채워 자리의 차이만 남기고, 상대의 기억은 이어 간다.
 */
import { act, nextRound, startBattle, takeTurns } from '../src/core/battle.ts'
import { BASE_LEVEL, CONFIG, OPPONENTS, PERSONALITIES, type Personality } from '../src/core/config.ts'
import { makeRng } from '../src/core/rng.ts'
import { playerAction } from './player.ts'

const GAMES = Number(process.argv[2] ?? 2000)
const ONLY = process.argv[3]
const ROUNDS = 8
let SEED = 7
/** node sim/turns.ts 2000 all weight=1000 처럼 실험하는 동안만 읽기 수치를 바꾼다. */
for (const arg of process.argv.slice(4)) {
  const [key, value] = arg.split('=')
  if (key === 'seed') SEED = Number(value)
  else Object.assign(CONFIG.ai.tell, { [key!]: Number(value) })
}
const NEUTRAL: Personality = { bluff: 20, aggression: 50, retreatAt: 100, fear: 18 }
const PLANS: Record<string, Personality> = {
  neutral: NEUTRAL,
  bluff: { ...NEUTRAL, bluff: 70 },
  honest: { ...NEUTRAL, bluff: 0 },
  attack: { ...NEUTRAL, aggression: 80 },
  careful: { ...NEUTRAL, aggression: 30, retreatAt: 70 },
  pressure: { bluff: 95, aggression: 95, retreatAt: 60, fear: 40 },
  stubborn: { ...NEUTRAL, bluff: 0, retreatAt: 170 },
}

/** 라운드마다의 순이익(준 피해 - 받은 피해) */
function measure(me: Personality, foe: Personality, seed: number) {
  const rng = makeRng(seed)
  const hp = { player: 50, ai: 50 }
  const seats = { player: { n: 0, sum: 0, squares: 0, foeFolds: 0, folds: 0, late: 0 }, ai: { n: 0, sum: 0, squares: 0, foeFolds: 0, folds: 0, late: 0 } }
  for (let game = 0; game < GAMES; game++) {
    let b = takeTurns(startBattle({
      opponent: 'fickle', level: BASE_LEVEL, skills: [], hp, maxHp: hp, energy: 2, firstAddSafe: false, canSurvive: false, seed: rng.seed(),
    }), game % 2 ? 'player' : 'ai', foe)
    for (let round = 0; round < ROUNDS; round++) {
      while (!b.result) b = act(b, playerAction(b, me, rng.seed()), foe)
      const r = b.result
      const t = seats[b.first!]
      const gain = r.kind === 'fold' ? (r.loser === 'ai' ? r.damage : -r.damage)
        : r.kind === 'showdown' ? (r.winner === 'player' ? r.damage : -r.damage) : 0
      if (r.kind === 'fold') t[r.loser === 'ai' ? 'foeFolds' : 'folds']++
      t.n++
      t.sum += gain
      t.squares += gain * gain
      if (round >= ROUNDS / 2) t.late += gain
      b = nextRound({ ...b, hp }, foe)
    }
  }
  return seats
}

const pct = (n: number, all: number) => `${((n / all) * 100).toFixed(0)}%`.padStart(4)
function line(name: string, me: Personality, foe: Personality) {
  const seats = measure(me, foe, SEED)
  const cells = (['player', 'ai'] as const).map((seat) => {
    const t = seats[seat]
    const mean = t.sum / t.n
    const error = 1.96 * Math.sqrt((t.squares / t.n - mean * mean) / t.n)
    return `${seat === 'player' ? '선공' : '후공'} ${mean.toFixed(2).padStart(5)} ±${error.toFixed(2)} (뒤 4라운드 ${(t.late / (t.n / 2)).toFixed(2).padStart(5)}) 후퇴 나${pct(t.folds, t.n)} 상대${pct(t.foeFolds, t.n)}`
  })
  console.log(`  ${name.padEnd(9)} ${cells.join(' | ')}`)
}

if (ONLY === 'plans') {
  // node sim/turns.ts 400 plans seed=8: 상대마다 어느 작전이 가장 잘 통하는지. 두 자리를 합친 라운드당 순이익이다.
  const names = ['neutral', 'bluff', 'honest', 'stubborn', 'pressure', 'careful']
  console.log(''.padEnd(9), ...names.map((name) => name.padStart(8)), ' 가장 좋은 작전')
  for (const foe of OPPONENTS) {
    const gains = names.map((name) => {
      const { player, ai } = measure(PLANS[name]!, PERSONALITIES[foe], SEED)
      return (player.sum + ai.sum) / (player.n + ai.n)
    })
    console.log(foe.padEnd(9), ...gains.map((gain) => gain.toFixed(2).padStart(8)), ` ${names[gains.indexOf(Math.max(...gains))]}`)
  }
} else {
  console.log(`[보통 상대, ${JSON.stringify(CONFIG.ai.tell)}]`)
  for (const [name, plan] of Object.entries(PLANS)) if (!ONLY || ONLY === 'all' || ONLY === name) line(name, plan, NEUTRAL)
}
