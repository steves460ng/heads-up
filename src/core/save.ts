import type { Battle } from './battle.ts'
import { RANKS, SUITS } from './cards.ts'
import {
  ACTIVE_SKILLS, BASE_LEVEL, COMMON_SKILLS, CONFIG, ITEMS, MAX_LEVEL, OPPONENTS, LAST_STREET, SKILLS, SPEEDS, STAGES, type Speed,
} from './config.ts'
import { CATEGORIES } from './hand.ts'
import { newRecords, type Records } from './records.ts'
import { noUses, type Daily, type ReviveLimits, type Run } from './run.ts'

export const SAVE_KEY = 'heads-up'
/** 읽지 못한 저장을 덮어쓰기 전에 그대로 남겨 두는 자리. 마지막 하나만 둔다 */
export const KEPT_KEY = 'heads-up-unread'
/** 저장 형식이 바뀌면 올리고, 이전 버전은 upgrade에서 차례로 옮긴다. 모르는 버전이면 새로 시작한다. */
export const SAVE_VERSION = 8

export const LANGS = ['ko', 'en'] as const
export type Lang = (typeof LANGS)[number]

/** 고를 수 있는 3D의 초당 프레임. null은 화면이 되는 만큼 */
export const FRAME_RATES = [30, 60, null] as const
export type FrameRate = (typeof FRAME_RATES)[number]

export interface Settings {
  /** null이면 브라우저 언어를 따른다 */
  lang: Lang | null
  speed: Speed
  sound: boolean
  /** 고른 테마의 id. 규칙은 이 값을 모른다. null이거나 없는 테마면 화면이 기본 테마를 쓴다 */
  theme: string | null
  frameRate: FrameRate
}

export interface SaveData {
  run: Run | null
  daily: Daily | null
  /** 이긴 난이도 중 가장 높은 것 */
  cleared: number
  records: Records
  revives: ReviveLimits
  settings: Settings
  /** 싸우는 법을 보았는지. 처음 하는 사람에게 첫 전투 전에 한 번 보여 준다 */
  learned: boolean
}

export const emptySave = (): SaveData => ({
  run: null, daily: null, cleared: 0, records: newRecords(), revives: CONFIG.revive.default,
  settings: { lang: null, speed: 'normal', sound: true, theme: null, frameRate: 60 },
  learned: false,
})

export const serialize = (data: SaveData) => JSON.stringify({ version: SAVE_VERSION, ...data })

/** 버전 2에는 난이도가 없었다. 그때의 수치가 기준 난이도와 같으므로 하던 런은 기준 난이도로 잇는다. */
function addLevel(raw: Obj): Obj {
  const { run } = raw
  if (!isObject(run)) return { ...raw, version: 3, cleared: 0 }
  const battle = isObject(run.battle) ? { ...run.battle, level: BASE_LEVEL } : run.battle
  return {
    ...raw, version: 3, cleared: run.won === true ? BASE_LEVEL : 0, run: { ...run, level: BASE_LEVEL, battle },
  }
}

/** 버전 3에는 테마 선택이 없었다. 기본 테마로 잇는다. */
const addTheme = (raw: Obj): Obj => ({
  ...raw, version: 4, settings: isObject(raw.settings) ? { ...raw.settings, theme: null } : raw.settings,
})

/** 버전 4에는 가운데 카드가 나오기 전의 선택, 기록, 소리 설정이 없었다. 하던 라운드는 공개된 카드 그대로 잇는다. */
function addFirstChoice(raw: Obj): Obj {
  const { run, settings } = raw
  const battle = isObject(run) && isObject(run.battle) ? run.battle : null
  return {
    ...raw,
    version: 5,
    records: newRecords(),
    settings: isObject(settings) ? { ...settings, sound: true } : settings,
    run: battle && typeof battle.street === 'number' ? { ...(run as Obj), battle: { ...battle, street: battle.street + 1 } } : run,
  }
}

/** 버전 5에서는 부활 횟수가 정해져 있었다. 그 횟수가 기본값이다. */
const addRevives = (raw: Obj): Obj => ({ ...raw, version: 6, revives: CONFIG.revive.default })

/**
 * 버전 6까지는 상대가 3명이었다. 하던 런은 같은 상대와 이어지도록 1, 2, 3번째를 1, 3, 5번째로 옮기고 사이를 채운다.
 * 최소 라운드 기록은 상대가 늘어 견줄 수 없으므로 비운다.
 */
