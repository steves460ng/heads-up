/** 두 성격이 같은 체력으로 전투 하나씩을 되풀이해 승률과 라운드의 흐름을 잰다. */
import {
  act,
  isBattleOver,
  startBattle,
  startNextRound,
  takeTurns,
  type Battle,
  type RoundResult,
} from '../src/core/battle.ts'
import { BASE_LEVEL, CONFIG, OPPONENTS, type Personality, type SkillId } from '../src/core/config.ts'
import { getScorePower, scoreHand } from '../src/core/hand.ts'
import { makeRng, type Rng } from '../src/core/rng.ts'
import { choosePlayerAction, useSkillIfWorth } from './player.ts'

/** 불태운 투지의 평균을 내기 위한 합 */
interface HeatSum {
  rounds: number
  heat: number
}
export interface DuelTally {
  battles: number
  wins: number
  rounds: number
  folds: number
  foeFolds: number
  ties: number
  caught: number
  skillUses: number
  /** 상대가 끝까지 간 라운드에서 불태운 투지. 약한 패(원 페어 이하)와 강한 패로 나눈다 */
  weak: HeatSum
  strong: HeatSum
}

const EVEN_HP = { player: 50, ai: 50 }

const makeTally = (battles: number): DuelTally => ({
  battles,
  wins: 0,
  rounds: 0,
  folds: 0,
  foeFolds: 0,
  ties: 0,
  caught: 0,
  skillUses: 0,
  weak: { rounds: 0, heat: 0 },
  strong: { rounds: 0, heat: 0 },
})

/** 결과가 나올 때까지 한 라운드를 진행한다. */
export function playRound(start: Battle, mine: Personality, foe: Personality, rng: Rng) {
  let battle = start
  let hasUsedSkill = false
  while (!battle.result) {
    const afterSkill = useSkillIfWorth(battle, rng)
    if (afterSkill !== battle) hasUsedSkill = true
    // 스킬을 쓰다 들키면 라운드가 그 자리에서 끝난다.
    battle = afterSkill.result ? afterSkill : act(afterSkill, choosePlayerAction(afterSkill, mine, rng.nextSeed()), foe)
  }
  return { battle, hasUsedSkill }
}

/** 체력 50 대 50으로 되풀이해 싸운다 */
export function runDuels(
  mine: Personality,
  foe: Personality,
  skills: readonly SkillId[],
  seed: number,
  battles: number,
): DuelTally {
  const rng = makeRng(seed)
  const tally = makeTally(battles)
  for (let index = 0; index < battles; index++) {
    let battle = startEvenBattle(skills, foe, rng)
    for (;;) {
      const played = playRound(battle, mine, foe, rng)
      battle = played.battle
      if (played.hasUsedSkill) tally.skillUses++
      countRound(tally, battle)
      if (isBattleOver(battle)) break
      battle = startNextRound(battle, foe)
    }
    if (battle.hp.ai === 0) tally.wins++
  }
  return tally
}

/** 양쪽 체력이 같은 전투. 첫 라운드의 선공은 반반이다 */
function startEvenBattle(skills: readonly SkillId[], foe: Personality, rng: Rng): Battle {
  const battle = startBattle({
    opponent: OPPONENTS[0]!,
    level: BASE_LEVEL,
    skills,
    hp: EVEN_HP,
    maxHp: EVEN_HP,
    energy: CONFIG.energy.start,
    firstAddSafe: false,
    canSurvive: skills.includes('surviveOnce'),
    seed: rng.nextSeed(),
  })
  return takeTurns(battle, rng.rollPercent(50) ? 'player' : 'ai', foe)
}

/** 상대가 물러난 라운드인지 */
const hasFoeFolded = (result: RoundResult) =>
  result.kind === 'bothFold' || (result.kind === 'fold' && result.loser === 'ai')

/** 끝난 라운드를 센다 */
function countRound(tally: DuelTally, battle: Battle) {
  const result = battle.result!
  tally.rounds++
  if (result.kind === 'fold' || result.kind === 'bothFold') tally.folds++
  if (hasFoeFolded(result)) tally.foeFolds++
  if (result.kind === 'tie') tally.ties++
  if (result.kind === 'caught') tally.caught++
  if (result.kind !== 'showdown') return

  const power = getScorePower(scoreHand([...battle.hands.ai, ...battle.board]))
  const group = power <= CONFIG.handPower.onePair ? tally.weak : tally.strong
  group.rounds++
  group.heat += battle.heat.ai
}
