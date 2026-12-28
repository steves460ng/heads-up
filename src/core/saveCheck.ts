/** 저장된 값이 게임이 만든 모양인지 확인한다. 망가진 저장으로 게임이 멈추지 않게 한다. */
import type { Battle } from './battle.ts'
import { RANKS, SUITS } from './cards.ts'
import {
  ACTIVE_SKILLS,
  COMMON_SKILLS,
  CONFIG,
  ITEMS,
  LAST_STREET,
  MAX_LEVEL,
  OPPONENTS,
  SKILLS,
  SPEEDS,
  STAGES,
} from './config.ts'
import { CATEGORIES } from './hand.ts'
import type { Records } from './records.ts'
import type { Daily, ReviveLimits, Run } from './run.ts'
import { FRAME_RATES, LANGS, type Settings } from './settings.ts'

export type UnknownRecord = Record<string, unknown>
type Check = (value: unknown) => boolean

/** 배열이 아닌 객체인지 */
export const isObject = (value: unknown): value is UnknownRecord =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
/** 참이나 거짓인지 */
export const isBoolean: Check = (value) => typeof value === 'boolean'
/** 범위 안의 정수인지 보는 검사를 만든다 */
export const checkInteger =
  (min: number, max = Number.MAX_SAFE_INTEGER): Check =>
  (value) =>
    Number.isInteger(value) && (value as number) >= min && (value as number) <= max
/** 정해진 값 중 하나인지 보는 검사를 만든다 */
const checkOneOf =
  (values: readonly unknown[]): Check =>
  (value) =>
    values.includes(value)
/** null도 받아들이는 검사로 바꾼다 */
const checkNullable =
  (check: Check): Check =>
  (value) =>
    value === null || check(value)
/** 길이와 항목을 모두 보는 목록 검사를 만든다 */
const checkList =
  (check: Check, min: number, max: number): Check =>
  (value) =>
    Array.isArray(value) && value.length >= min && value.length <= max && value.every(check)
/** 정해진 값이 겹치지 않게 담긴 목록인지 보는 검사를 만든다 */
const checkUniqueList =
  (values: readonly unknown[]): Check =>
  (value) =>
    checkList(checkOneOf(values), 0, values.length)(value) &&
    new Set(value as unknown[]).size === (value as unknown[]).length
/** 적힌 키마다 검사한다. 적히지 않은 키는 있어도 된다 */
const checkShape =
  (fields: Record<string, Check>): Check =>
  (value) =>
    isObject(value) && Object.entries(fields).every(([key, check]) => check(value[key]))

const isLevel = checkInteger(1, MAX_LEVEL)
const isUint32 = checkInteger(0, 0xffffffff)
const isHeat = checkInteger(0, CONFIG.heat.max)
const isSide = checkOneOf(['player', 'ai'])
const isSuit = checkOneOf(SUITS)
const isCard = checkShape({ rank: checkOneOf(RANKS), suit: isSuit })
/** 두 쪽 모두에 같은 검사를 한다 */
const checkBothSides = (check: Check) => checkShape({ player: check, ai: check })

/** 태우거나 물러나는 행동인지 */
const isAction: Check = (value) =>
  isObject(value) &&
  (value.type === 'fold' || (value.type === 'burn' && checkInteger(0, CONFIG.heat.maxBurn)(value.amount)))

const RESULT_CHECKS: Record<string, Check> = {
  tie: () => true,
  bothFold: () => true,
  caught: checkShape({ damage: checkInteger(0), survived: isBoolean }),
  fold: checkShape({ loser: isSide, damage: checkInteger(0), survived: isBoolean }),
  showdown: checkShape({
    winner: isSide,
    damage: checkInteger(0),
    suit: checkNullable(isSuit),
    survived: isBoolean,
    parts: checkShape({
      power: checkInteger(0),
      winnerHeat: checkInteger(0),
      loserHeat: checkInteger(0),
      suitDamage: checkInteger(0),
      extra: checkInteger(0),
      blocked: checkInteger(0),
    }),
  }),
}
/** 결과의 종류에 맞는 값이 모두 있는지 */
const isResult: Check = (value) =>
  isObject(value) &&
  typeof value.kind === 'string' &&
  Object.hasOwn(RESULT_CHECKS, value.kind) &&
  RESULT_CHECKS[value.kind]!(value)

const isSeatHabit = checkShape({ choices: checkInteger(0), heat: checkInteger(0) })
const isHabit = checkShape({ lead: isSeatHabit, follow: isSeatHabit })