function addFoes(raw: Obj): Obj {
  const { run, records } = raw
  const levels = isObject(records) && Array.isArray(records.levels) ? records.levels : null
  return {
    ...raw,
    version: 7,
    records: levels ? { ...(records as Obj), levels: levels.map((l) => (isObject(l) ? { ...l, fewestRounds: null } : l)) } : records,
    run: isObject(run) && Array.isArray(run.foes) && run.foes.length === 3 ? stretchRun(run, run.foes) : run,
  }
}

function stretchRun(run: Obj, [first, second, last]: unknown[]): Obj | null {
  // 끝난 런은 이어 할 것이 없다.
  if (run.phase === 'result') return null
  const other = (stage: number, met: unknown) => {
    const left = STAGES[stage]!.pool.filter((who) => who !== met)
    return left[Number(run.rng) % left.length]
  }
  const { stats } = run
  return {
    ...run,
    stage: Number(run.stage) * 2,
    foes: [first, other(1, first), second, other(3, second), last],
    // 건너뛴 상대의 몫을 어림해 더한다. 그러지 않으면 깰 수 없는 최소 라운드 기록이 남는다.
    stats: isObject(stats) && Number(run.stage) > 0 ? { ...stats, rounds: Math.ceil((Number(stats.rounds) * 5) / 3) } : stats,
  }
}

/** 버전 7에는 직접 쓰는 스킬이 3개였다. 새 스킬을 쓴 횟수를 0으로 채운다. */
function addSkills(raw: Obj): Obj {
  const { run } = raw
  if (!isObject(run) || !isObject(run.stats) || !isObject(run.stats.uses)) return { ...raw, version: 8 }
  return { ...raw, version: 8, run: { ...run, stats: { ...run.stats, uses: { ...noUses(), ...run.stats.uses } } } }
}

/** 진 쪽 투지의 절반만 더하던 때의 이름을 바꾼다. 결과 화면에서 저장한 런도 이어진다. */
function renameLoserHeat(raw: Obj): Obj {
  const { run } = raw
  const battle = isObject(run) && isObject(run.battle) ? run.battle : null
  const result = battle && isObject(battle.result) ? battle.result : null
  if (!result || !isObject(result.parts) || !('loserHeatHalf' in result.parts)) return raw
  const { loserHeatHalf, ...parts } = result.parts
  return { ...raw, run: { ...(run as Obj), battle: { ...battle, result: { ...result, parts: { ...parts, loserHeat: loserHeatHalf } } } } }
}

/** 동시에 고르던 때 저장한 전투는 하던 라운드부터 플레이어가 선공이 되어 이어진다. */
function addFirst(raw: Obj): Obj {
  const { run } = raw
  if (!isObject(run) || !isObject(run.battle) || run.battle.first !== undefined) return raw
  return { ...raw, run: { ...run, battle: { ...run.battle, first: 'player', opened: null } } }
}

function upgrade(raw: Obj): Obj {
  if (raw.version === 2) raw = addLevel(raw)
  if (raw.version === 3) raw = addTheme(raw)
  if (raw.version === 4) raw = addFirstChoice(raw)
  if (raw.version === 5) raw = addRevives(raw)
  if (raw.version === 6) raw = addFoes(raw)
  return raw.version === 7 ? addSkills(raw) : raw
}

/** 읽을 수 없으면 새로 시작한다. */
export const parseSave = (text: string | null): SaveData => readSave(text) ?? emptySave()

/** 이 게임의 저장이 아니거나 모르는 버전이면 null. 일부만 망가졌으면 그 부분만 버린다. */
export function readSave(text: string | null): SaveData | null {
  if (!text) return null
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return null
  }
  if (!isObject(raw)) return null
  raw = addFirst(renameLoserHeat(upgrade(raw)))
  if (!isObject(raw) || raw.version !== SAVE_VERSION) return null
  const fresh = emptySave()
  const run = isRun(raw.run) ? raw.run : null
  const records = isRecords(raw.records) ? raw.records : fresh.records
  return {
    run,
    daily: isDaily(raw.daily) ? raw.daily : null,
    cleared: isCleared(raw.cleared) ? raw.cleared : 0,
    records,
    revives: isRevives(raw.revives) ? raw.revives : fresh.revives,
    settings: readSettings(raw.settings, fresh.settings),
    // 이 값이 없던 때의 저장이면, 해 본 흔적이 있는지로 정한다.
    learned: isBool(raw.learned) ? raw.learned === true : (run !== null && (run.battle !== null || run.stage > 0)) || records.levels.some((l) => l.runs > 0),
  }
}

type Storage = Pick<globalThis.Storage, 'getItem' | 'setItem' | 'removeItem'>

/** 저장된 글 그대로. 다른 탭이 저장했는지 견주는 데 쓴다. */
export function rawSave(getStorage: () => Storage): string | null {
  try {
    return getStorage().getItem(SAVE_KEY)
  } catch {
    return null
  }
}

