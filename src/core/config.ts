/** 절대 물러나지 않는 성격의 retreatAt */
export const NEVER_RETREAT = 9999

/** 앞의 두 상대와 뒤의 두 상대가 나오는 무리 */
const EARLY = ['coward', 'bluffer', 'charger', 'honest'] as const
const LATE = ['rock', 'ambusher', 'fickle', 'avenger', 'mimic'] as const

/**
 * 조정할 수 있는 모든 수치. 확률은 %, 승률은 천분율(‰)이며 모두 정수다.
 */
export const CONFIG = {
  player: { maxHp: 50 },
  energy: { start: 2, perRound: 1, max: 5 },
  heat: { max: 9, maxBurn: 3 },
  /** 고르는 차례(street)마다 공개된 가운데 카드 수. street는 0부터 세고, 0은 아직 한 장도 없을 때다. */
  streets: [0, 3, 4, 5],
  /** base는 선택하는 차례(street)마다의 기본 피해. 프리플롭에 접으면 덜 아프다. */
  retreat: { base: [2, 4, 4, 4], heatDivisor: 4 },

  /** 선공이 받는 보상. heat만큼 투지가 쌓인 채로 시작하고, 플레이어면 마나를 energy만큼 더 얻는다. */
  lead: { heat: 0, energy: 0 },

  handPower: {
    highCard: 2,
    onePair: 4,
    twoPair: 6,
    threeOfAKind: 8,
    straight: 10,
    flush: 12,
    fullHouse: 14,
    fourOfAKind: 18,
    straightFlush: 25,
  },

  suitEffect: {
    /** 손에 같은 문양이 이만큼 있어야 발동한다. */
    cardsNeeded: 2,
    damage: 3,
    playerEnergy: 2,
    aiStartHeat: 1,
    heal: 4,
  },

  /** 마나를 내고 직접 쓰는 스킬 */
  skills: {
    addCard: { cost: 3, lastStreet: 2 },
    raiseRank: { cost: 1, lastStreet: 1 },
    changeSuit: { cost: 1, lastStreet: 2 },
    /** 손 카드 1장을 버리고 덱에서 새로 뽑는다 */
    swapCard: { cost: 2, lastStreet: 2 },
    /** 이번 라운드 동안 상대 카드 1장을 본다 */
    peekCard: { cost: 2, lastStreet: 3 },
  },
  /** 조건이 맞으면 저절로 발동하는 스킬. 라운드당 1개 제한에 들지 않는다. */
  autoSkills: {
    /** 패를 공개해 이기면 더하는 피해 */
    extraDamage: { amount: 4 },
    /** 패를 공개해 졌을 때 피해를 이 수로 나눈 만큼(버림) 줄인다. 쓰러질 공격에도 발동한다 */
    reduceDamage: { amount: 3 },
    /** 상대가 후퇴하면 더하는 피해 */
    foldBonus: { amount: 3 },
    /** 패를 공개해 이기면 준 피해를 이 수로 나눈 만큼(올림) 회복한다 */
    healOnWin: { amount: 3 },
    /** 쓰러질 때 남는 체력. 한 런에 1회 */
    surviveOnce: { amount: 10 },
  },
  caught: { basePercent: 10, stepPercent: 10, damage: 5 },

  /** 만나는 순서. 단계마다 pool에서 한 명이 나오고, 한 런에 같은 상대가 두 번 나오지 않는다. */
  stages: [
    { hp: 20, pool: EARLY },
    { hp: 26, pool: EARLY },
    { hp: 31, pool: LATE },
    { hp: 41, pool: LATE },
    { hp: 52, pool: ['ruler'] },
  ],

  /**
   * 난이도 1~5. 2가 기준이다. 상대 체력과 판단력만 바꾸고, AI가 보는 정보는 모두 같다.
   * - foeHp: 단계별 상대 체력에 더하는 값
   * - sense: 판단력(%). 양수면 성격 값을 ai.seasoned로, 음수면 ai.clumsy로 그만큼 당긴다
   */
  levels: [
    { foeHp: -8, sense: -50 },
    { foeHp: 0, sense: 0 },
    { foeHp: 4, sense: 20 },
    { foeHp: 7, sense: 40 },
    { foeHp: 13, sense: 60 },
  ],

  /** rest: 이긴 뒤 새 스킬 대신 쉬면 더 회복하는 체력 */
  run: { healAfterWin: 30, rest: 15, skillChoices: 3, maxSkills: 3 },
  exchange: {
    minHpAfter: 15,
    prices: { skill: 10, rareSkill: 20, safeFirstAdd: 5, fullEnergy: 5 },
    fullEnergyStart: 5,
    /** 희귀 스킬이 진열될 확률(%) */
    rarePercent: 25,
  },
  /** 횟수는 설정에서 고른다. null은 제한 없음 */
  revive: {
    hp: 25,
    default: { perRun: 1, perDay: 3 },
    choices: { perRun: [0, 1, 2, 3, null], perDay: [1, 3, 5, 10, null] },
  },

  /**
   * 성격 값의 뜻
   * - bluff: 라운드마다 '약해도 센 척'하기로 마음먹을 확률(%)
   * - aggression: 투지를 불태우려는 정도. 50이 중립
   * - retreatAt: 계속할 때의 예상 손해가 후퇴 피해의 몇 %를 넘으면 후퇴하는가. 낮을수록 잘 물러난다
   * - fear: ai.calmHeat를 넘은 상대 투지 1마다 내 승률을 이만큼(‰) 낮춰 본다. 높을수록 블러프에 잘 속는다
   * - trait: 네 값으로 만들 수 없는 버릇. 수치는 ai.traits에 있다
   */
  personalities: {
    coward: { bluff: 3, aggression: 45, retreatAt: 60, fear: 70 },
    bluffer: { bluff: 65, aggression: 58, retreatAt: 75, fear: 60 },
    charger: { bluff: 25, aggression: 78, retreatAt: 210, fear: 0 },
    honest: { bluff: 0, aggression: 52, retreatAt: 75, fear: 55 },
    rock: { bluff: 0, aggression: 52, retreatAt: NEVER_RETREAT, fear: 0 },
    ambusher: { bluff: 15, aggression: 58, retreatAt: 110, fear: 12, trait: 'ambush' },
    fickle: { bluff: 20, aggression: 50, retreatAt: 100, fear: 18, trait: 'fickle' },
    avenger: { bluff: 10, aggression: 48, retreatAt: 95, fear: 20, trait: 'revenge' },
    mimic: { bluff: 10, aggression: 50, retreatAt: 110, fear: 18, trait: 'mimic' },
    ruler: { bluff: 20, aggression: 60, retreatAt: 110, fear: 15, trait: 'adapt' },
  },

  ai: {
    traits: {
      /** 승률이 이보다 높으면 마지막 공개까지 참는다. */
      ambushFrom: 620,
      /** 변덕형이 라운드마다 하나를 고른다. */
      fickle: ['coward', 'bluffer', 'charger', 'honest', 'rock'],
      /** 진 다음 라운드의 성격 */
      revenge: { bluff: 60, aggression: 95, retreatAt: 180, fear: 5 },
      /**
       * 플레이어가 물러난 비율이 평소(usualFolds / usualRounds)보다 1%p 높으면 블러프도 1%p 늘린다.
       * 평소 값은 처음 몇 라운드에 섣불리 판단하지 않게 하는 역할도 한다.
       */
      adapt: { usualFolds: 1, usualRounds: 5, minBluff: 5, maxBluff: 70 },
    },
    /** 판단력이 낮은 쪽. 질 패로 버티고, 좋은 패도 아낀다 */
    clumsy: { aggression: 30, retreatAt: 180, fear: 0 },
    /** 판단력이 높은 쪽. 질 것 같으면 일찍 물러나고, 좋은 패로 세게 몰아붙인다 */
    seasoned: { aggression: 75, retreatAt: 60, fear: 35 },
    samples: 300,
    /** 승률 판단에 섞는 흔들림(±). */
    noise: 50,
    /** aggression이 50에서 1 벗어날 때마다 승률에 더하는 값. */
    aggressionWeight: 4,
    /** 보정한 승률이 넘은 개수만큼 투지를 불태운다. */
    burnThresholds: [480, 620, 760],
    /** 투지를 한 단계 다르게 고를 확률(%). */
    wobblePercent: 18,
    /** 이 승률보다 낮을 때만 블러프로 친다. */
    bluffBelow: 480,
    /** 상대 투지가 이만큼일 때까지는 겁먹지 않는다. 누구나 한 라운드에 이 정도는 불태운다. */
    calmHeat: 1,
    /**
     * 선후공 시험판에서 공개된 투지로 상대의 손을 좁히는 정도.
     * - usualBurn: 처음 보는 상대가 한 번에 태울 것으로 여기는 투지(0.01 단위). usualChoices번 본 만큼의 무게를 준다
     * - weight, fearBase: 평소보다 1 더 태우면 가장 센 손을 1 + weight * (fearBase + fear) / 100000배 무겁게 센다
     */
    tell: { usualBurn: 110, usualChoices: 4, weight: 1000, fearBase: 30 },
    /** 허세를 부릴 확률에 곱하는 값(%). 지금은 지고 있어도 승률이 drawFrom(‰) 넘게 오를 패면 draw, 승률이 deadBelow보다 낮으면 dead */
    bluffWith: { drawFrom: 100, draw: 130, deadBelow: 200, dead: 60 },
    /** 상대 투지가 이만큼 쌓이면 블러프를 포기한다. */
    bluffStopHeat: 6,
    /** 쓰러지거나 쓰러뜨릴 수 있는 라운드에 더하는 무게. */
    lethalWeight: 8,
  },

  /** 피해가 이만큼 넘으면 화면에서 크게 연출한다. 규칙에는 쓰지 않는다. */
  bigHit: 20,
  /** 화면 연출 시간(ms). think는 내가 행동한 뒤 상대가 행동할 때까지, ponder는 선공인 상대가 새 카드를 보고 고민하는 시간이다. */
  speeds: {
    normal: {
      toss: 1200,
      settle: 1700,
      skill: 700,
      mine: 1500,
      ponder: 900,
      open: 600,
      think: 1500,
      reveal: 850,
      flip: 1000,
      strike: 400,
      pace: 1,
    },
    fast: {
      toss: 480,
      settle: 680,
      skill: 300,
      mine: 600,
      ponder: 400,
      open: 250,
      think: 600,
      reveal: 350,
      flip: 450,
      strike: 160,
      pace: 0.4,
    },
  },
} as const