const BATTLE_CHECKS: Record<keyof Battle, Check> = {
  opponent: checkOneOf(OPPONENTS),
  first: (value) => value === undefined || isSide(value),
  opened: (value) => value === undefined || value === null || isAction(value),
  level: isLevel,
  round: checkInteger(1),
  street: checkInteger(0, LAST_STREET),
  board: checkList(isCard, 5, 5),
  hands: checkShape({ player: checkList(isCard, 2, 3), ai: checkList(isCard, 2, 2) }),
  hidden: checkNullable(isCard),
  skills: checkUniqueList(SKILLS),
  usedSkill: checkNullable(checkOneOf(ACTIVE_SKILLS)),
  addCardUses: checkInteger(0),
  firstAddSafe: isBoolean,
  canSurvive: isBoolean,
  hp: checkBothSides(checkInteger(0)),
  maxHp: checkBothSides(checkInteger(1)),
  energy: checkInteger(0, CONFIG.energy.max),
  heat: checkBothSides(isHeat),
  held: checkNullable(isSide),
  next: checkShape({ held: checkNullable(isSide), aiHeat: isHeat }),
  lastActions: checkNullable(checkBothSides(isAction)),
  result: checkNullable(isResult),
  memory: checkShape({
    lostLast: isBoolean,
    foeLastHeat: checkNullable(isHeat),
    foeFolds: checkInteger(0),
    rounds: checkInteger(0),
    habit: (value) => value === undefined || isHabit(value),
  }),
  aiSeed: isUint32,
  moodSeed: isUint32,
  rng: isUint32,
}
/** 이어서 진행할 수 있는 전투인지. 값의 모양뿐 아니라 서로 맞는지도 본다 */
const isBattle: Check = (value) => {
  if (!checkShape(BATTLE_CHECKS)(value)) return false
  const { hp, maxHp, result, first, opened } = value as Battle
  // 상대가 선공이면 내가 고르기 전에 이미 행동했어야 한다. 이 행동이 없으면 진행할 수 없다.
  if (first === 'ai' && !result && opened?.type !== 'burn') return false
  if (hp.player > maxHp.player || hp.ai > maxHp.ai) return false
  // 누군가 쓰러졌다면 그 라운드의 결과가 있어야 한다.
  const isAnyoneDown = hp.player === 0 || hp.ai === 0
  return result !== null || !isAnyoneDown
}

const RUN_CHECKS: Record<keyof Run, Check> = {
  phase: checkOneOf(['pickSkill', 'exchange', 'meet', 'battle', 'revive', 'result']),
  level: isLevel,
  stage: checkInteger(0, STAGES.length - 1),
  foes: (value) =>
    Array.isArray(value) &&
    value.length === STAGES.length &&
    new Set(value).size === value.length &&
    STAGES.every(({ pool }, stage) => pool.includes(value[stage])),
  hp: checkInteger(0, CONFIG.player.maxHp),
  skills: checkUniqueList(SKILLS),
  offer: checkUniqueList(COMMON_SKILLS),
  stock: checkShape({ skill: checkNullable(checkOneOf(COMMON_SKILLS)), rare: isBoolean }),
  bought: checkUniqueList(ITEMS),
  battle: checkNullable(isBattle),
  revivesUsed: checkInteger(0),
  survived: isBoolean,
  won: isBoolean,
  stats: checkShape({
    rounds: checkInteger(0),
    caught: checkInteger(0),
    uses: checkShape(Object.fromEntries(ACTIVE_SKILLS.map((skill) => [skill, checkInteger(0)]))),
  }),
  rng: isUint32,
}
/** 이어서 진행할 수 있는 런인지 */
export function isRun(value: unknown): value is Run {
  if (!checkShape(RUN_CHECKS)(value)) return false
  const run = value as Run
  if (run.phase === 'pickSkill') return run.offer.length > 0 // 고를 것이 없으면 진행할 수 없다
  return run.phase !== 'battle' || run.battle !== null
}

/** 있는 난이도인지 */
export const isCleared = (value: unknown): value is number => checkInteger(0, MAX_LEVEL)(value)
/** 날짜와 쓴 횟수가 있는지 */
export const isDaily = (value: unknown): value is Daily =>
  checkShape({ date: (date) => typeof date === 'string', used: checkInteger(0) })(value)
const isLevelRecord = checkShape({
  runs: checkInteger(0),
  wins: checkInteger(0),
  pureWins: checkInteger(0),
  fewestRounds: checkNullable(checkInteger(1)),
})
const isFoeRecord = checkShape({ won: checkInteger(0), lost: checkInteger(0) })
const RECORD_CHECKS: Record<keyof Records, Check> = {
  levels: checkList(isLevelRecord, MAX_LEVEL, MAX_LEVEL),
  foes: checkShape(Object.fromEntries(OPPONENTS.map((who) => [who, isFoeRecord]))),
  topDamage: checkInteger(0),
  topHand: checkNullable(checkOneOf(CATEGORIES)),
}
/** 모든 난이도와 상대의 자리가 있는 기록인지 */
export const isRecords = (value: unknown): value is Records => checkShape(RECORD_CHECKS)(value)

const REVIVE_CHECKS: Record<keyof ReviveLimits, Check> = {
  perRun: checkOneOf(CONFIG.revive.choices.perRun),
  perDay: checkOneOf(CONFIG.revive.choices.perDay),
}
/** 설정에서 고를 수 있는 부활 횟수인지 */
export const isRevives = (value: unknown): value is ReviveLimits => checkShape(REVIVE_CHECKS)(value)

export const SETTING_CHECKS: Record<keyof Settings, Check> = {
  lang: checkNullable(checkOneOf(LANGS)),
  speed: checkOneOf(SPEEDS),
  sound: isBoolean,
  theme: checkNullable((theme) => typeof theme === 'string'),
  frameRate: checkOneOf(FRAME_RATES),
}
