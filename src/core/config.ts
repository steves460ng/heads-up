/**
 * 조정할 수 있는 모든 수치. 확률은 %, 승률은 천분율(‰)이며 모두 정수다.
 */
export const CONFIG = {
  player: { maxHp: 50 },
  energy: { start: 2, perRound: 1, max: 5 },
  heat: { max: 9, maxBurn: 3, loserDivisor: 2 },
  /** street는 0부터 센다. 0 = 첫 번째 공개. */
  retreat: { base: 4, heatDivisor: 2, fromStreet: 1 },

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

  skills: {
    addCard: { cost: 2, lastStreet: 1 },
    raiseRank: { cost: 3, lastStreet: 1 },
    changeSuit: { cost: 1, lastStreet: 2 },
  },
  caught: { basePercent: 10, stepPercent: 10, damage: 5 },

  opponents: {
    opponent1: { hp: 30, personality: { bluff: 6, aggression: 30, retreatAt: 75 } },
    opponent2: { hp: 40, personality: { bluff: 40, aggression: 75, retreatAt: 120 } },
  },

  run: { healAfterWin: 15 },
  exchange: {
    minHpAfter: 15,
    prices: { skill: 10, safeFirstAdd: 5, fullEnergy: 5 },
    fullEnergyStart: 5,
  },
  revive: { perRun: 1, perDay: 3, hp: 50 },

  /**
   * 성격 값의 뜻
   * - bluff: 라운드마다 '약해도 센 척'하기로 마음먹을 확률(%)
   * - aggression: 투지를 불태우려는 정도. 50이 중립
   * - retreatAt: 계속할 때의 예상 손해가 후퇴 피해의 몇 %를 넘으면 후퇴하는가. 낮을수록 잘 물러난다
   */
  ai: {
    samples: 300,
    /** 상대 투지 1마다 내 승률을 이만큼 낮춰 본다. */
    readPerHeat: 18,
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
    /** 상대 투지가 이만큼 쌓이면 블러프를 포기한다. */
    bluffStopHeat: 6,
    /** 쓰러지거나 쓰러뜨릴 수 있는 라운드에 더하는 무게. */
    lethalWeight: 8,
  },

  /** 화면 연출 시간(ms). */
  speeds: {
    normal: { think: 650, reveal: 850 },
    fast: { think: 200, reveal: 350 },
  },
} as const

export type Speed = keyof typeof CONFIG.speeds
export type SkillId = keyof typeof CONFIG.skills
export type ItemId = keyof typeof CONFIG.exchange.prices
export type OpponentId = keyof typeof CONFIG.opponents
export type HandCategory = keyof typeof CONFIG.handPower
export interface Personality {
  bluff: number
  aggression: number
  retreatAt: number
}

export const SPEEDS = Object.keys(CONFIG.speeds) as Speed[]
export const SKILLS = Object.keys(CONFIG.skills) as SkillId[]
export const ITEMS = Object.keys(CONFIG.exchange.prices) as ItemId[]
/** 만나는 순서. */
export const OPPONENTS = Object.keys(CONFIG.opponents) as OpponentId[]
