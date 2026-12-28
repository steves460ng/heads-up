/**
 * 선공과 후공의 차이를 잰다. 사용법: node sim/turns.ts [판 수] [작전 이름] [이름=값 ...]
 * 한 판은 같은 상대와 8라운드다. 라운드마다 체력을 채워 자리의 차이만 남기고, 상대의 기억은 이어 간다.
 *
 * node sim/turns.ts 400 plans seed=8: 상대마다 어느 작전이 가장 잘 통하는지 본다.
 * node sim/turns.ts 2000 all weight=1000: 실험하는 동안만 CONFIG.ai.tell의 읽기 수치를 바꾼다.
 */
import { act, startBattle, startNextRound, takeTurns, type Battle, type Side } from '../src/core/battle.ts'
import { BASE_LEVEL, CONFIG, OPPONENTS, PERSONALITIES, type Personality } from '../src/core/config.ts'
import { makeRng } from '../src/core/rng.ts'
import { PLANS as BASIC_PLANS } from './plans.ts'
import { choosePlayerAction } from './player.ts'

const GAMES = Number(process.argv[2] ?? 2000)
const CHOSEN_PLAN = process.argv[3]
const ROUNDS = 8
const DEFAULT_SEED = 7
const EVEN_HP = { player: 50, ai: 50 }
/** 평균의 95% 신뢰 구간을 내는 표준 오차의 배수 */
const ERROR_SCALE = 1.96

const { neutral } = BASIC_PLANS
const PLANS: Record<string, Personality> = {
  neutral,
  bluff: BASIC_PLANS.bluff,
  honest: BASIC_PLANS.honest,
  attack: { ...neutral, aggression: 80 },
  careful: { ...neutral, aggression: 30, retreatAt: 70 },
  pressure: BASIC_PLANS.pressure,
  stubborn: BASIC_PLANS.stubborn,
}
/** 상대마다 견주어 볼 작전. 앞의 것부터 표에 놓인다 */
const COMPARED_PLANS = ['neutral', 'bluff', 'honest', 'stubborn', 'pressure', 'careful']

/** 한 자리에서 얻은 순이익(준 피해 - 받은 피해)과 후퇴 */
interface SeatTally {
  rounds: number
  gain: number
  squaredGain: number
  /** 상대가 버릇을 익힌 뒤인 뒤쪽 절반의 순이익 */
  lateGain: number
  folds: number
  foeFolds: number
}
/** 선공인 쪽에 따라 나눈다. player면 내가 선공이다 */
type Seats = Record<Side, SeatTally>

const makeSeatTally = (): SeatTally => ({ rounds: 0, gain: 0, squaredGain: 0, lateGain: 0, folds: 0, foeFolds: 0 })

/** 이름=값으로 준 것을 적용하고 시드를 돌려준다 */
function applyOptions(options: readonly string[]): number {
  let seed = DEFAULT_SEED
  for (const option of options) {
    const [name, value] = option.split('=')
    if (name === 'seed') seed = Number(value)
    else Object.assign(CONFIG.ai.tell, { [name!]: Number(value) })
  }
  return seed
}

/** 두 성격이 GAMES판을 두고 자리마다의 순이익을 잰다 */
function measureSeats(mine: Personality, foe: Personality, seed: number): Seats {
  const rng = makeRng(seed)
  const seats: Seats = { player: makeSeatTally(), ai: makeSeatTally() }
  for (let game = 0; game < GAMES; game++) {
    let battle = startMeasuredBattle(rng.nextSeed(), game % 2 ? 'player' : 'ai', foe)
    for (let round = 0; round < ROUNDS; round++) {
      while (!battle.result) battle = act(battle, choosePlayerAction(battle, mine, rng.nextSeed()), foe)
      countRound(seats[battle.first!], battle, round >= ROUNDS / 2)
      battle = startNextRound({ ...battle, hp: EVEN_HP }, foe)
    }
  }
  return seats
}

/** 스킬 없이 체력이 같은 전투 */
function startMeasuredBattle(seed: number, first: Side, foe: Personality): Battle {
  const battle = startBattle({
    opponent: 'fickle',
    level: BASE_LEVEL,
    skills: [],
    hp: EVEN_HP,
    maxHp: EVEN_HP,
    energy: 2,
    firstAddSafe: false,
    canSurvive: false,
    seed,
  })
  return takeTurns(battle, first, foe)
}

/** 끝난 라운드를 센다 */
function countRound(seat: SeatTally, battle: Battle, isLate: boolean) {
  const gain = computeGain(battle)
  seat.rounds++
  seat.gain += gain
  seat.squaredGain += gain * gain
  if (isLate) seat.lateGain += gain

  const { result } = battle
  if (result?.kind !== 'fold') return
  if (result.loser === 'ai') seat.foeFolds++
  else seat.folds++
}

/** 준 피해는 더하고 받은 피해는 뺀다 */
function computeGain({ result }: Battle): number {
  if (result?.kind === 'fold') return result.loser === 'ai' ? result.damage : -result.damage
  if (result?.kind === 'showdown') return result.winner === 'player' ? result.damage : -result.damage
  return 0
}

/** 한 자리의 평균 순이익과 후퇴율 */
function formatSeat(name: string, seat: SeatTally): string {
  const { rounds } = seat
  const mean = seat.gain / rounds
  const error = ERROR_SCALE * Math.sqrt((seat.squaredGain / rounds - mean * mean) / rounds)
  const lateMean = seat.lateGain / (rounds / 2)
  const formatGain = (gain: number) => gain.toFixed(2).padStart(5)
  const formatPercent = (count: number) => `${((count / rounds) * 100).toFixed(0)}%`.padStart(4)
  return [
    `${name} ${formatGain(mean)} ±${error.toFixed(2)}`,
    `(뒤 4라운드 ${formatGain(lateMean)})`,
    `후퇴 나${formatPercent(seat.folds)} 상대${formatPercent(seat.foeFolds)}`,
  ].join(' ')
}

/** 작전마다 선공일 때와 후공일 때를 견준다 */
function printSeats(seed: number) {
  console.log(`[보통 상대, ${JSON.stringify(CONFIG.ai.tell)}]`)
  const isShown = (name: string) => !CHOSEN_PLAN || CHOSEN_PLAN === 'all' || CHOSEN_PLAN === name
  for (const [name, plan] of Object.entries(PLANS)) {
    if (!isShown(name)) continue
    const seats = measureSeats(plan, neutral, seed)
    console.log(`  ${name.padEnd(9)} ${formatSeat('선공', seats.player)} | ${formatSeat('후공', seats.ai)}`)
  }
}

/** 상대마다 작전별 라운드당 순이익을 적는다. 두 자리를 합친 값이다 */
function printPlans(seed: number) {
  console.log(''.padEnd(9), ...COMPARED_PLANS.map((name) => name.padStart(8)), ' 가장 좋은 작전')
  for (const foe of OPPONENTS) {
    const gains = COMPARED_PLANS.map((name) => {
      const { player, ai } = measureSeats(PLANS[name]!, PERSONALITIES[foe], seed)
      return (player.gain + ai.gain) / (player.rounds + ai.rounds)
    })
    const bestPlan = COMPARED_PLANS[gains.indexOf(Math.max(...gains))]
    console.log(foe.padEnd(9), ...gains.map((gain) => gain.toFixed(2).padStart(8)), ` ${bestPlan}`)
  }
}

const seed = applyOptions(process.argv.slice(4))
if (CHOSEN_PLAN === 'plans') printPlans(seed)
else printSeats(seed)