/** 저장소를 쓸 수 없는 브라우저에서도 게임은 계속된다. */
export function loadSave(getStorage: () => Storage): SaveData {
  try {
    return parseSave(getStorage().getItem(SAVE_KEY))
  } catch {
    return emptySave()
  }
}

/** 이 게임보다 새 버전이 쓴 저장인지. 옛 게임이 덮어쓰면 진행을 잃는다. */
export function isNewer(text: string | null): boolean {
  if (!text) return false
  try {
    const raw: unknown = JSON.parse(text)
    return isObject(raw) && int(SAVE_VERSION + 1)(raw.version)
  } catch {
    return false
  }
}

/**
 * 더 새 버전의 저장은 덮어쓰지 않는다. 읽지 못하는 저장은 다른 자리에 남긴 뒤 덮어쓴다.
 * failed: 저장 공간이 없거나 막혀 있어 이번 접속 동안만 진행한다.
 */
export function writeSave(getStorage: () => Storage, data: SaveData): 'saved' | 'newer' | 'failed' {
  try {
    const storage = getStorage()
    const old = storage.getItem(SAVE_KEY)
    if (isNewer(old)) return 'newer'
    if (old && !readSave(old)) storage.setItem(KEPT_KEY, old)
    storage.setItem(SAVE_KEY, serialize(data))
    return 'saved'
  } catch {
    return 'failed'
  }
}

/** 지금 저장을 다른 자리에 남기고 비운다. 남기지 못하면 비우지 않고 false */
export function setAside(getStorage: () => Storage): boolean {
  try {
    const storage = getStorage()
    const old = storage.getItem(SAVE_KEY)
    if (old) storage.setItem(KEPT_KEY, old)
    storage.removeItem(SAVE_KEY)
    return true
  } catch {
    return false
  }
}

// --- 저장된 값이 게임이 만든 모양인지 확인 ---

type Obj = Record<string, unknown>
type Check = (v: unknown) => boolean

const isObject = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v)
const isBool: Check = (v) => typeof v === 'boolean'
const int =
  (min: number, max = Number.MAX_SAFE_INTEGER): Check =>
  (v) =>
    Number.isInteger(v) && (v as number) >= min && (v as number) <= max
const oneOf =
  (values: readonly unknown[]): Check =>
  (v) =>
    values.includes(v)
const nullable =
  (check: Check): Check =>
  (v) =>
    v === null || check(v)
const listOf =
  (check: Check, min: number, max: number): Check =>
  (v) =>
    Array.isArray(v) && v.length >= min && v.length <= max && v.every(check)
const uniqueListOf =
  (values: readonly unknown[]): Check =>
  (v) =>
    listOf(oneOf(values), 0, values.length)(v) && new Set(v as unknown[]).size === (v as unknown[]).length
const shape =
  (fields: Record<string, Check>): Check =>
  (v) =>
    isObject(v) && Object.entries(fields).every(([key, check]) => check(v[key]))

const isLevel = int(1, MAX_LEVEL)
const uint32 = int(0, 0xffffffff)
const heat = int(0, CONFIG.heat.max)
const side = oneOf(['player', 'ai'])
const suit = oneOf(SUITS)
const card = shape({ rank: oneOf(RANKS), suit })
const both = (check: Check) => shape({ player: check, ai: check })

const isAction: Check = (v) =>
  isObject(v) && (v.type === 'fold' || (v.type === 'burn' && int(0, CONFIG.heat.maxBurn)(v.amount)))

const RESULT_CHECKS: Record<string, Check> = {
  tie: () => true,
  bothFold: () => true,
  caught: shape({ damage: int(0), survived: isBool }),
  fold: shape({ loser: side, damage: int(0), survived: isBool }),
  showdown: shape({
    winner: side,
    damage: int(0),
    suit: nullable(suit),
    survived: isBool,
    parts: shape({
      power: int(0), winnerHeat: int(0), loserHeat: int(0), suitDamage: int(0), extra: int(0), blocked: int(0),
    }),
  }),
}
const isResult: Check = (v) =>
  isObject(v) && typeof v.kind === 'string' && Object.hasOwn(RESULT_CHECKS, v.kind) && RESULT_CHECKS[v.kind]!(v)

const seatHabit = shape({ choices: int(0), heat: int(0) })
const isHabit = shape({ lead: seatHabit, follow: seatHabit })

