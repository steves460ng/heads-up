/** 진행과 설정을 브라우저에 저장하고 읽는다. */
import { CONFIG } from './config.ts'
import { makeRecords, type Records } from './records.ts'
import type { Daily, ReviveLimits, Run } from './run.ts'
import {
  checkInteger,
  isBoolean,
  isCleared,
  isDaily,
  isObject,
  isRecords,
  isRevives,
  isRun,
  SETTING_CHECKS,
  type UnknownRecord,
} from './saveCheck.ts'
import { upgradeSave } from './saveUpgrade.ts'
import type { Settings } from './settings.ts'

export const SAVE_KEY = 'heads-up'
/** 읽지 못한 저장을 덮어쓰기 전에 그대로 남겨 두는 자리. 마지막 하나만 둔다 */
export const KEPT_KEY = 'heads-up-unread'
/** 저장 형식이 바뀌면 올리고, 이전 버전은 saveUpgrade.ts에서 차례로 옮긴다. 모르는 버전이면 새로 시작한다. */
export const SAVE_VERSION = 8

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

/** 아무것도 하지 않은 저장 */
export const makeEmptySave = (): SaveData => ({
  run: null,
  daily: null,
  cleared: 0,
  records: makeRecords(),
  revives: CONFIG.revive.default,
  settings: { lang: null, speed: 'normal', sound: true, theme: null, frameRate: 60 },
  learned: false,
})

/** 저장할 글로 바꾼다 */
export const serialize = (data: SaveData) => JSON.stringify({ version: SAVE_VERSION, ...data })

/** 읽을 수 없으면 새로 시작한다. */
export const parseSave = (text: string | null): SaveData => readSave(text) ?? makeEmptySave()

/** 이 게임의 저장이 아니거나 모르는 버전이면 null. 일부만 망가졌으면 그 부분만 버린다. */
export function readSave(text: string | null): SaveData | null {
  const parsed = parseObject(text)
  if (!parsed) return null
  const raw = upgradeSave(parsed)
  if (raw.version !== SAVE_VERSION) return null

  const fresh = makeEmptySave()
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
    learned: isBoolean(raw.learned) ? raw.learned === true : hasPlayed(run, records),
  }
}

/** 저장된 글을 객체로 읽는다. 읽을 수 없으면 null */
function parseObject(text: string | null): UnknownRecord | null {
  if (!text) return null
  try {
    const raw: unknown = JSON.parse(text)
    return isObject(raw) ? raw : null
  } catch {
    return null
  }
}

/** 전투를 해 본 흔적이 있는지 */
function hasPlayed(run: Run | null, records: Records): boolean {
  const hasFought = run !== null && (run.battle !== null || run.stage > 0)
  return hasFought || records.levels.some((level) => level.runs > 0)
}

/** 없거나 망가진 항목만 기본값으로 채운다. 항목이 늘어도 예전 저장의 나머지 설정은 남는다. */
function readSettings(value: unknown, fresh: Settings): Settings {
  if (!isObject(value)) return fresh
  const keys = Object.keys(SETTING_CHECKS) as (keyof Settings)[]
  const entries = keys.map((key) => [key, SETTING_CHECKS[key](value[key]) ? value[key] : fresh[key]])
  return Object.fromEntries(entries) as unknown as Settings
}

type Storage = Pick<globalThis.Storage, 'getItem' | 'setItem' | 'removeItem'>

/** 저장된 글 그대로. 다른 탭이 저장했는지 견주는 데 쓴다. */
export function readRawSave(getStorage: () => Storage): string | null {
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
    return makeEmptySave()
  }
}

/** 이 게임보다 새 버전이 쓴 저장인지. 옛 게임이 덮어쓰면 진행을 잃는다. */
export const isNewer = (text: string | null): boolean => checkInteger(SAVE_VERSION + 1)(parseObject(text)?.version)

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
