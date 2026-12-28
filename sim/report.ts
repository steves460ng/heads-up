/** 실험 결과를 표로 적는다. */
import { BASE_LEVEL, isActive, MAX_LEVEL, OPPONENTS, SKILLS, STAGES, type SkillId } from '../src/core/config.ts'
import type { DuelTally } from './duel.ts'
import type { RunTally } from './fullRun.ts'
import { BATTLES, IS_RUNS_ONLY, LEVEL_RUNS, PRESSURE_LEVELS, SEED, SKILL_BATTLES, type ResultReader } from './jobs.ts'
import { PLAN_NAMES } from './plans.ts'

/** 95% 신뢰 구간의 폭을 어림하는 수. 승률이 절반일 때 가장 넓어 그때를 기준으로 삼는다 */
const ERROR_SCALE = 98

const formatPercent = (part: number, whole: number) => `${((part / whole) * 100).toFixed(1)}%`
const formatError = (count: number) => `±${(ERROR_SCALE / Math.sqrt(count)).toFixed(1)}%p`
const formatRoundsPerBattle = ({ rounds, battles }: DuelTally) => (rounds / battles).toFixed(1)
const formatWinRate = ({ wins, battles }: DuelTally) => formatPercent(wins, battles)
const formatRunRate = ({ won, count }: RunTally) => formatPercent(won, count)
const printRow = (label: string, ...cells: string[]) => console.log(`  ${label}  ${cells.join('  ')}`)

/** 모든 표를 차례로 적는다 */
export function printReport(results: ResultReader) {
  console.log(`전투 ${BATTLES}번씩, 시드 ${SEED}. 승률의 95% 오차는 약 ${formatError(BATTLES)}\n`)
  if (!IS_RUNS_ONLY) {
    printBasics(results)
    printSkills(results)
    printFoes(results)
  }
  printRuns(results)
  printLevels(results)
}

/** 스킬도 성격 차이도 없는 전투의 흐름 */
function printBasics(results: ResultReader) {
  const base = results.getSkillDuel(null)
  console.log('[체력 50 대 50, 같은 성격, 스킬 없음]')
  printRow('평균 라운드 수', formatRoundsPerBattle(base))
  printRow('후퇴로 끝난 라운드', formatPercent(base.folds, base.rounds))
  printRow('비긴 라운드', formatPercent(base.ties, base.rounds))
}

/** 스킬 하나만 들었을 때의 승률 */
function printSkills(results: ResultReader) {
  const error = formatError(SKILL_BATTLES)
  console.log(`\n[스킬별 승률, 체력 50 대 50, 같은 성격, ${SKILL_BATTLES}번씩, 오차 약 ${error}]`)
  printRow('스킬 없음   ', formatWinRate(results.getSkillDuel(null)))
  for (const skill of SKILLS) {
    const tally = results.getSkillDuel(skill)
    const cells = [formatWinRate(tally), `라운드 ${formatRoundsPerBattle(tally)}`]
    printRow(skill.padEnd(12), ...cells, ...listSkillUseCells(skill, tally))
  }
}

/** 직접 쓰는 스킬은 얼마나 썼는지, 들킬 수 있는 스킬은 얼마나 들켰는지도 적는다 */
function listSkillUseCells(skill: SkillId, { skillUses, rounds, caught }: DuelTally): string[] {
  const cells: string[] = []
  if (isActive(skill)) cells.push(`사용 ${formatPercent(skillUses, rounds)}`)
  if (skill === 'addCard') cells.push(`사용 중 발각 ${formatPercent(caught, skillUses)}`)
  return cells
}

/** 상대의 성격마다 작전별 승률과 상대의 버릇 */
function printFoes(results: ResultReader) {
  const formatHeat = ({ rounds, heat }: DuelTally['weak']) => (rounds ? (heat / rounds).toFixed(1) : '-').padStart(8)
  const headings = PLAN_NAMES.map((plan) => plan.padStart(8))
  console.log('\n[성격별 플레이어 승률, 체력 50 대 50, 스킬 없음. 열은 플레이어의 작전]')
  printRow(''.padEnd(9), ...headings, '| 상대 후퇴', '약한 패 투지', '강한 패 투지')
  for (const foe of OPPONENTS) {
    const { foeFolds, rounds, weak, strong } = results.getFoeDuel(foe, 'neutral')
    const winRates = PLAN_NAMES.map((plan) => formatWinRate(results.getFoeDuel(foe, plan)).padStart(8))
    const foldRate = `| ${formatPercent(foeFolds, rounds).padStart(6)}`
    printRow(foe.padEnd(9), ...winRates, foldRate, formatHeat(weak), formatHeat(strong))
  }
}

const listStageCells = ({ stages }: RunTally) =>
  stages.map(({ passed, entered }, index) => `상대 ${index + 1} 통과 ${formatPercent(passed, entered)}`)

/** 기준 난이도의 런 */
function printRuns(results: ResultReader) {
  const plain = results.getRuns(BASE_LEVEL, false)
  const revived = results.getRuns(BASE_LEVEL, true)
  const listCommonCells = (tally: RunTally) => [
    `성공 ${formatRunRate(tally)}`,
    `런당 라운드 ${(tally.rounds / tally.count).toFixed(1)}`,
  ]
  const foeCount = STAGES.length
  console.log(`\n[런, 난이도 ${BASE_LEVEL}, 상대 ${foeCount}명, 스킬은 무작위로 고름, 오차 약 ${formatError(BATTLES)}]`)
  printRow('부활 없이', ...listCommonCells(plain), ...listStageCells(plain))
  printRow('부활 1회', ...listCommonCells(revived), `부활 사용 ${formatPercent(revived.revived, revived.count)}`)

  const firstSkills = Object.entries(plain.firstSkills)
  printRow('첫 스킬별 성공', ...firstSkills.map(([skill, { won, runs }]) => `${skill} ${formatPercent(won, runs)}`))
  const metFoes = OPPONENTS.filter((foe) => plain.foes[foe])
  const formatLoss = ({ lost, met }: { lost: number; met: number }) => formatPercent(lost, met)
  printRow('상대별 패배', ...metFoes.map((foe) => `${foe} ${formatLoss(plain.foes[foe]!)}`))
}

/** 난이도마다의 런 성공률 */
function printLevels(results: ResultReader) {
  const error = formatError(LEVEL_RUNS)
  console.log(`\n[난이도별 런 성공률. 기준(${BASE_LEVEL})이 아니면 ${LEVEL_RUNS}번씩, 오차 약 ${error}]`)
  for (let level = 1; level <= MAX_LEVEL; level++) {
    const plain = results.getRuns(level, false)
    const revived = results.getRuns(level, true)
    const cells = [`부활 없이 ${formatRunRate(plain)}`, `부활 1회 ${formatRunRate(revived)}`]
    printRow(`난이도 ${level}`, ...cells, ...listStageCells(plain))
  }
  const pressure = PRESSURE_LEVELS.map((level) => `난이도 ${level} ${formatRunRate(results.getPressureRuns(level))}`)
  printRow('압박 작전, 부활 없이', ...pressure)
}