export type Speed = keyof typeof CONFIG.speeds
export type ActiveSkillId = keyof typeof CONFIG.skills
export type AutoSkillId = keyof typeof CONFIG.autoSkills
export type SkillId = ActiveSkillId | AutoSkillId
export type ItemId = keyof typeof CONFIG.exchange.prices
/** 상대는 성격으로 부른다. 이름과 얼굴은 테마가 정한다. */
export type OpponentId = keyof typeof CONFIG.personalities
export type HandCategory = keyof typeof CONFIG.handPower
export type Trait = 'ambush' | 'fickle' | 'revenge' | 'mimic' | 'adapt'
export interface Style {
  bluff: number
  aggression: number
  retreatAt: number
  fear: number
}
export interface Personality extends Style {
  trait?: Trait
}

export const STREETS: readonly number[] = CONFIG.streets
export const LAST_STREET = STREETS.length - 1
export const SPEEDS = Object.keys(CONFIG.speeds) as Speed[]
export const ACTIVE_SKILLS = Object.keys(CONFIG.skills) as ActiveSkillId[]
export const AUTO_SKILLS = Object.keys(CONFIG.autoSkills) as AutoSkillId[]
export const SKILLS: SkillId[] = [...ACTIVE_SKILLS, ...AUTO_SKILLS]
/** 거래소에서만, 낮은 확률로 나온다. */
export const RARE_SKILL: SkillId = 'surviveOnce'
export const COMMON_SKILLS = SKILLS.filter((skill) => skill !== RARE_SKILL)
/** 직접 쓰는 스킬인지. 아니면 저절로 발동한다 */
export const isActive = (skill: SkillId): skill is ActiveSkillId => skill in CONFIG.skills
export const ITEMS = Object.keys(CONFIG.exchange.prices) as ItemId[]
export const OPPONENTS = Object.keys(CONFIG.personalities) as OpponentId[]
export const PERSONALITIES: Record<OpponentId, Personality> = CONFIG.personalities
export const STAGES: readonly { hp: number; pool: readonly OpponentId[] }[] = CONFIG.stages
export const LEVELS: readonly { foeHp: number; sense: number }[] = CONFIG.levels
export const MAX_LEVEL = LEVELS.length
/** 수치의 기준이 되는 난이도 */
export const BASE_LEVEL = 2
/** 난이도의 수치 */
export const getLevel = (level: number) => LEVELS[level - 1]!
/** 단계와 난이도에 따른 상대의 체력 */
export const getFoeHp = (level: number, stage: number) => STAGES[stage]!.hp + getLevel(level).foeHp