const battleShape: Record<keyof Battle, Check> = {
  opponent: oneOf(OPPONENTS),
  first: (v) => v === undefined || side(v),
  opened: (v) => v === undefined || v === null || isAction(v),
  level: isLevel,
  round: int(1),
  street: int(0, LAST_STREET),
  board: listOf(card, 5, 5),
  hands: shape({ player: listOf(card, 2, 3), ai: listOf(card, 2, 2) }),
  hidden: nullable(card),
  skills: uniqueListOf(SKILLS),
  usedSkill: nullable(oneOf(ACTIVE_SKILLS)),
  addCardUses: int(0),
  firstAddSafe: isBool,
  canSurvive: isBool,
  hp: both(int(0)),
  maxHp: both(int(1)),
  energy: int(0, CONFIG.energy.max),
  heat: both(heat),
  held: nullable(side),
  next: shape({ held: nullable(side), aiHeat: heat }),
  lastActions: nullable(both(isAction)),
  result: nullable(isResult),
  memory: shape({ lostLast: isBool, foeLastHeat: nullable(heat), foeFolds: int(0), rounds: int(0), habit: (v) => v === undefined || isHabit(v) }),
  aiSeed: uint32,
  moodSeed: uint32,
  rng: uint32,
}
const isBattle: Check = (v) => {
  if (!shape(battleShape)(v)) return false
  const { hp, maxHp, result, first, opened } = v as Battle
  // 상대가 선공이면 내가 고르기 전에 이미 행동했어야 한다. 이 행동이 없으면 진행할 수 없다.
  if (first === 'ai' && !result && opened?.type !== 'burn') return false
  // 누군가 쓰러졌다면 그 라운드의 결과가 있어야 한다.
  return hp.player <= maxHp.player && hp.ai <= maxHp.ai && (result !== null || (hp.player > 0 && hp.ai > 0))
}

const runShape: Record<keyof Run, Check> = {
  phase: oneOf(['pickSkill', 'exchange', 'meet', 'battle', 'revive', 'result']),
  level: isLevel,
  stage: int(0, STAGES.length - 1),
  foes: (v) =>
    Array.isArray(v) && v.length === STAGES.length && new Set(v).size === v.length && STAGES.every(({ pool }, i) => pool.includes(v[i])),
  hp: int(0, CONFIG.player.maxHp),
  skills: uniqueListOf(SKILLS),
  offer: uniqueListOf(COMMON_SKILLS),
  stock: shape({ skill: nullable(oneOf(COMMON_SKILLS)), rare: isBool }),
  bought: uniqueListOf(ITEMS),
  battle: nullable(isBattle),
  revivesUsed: int(0),
  survived: isBool,
  won: isBool,
  stats: shape({ rounds: int(0), caught: int(0), uses: shape(Object.fromEntries(ACTIVE_SKILLS.map((s) => [s, int(0)]))) }),
  rng: uint32,
}
function isRun(v: unknown): v is Run {
  if (!shape(runShape)(v)) return false
  const run = v as Run
  if (run.phase === 'pickSkill') return run.offer.length > 0 // 고를 것이 없으면 진행할 수 없다
  return run.phase !== 'battle' || run.battle !== null
}

const isCleared = (v: unknown): v is number => int(0, MAX_LEVEL)(v)
const isDaily = (v: unknown): v is Daily => shape({ date: (d) => typeof d === 'string', used: int(0) })(v)
const isRecords = (v: unknown): v is Records =>
  shape({
    levels: listOf(shape({ runs: int(0), wins: int(0), pureWins: int(0), fewestRounds: nullable(int(1)) }), MAX_LEVEL, MAX_LEVEL),
    foes: shape(Object.fromEntries(OPPONENTS.map((who) => [who, shape({ won: int(0), lost: int(0) })]))),
    topDamage: int(0),
    topHand: nullable(oneOf(CATEGORIES)),
  })(v)
const isRevives = (v: unknown): v is ReviveLimits =>
  shape({ perRun: oneOf(CONFIG.revive.choices.perRun), perDay: oneOf(CONFIG.revive.choices.perDay) })(v)
const settingChecks: Record<keyof Settings, Check> = {
  lang: nullable(oneOf(LANGS)),
  speed: oneOf(SPEEDS),
  sound: isBool,
  theme: nullable((t) => typeof t === 'string'),
  frameRate: oneOf(FRAME_RATES),
}
/** 없거나 망가진 항목만 기본값으로 채운다. 항목이 늘어도 예전 저장의 나머지 설정은 남는다. */
function readSettings(v: unknown, fresh: Settings): Settings {
  if (!isObject(v)) return fresh
  const pick = (key: keyof Settings) => [key, settingChecks[key](v[key]) ? v[key] : fresh[key]]
  return Object.fromEntries((Object.keys(settingChecks) as (keyof Settings)[]).map(pick)) as unknown as Settings
}
