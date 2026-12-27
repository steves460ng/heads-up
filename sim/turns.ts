/**
 * 선후공 시험판에서 선공과 후공의 차이를 잰다. 사용법: node sim/turns.ts [라운드 수] [선공 투지 보상] [읽기 세기]
 * 라운드마다 체력을 새로 채우고 스킬 없이 싸우므로 자리의 차이만 남는다.
 */
import { act, startBattle, takeTurns, type Side } from '../src/core/battle.ts'
import { BASE_LEVEL, CONFIG, type Personality } from '../src/core/config.ts'
import { makeRng } from '../src/core/rng.ts'
import { playerAction } from './player.ts'

const ROUNDS = Number(process.argv[2] ?? 20000)
/** 실험하는 동안만 수치를 바꾼다. */
Object.assign(CONFIG.lead, { heat: Number(process.argv[3] ?? CONFIG.lead.heat) })
Object.assign(CONFIG.ai, { readWeight: Number(process.argv[4] ?? CONFIG.ai.readWeight) })
const NEUTRAL: Personality = { bluff: 20, aggression: 50, retreatAt: 100, fear: 18 }

/** player가 me의 성격으로 seat에 앉았을 때 라운드마다의 순이익(준 피해 - 받은 피해) */
function measure(me: Personality, seat: Side, seed: number) {
  const rng = makeRng(seed)
  const hp = { player: 50, ai: 50 }
  let sum = 0, squares = 0, wins = 0, myFolds = 0, foeFolds = 0
  for (let i = 0; i < ROUNDS; i++) {
    let b = takeTurns(startBattle({
      opponent: 'fickle', level: BASE_LEVEL, skills: [], hp, maxHp: hp, energy: 2, firstAddSafe: false, canSurvive: false, seed: rng.seed(),
    }), seat, NEUTRAL)
    while (!b.result) b = act(b, playerAction(b, me, rng.seed()), NEUTRAL)
    const r = b.result
    let gain = 0
    if (r.kind === 'fold') {
      gain = r.loser === 'ai' ? r.damage : -r.damage
      if (r.loser === 'ai') foeFolds++
      else myFolds++
    } else if (r.kind === 'showdown') gain = r.winner === 'player' ? r.damage : -r.damage
    if (gain > 0) wins++
    sum += gain
    squares += gain * gain
  }
  const mean = sum / ROUNDS
  return { mean, error: 1.96 * Math.sqrt((squares / ROUNDS - mean * mean) / ROUNDS), wins, myFolds, foeFolds }
}

const styles: Record<string, Personality> = {
  neutral: NEUTRAL,
  bluff: { ...NEUTRAL, bluff: 70 },
  honest: { ...NEUTRAL, bluff: 0 },
  attack: { ...NEUTRAL, aggression: 80 },
  careful: { ...NEUTRAL, aggression: 30, retreatAt: 70 },
  pressure: { bluff: 95, aggression: 95, retreatAt: 60, fear: 40 },
  stubborn: { ...NEUTRAL, bluff: 0, retreatAt: 170 },
}
const pct = (n: number) => `${((n / ROUNDS) * 100).toFixed(1)}%`
console.log(`라운드 ${ROUNDS}번씩, 선공 투지 +${CONFIG.lead.heat}, 읽기 ${CONFIG.ai.readWeight}. 상대는 늘 neutral`)
for (const [name, style] of Object.entries(styles)) {
  const cells = (['player', 'ai'] as const).map((seat) => {
    const t = measure(style, seat, 7)
    return `${seat === 'player' ? '선공' : '후공'} ${t.mean.toFixed(2).padStart(5)} ±${t.error.toFixed(2)} 이김 ${pct(t.wins)} 후퇴 ${pct(t.myFolds)}/상대 ${pct(t.foeFolds)}`
  })
  console.log(`  ${name.padEnd(9)} ${cells.join('  |  ')}`)
}
