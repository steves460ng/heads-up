/** 옛 버전의 저장을 지금 모양으로 옮긴다. 하던 런과 기록이 끊기지 않게 한다. */
import { BASE_LEVEL, CONFIG, STAGES } from './config.ts'
import { makeRecords } from './records.ts'
import { makeNoUses } from './run.ts'
import { isObject, type UnknownRecord } from './saveCheck.ts'

/** 버전 2에는 난이도가 없었다. 그때의 수치가 기준 난이도와 같으므로 하던 런은 기준 난이도로 잇는다. */
function addLevel(raw: UnknownRecord): UnknownRecord {
  const { run } = raw
  if (!isObject(run)) return { ...raw, version: 3, cleared: 0 }
  const battle = isObject(run.battle) ? { ...run.battle, level: BASE_LEVEL } : run.battle
  return {
    ...raw,
    version: 3,
    cleared: run.won === true ? BASE_LEVEL : 0,
    run: { ...run, level: BASE_LEVEL, battle },
  }
}

/** 버전 3에는 테마 선택이 없었다. 기본 테마로 잇는다. */
const addTheme = (raw: UnknownRecord): UnknownRecord => ({
  ...raw,
  version: 4,
  settings: isObject(raw.settings) ? { ...raw.settings, theme: null } : raw.settings,
})

/** 버전 4에는 가운데 카드가 나오기 전의 선택, 기록, 소리 설정이 없었다. 하던 라운드는 공개된 카드 그대로 잇는다. */
function addFirstChoice(raw: UnknownRecord): UnknownRecord {
  const { run, settings } = raw
  return {
    ...raw,
    version: 5,
    records: makeRecords(),
    settings: isObject(settings) ? { ...settings, sound: true } : settings,
    run: isObject(run) ? { ...run, battle: shiftStreet(run.battle) } : run,
  }
}

/** 앞에 선택이 하나 늘어난 만큼 차례를 뒤로 민다 */
function shiftStreet(battle: unknown): unknown {
  if (!isObject(battle) || typeof battle.street !== 'number') return battle
  return { ...battle, street: battle.street + 1 }
}

/** 버전 5에서는 부활 횟수가 정해져 있었다. 그 횟수가 기본값이다. */
const addRevives = (raw: UnknownRecord): UnknownRecord => ({ ...raw, version: 6, revives: CONFIG.revive.default })

/** 상대가 3명이던 때의 상대 수 */
const OLD_FOE_COUNT = 3

/**
 * 버전 6까지는 상대가 3명이었다. 하던 런은 같은 상대와 이어지도록 1, 2, 3번째를 1, 3, 5번째로 옮기고 사이를 채운다.
 * 최소 라운드 기록은 상대가 늘어 견줄 수 없으므로 비운다.
 */
function addFoes(raw: UnknownRecord): UnknownRecord {
  const { run, records } = raw
  const hasOldFoes = isObject(run) && Array.isArray(run.foes) && run.foes.length === OLD_FOE_COUNT
  return {
    ...raw,
    version: 7,
    records: clearFewestRounds(records),
    run: hasOldFoes ? stretchRun(run, run.foes as unknown[]) : run,
  }
}

/** 난이도마다의 최소 라운드 기록만 비운다 */
function clearFewestRounds(records: unknown): unknown {
  if (!isObject(records) || !Array.isArray(records.levels)) return records
  const levels = records.levels.map((level) => (isObject(level) ? { ...level, fewestRounds: null } : level))
  return { ...records, levels }
}

/** 3명이던 상대를 5명으로 늘린다 */
function stretchRun(run: UnknownRecord, [first, second, last]: unknown[]): UnknownRecord | null {
  // 끝난 런은 이어 할 것이 없다.
  if (run.phase === 'result') return null
  const pickOther = (stage: number, met: unknown) => {
    const left = STAGES[stage]!.pool.filter((who) => who !== met)
    return left[Number(run.rng) % left.length]
  }
  return {
    ...run,
    stage: Number(run.stage) * 2,
    foes: [first, pickOther(1, first), second, pickOther(3, second), last],
    stats: Number(run.stage) > 0 ? stretchRounds(run.stats) : run.stats,
  }
}

/** 건너뛴 상대의 몫을 어림해 더한다. 그러지 않으면 깰 수 없는 최소 라운드 기록이 남는다. */
function stretchRounds(stats: unknown): unknown {
  if (!isObject(stats)) return stats
  return { ...stats, rounds: Math.ceil((Number(stats.rounds) * STAGES.length) / OLD_FOE_COUNT) }
}

/** 버전 7에는 직접 쓰는 스킬이 3개였다. 새 스킬을 쓴 횟수를 0으로 채운다. */
function addSkills(raw: UnknownRecord): UnknownRecord {
  const { run } = raw
  if (!isObject(run) || !isObject(run.stats) || !isObject(run.stats.uses)) return { ...raw, version: 8 }
  const uses = { ...makeNoUses(), ...run.stats.uses }
  return { ...raw, version: 8, run: { ...run, stats: { ...run.stats, uses } } }
}

/** 진 쪽 투지의 절반만 더하던 때의 이름을 바꾼다. 결과 화면에서 저장한 런도 이어진다. */
function renameLoserHeat(raw: UnknownRecord): UnknownRecord {
  const { run } = raw
  const battle = isObject(run) && isObject(run.battle) ? run.battle : null
  const result = battle && isObject(battle.result) ? battle.result : null
  if (!result || !isObject(result.parts) || !('loserHeatHalf' in result.parts)) return raw
  const { loserHeatHalf, ...parts } = result.parts
  const renamed = { ...result, parts: { ...parts, loserHeat: loserHeatHalf } }
  return { ...raw, run: { ...(run as UnknownRecord), battle: { ...battle, result: renamed } } }
}

/** 동시에 고르던 때 저장한 전투는 하던 라운드부터 플레이어가 선공이 되어 이어진다. */
function addFirst(raw: UnknownRecord): UnknownRecord {
  const { run } = raw
  if (!isObject(run) || !isObject(run.battle) || run.battle.first !== undefined) return raw
  return { ...raw, run: { ...run, battle: { ...run.battle, first: 'player', opened: null } } }
}

/** 한 버전을 다음 버전으로 옮기는 함수. 열쇠는 옮기기 전의 버전이다 */
const UPGRADES: Record<number, (raw: UnknownRecord) => UnknownRecord> = {
  2: addLevel,
  3: addTheme,
  4: addFirstChoice,
  5: addRevives,
  6: addFoes,
  7: addSkills,
}

/** 옛 저장을 지금 모양까지 차례로 옮긴다. 모르는 버전은 그대로 둔다 */
export function upgradeSave(raw: UnknownRecord): UnknownRecord {
  let upgraded = raw
  while (typeof upgraded.version === 'number' && Object.hasOwn(UPGRADES, upgraded.version)) {
    upgraded = UPGRADES[upgraded.version]!(upgraded)
  }
  return addFirst(renameLoserHeat(upgraded))
}
