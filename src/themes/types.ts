/**
 * 테마 팩의 계약. 새 테마는 Theme 하나를 채우면 된다. 빠진 항목은 타입 오류가 난다.
 * 규칙, 수치, AI, 화면 배치는 여기 없으므로 테마가 바꿀 수 없다.
 */
import type { Suit } from '../core/cards.ts'
import type { HandCategory, ItemId, OpponentId, SkillId, Speed } from '../core/config.ts'
import type { Lang } from '../core/save.ts'
import type { StageKit } from '../stage/stage.ts'

/** 이름과 표시를 테마가 정하는 숫자: 11, 12, 13, 14 */
export type FaceRank = 11 | 12 | 13 | 14
export type ResourceId = 'hp' | 'energy' | 'heat'
/** 거래소 품목 중 스킬을 뺀 것. 스킬 품목은 스킬의 이름과 그림을 쓴다. */
export type GoodsId = Exclude<ItemId, 'skill' | 'rareSkill'>

interface Surface {
  base: string
  shade: string
  text: string
}

/** 32×32 그림. 조각마다 [SVG path, 색]. 색이 없으면 스킬의 색 */
export type Icon = readonly (readonly [d: string, fill?: string])[]

/** 그림 카드와 3D 인물 */
export interface Painted {
  suits: Record<Suit, { art: string; color: string }>
  cardBack: string
  icons: Record<SkillId | GoodsId, Icon>
  /** 투지 불꽃의 속 그림. 24×28 안의 path. 겉 불꽃과 내 투지의 주황색은 모든 테마가 같다 */
  spark: string
  /** 화면의 색과 글꼴. style.css의 CSS 변수를 덮어쓴다 */
  skin?: Readonly<Record<`--${string}`, string>>
  backdrop: (who: OpponentId) => string
  /** 3D를 쓰지 않는 곳과 쓸 수 없는 기기에 보일 그림 */
  portrait: (who: OpponentId) => string
  /** 상대 투지의 색 */
  flame: Record<OpponentId, string>
  /** 무거우므로 필요할 때 불러온다 */
  openStage: () => Promise<{ kit: StageKit; close: () => void }>
}

export interface Theme {
  id: string
  painted: Painted
  colors: {
    background: string
    text: string
    muted: string
    accent: string
    /** 피해 숫자 등 */
    danger: string
    table: string
    tableEdge: string
    panel: Surface
    primary: Surface
    fold: Surface
    price: Surface
    disabled: Surface
    skills: Record<SkillId, Surface>
    items: Record<GoodsId, string>
    /** 투지 1, 2, 3 버튼 */
    burn: readonly [Surface, Surface, Surface]
    bar: { player: string; ai: string }
    energy: { on: string; off: string }
    heat: string
    card: { base: string; edge: string }
  }
  text: Record<Lang, Strings>
}

/** 화면에 나오는 모든 문구. 두 언어가 같은 모양이어야 한다. */
export interface Strings {
  /** 게임 제목. 모든 테마가 같다. */
  title: string
  /** 테마의 이름 */
  name: string
  tagline: string
  /** 수치는 설정 파일에서 받아 끼운다. */
  suits: Record<Suit, { name: string; effect: (n: number, foeHeat: number) => string }>
  ranks: Record<FaceRank, string>
  hands: Record<HandCategory, string>
  resources: Record<ResourceId, string>
  /** 소개는 성격을 직접 말하지 않는다. 대사는 만날 때, 눈치챘을 때, 졌을 때, 이겼을 때 */
  opponents: Record<
    OpponentId,
    { name: string; title: string; intro: string; greet: string; caught: string; defeat: string; victory: string }
  >
  /** n은 직접 쓰는 스킬이면 쓸 수 있는 마지막 때의 가운데 카드 수, 자동 스킬이면 효과의 크기 */
  skills: Record<SkillId, { name: string; short: string; description: (n: number) => string }>
  items: Record<GoodsId, { name: string; description: (n: number) => string }>
  common: {
    back: string
    cancel: string
    settings: string
    outOf: (now: number, max: number) => string
    emptySlot: string
  }
  intro: {
    story: string
    records: string
    newRun: string
    resume: string
    /** null은 제한 없음 */
    revivesLeft: (n: number | null, max: number | null) => string
    noRevives: string
  }
  /** 난이도 고르기. 이름과 힌트는 난이도 1부터 차례로 */
  level: {
    label: string
    /** 테마를 고르는 줄의 이름표 */
    theme: string
    choose: string
    names: readonly [string, string, string, string, string]
    hints: readonly [string, string, string, string, string]
    foeHp: (hp: readonly number[]) => string
    cleared: string
    lockedBy: (level: number) => string
    /** 하던 런이 있을 때의 경고 */
    replaceRun: string
  }
  pick: {
    first: string
    more: string
    healed: (n: number) => string
    cost: (n: number) => string
    auto: string
    rare: string
    /** 스킬이 꽉 찼을 때의 제목과 안내 */
    swap: string
    full: (max: number) => string
    /** 새 스킬 대신 쉰다. 체력이 가득하면 skip */
    rest: (from: number, to: number) => string
    skip: string
    dropTitle: string
    incoming: string
    owned: string
    /** 낼 체력과 남는 체력 */
    price: (cost: number, left: number) => string
    /** 한 런에 한 번뿐인 스킬을 이미 썼을 때 설명 대신 보인다 */
    spent: string
  }
  meet: {
    count: (n: number, max: number) => string
    quote: (line: string) => string
    fight: string
  }
  battle: {
    round: (n: number) => string
    myHand: string
    hiddenSlot: string
    addedSlot: string
    noThirdSlot: string
    handName: (name: string, rank: string) => string
    damageIfWin: (n: number) => string
    cost: (n: number) => string
    catchChance: (percent: number) => string
    used: string
    /** 라운드에서 먼저 행동하는 쪽과 나중에 행동하는 쪽 */
    first: string
    foeFirst: string
    /** 내가 선공일 때 */
    askFirst: string
    /** 후공인 내가 상대의 투지 n에 답할 때 */
    askAnswer: (n: number) => string
    askAnswerHeld: string
    askBurnHeld: string
    hold: string
    burn: (n: number) => string
    fold: string
    foldDetail: (damage: number) => string
    /** 후퇴하면 체력이 다할 때 버튼에 적는다 */
    foldDown: string
    /** 방해받아 후퇴할 수 없을 때 */
    foldHeld: string
    foeThinking: string
    foeBurned: (n: number) => string
    foeHeld: string
    foeFolded: string
    chooseRank: string
    chooseSuit: string
    confirmAdd: (percent: number) => string
    chooseSwap: string
    confirmPeek: string
    useIt: string
    noOption: string
  }
  round: {
    /** 카드를 펼칠 때 상대 패의 이름표 */
    foeHand: string
    /** 상대가 쓰러진 순간 */
    foeDown: string
    wonWith: (hand: string) => string
    lostTo: (hand: string) => string
    tie: string
    youFolded: string
    foeFolded: string
    bothFolded: string
    caught: string
    power: string
    myHeat: string
    foeHeat: string
    /** 진 쪽이 태워 자기에게 돌아온 투지 */
    myHeatLost: string
    foeHeatLost: string
    /** 후퇴할 때 맞는 상대 투지의 일부 */
    myHeatFold: string
    foeHeatFold: string
    foldBase: string
    caughtBase: string
    suitPower: (suit: string) => string
    survived: (skill: string, hp: number) => string
    foeTakes: string
    youTake: string
    noDamage: string
    /** 이긴 쪽에 생긴 문양 효과 */
    suitForYou: Record<Exclude<Suit, 'damage'>, (n: number) => string>
    suitForFoe: Record<Exclude<Suit, 'damage'>, (n: number) => string>
    next: string
    finish: string
  }
  exchange: {
    title: string
    myHp: string
    nextFoe: string
    price: (n: number) => string
    bought: string
    rule: (min: number) => string
    leave: string
  }
  revive: {
    title: string
    body: (hp: number) => string
    /** null은 제한 없음 */
    left: (inRun: number | null, today: number | null) => string
    yes: string
    no: string
  }
  result: {
    won: string
    /** 이겼을 때 제목 아래의 한 줄. beatAll은 가장 높은 난이도를 이겼을 때 */
    beat: (foes: number) => string
    beatAll: string
    lost: string
    rounds: string
    skillUses: string
    caught: string
    times: (n: number) => string
    /** 이 난이도에서 가장 적은 라운드로 이긴 기록 */
    fewest: string
    newBest: string
    next: (level: number) => string
    again: string
    home: string
  }
  records: {
    title: string
    levels: string
    /** 이긴 런 / 끝낸 런 */
    score: (wins: number, runs: number) => string
    pureWins: (n: number) => string
    fewestRounds: (n: number) => string
    none: string
    best: string
    topDamage: string
    topHand: string
    foes: (met: number, all: number) => string
    foeScore: (won: number, lost: number) => string
    unknownFoe: string
  }
  settings: {
    title: string
    language: string
    speed: string
    speeds: Record<Speed, string>
    /** 3D를 초당 몇 번 그릴지. null은 화면이 되는 만큼 */
    frameRate: string
    frameRates: (n: number | null) => string
    handGuide: string
    suitGuide: string
    suitRule: string
    sound: string
    revives: Record<'perRun' | 'perDay', string>
    /** null은 제한 없음 */
    reviveCount: (n: number | null) => string
    on: string
    off: string
    exportSave: string
    importSave: string
    importAsk: string
    importYes: string
    importBad: string
    /** 더 새 버전에서 내보낸 파일 */
    importNewer: string
    install: string
    installLines: readonly string[]
    howTo: string
    howToLines: (maxBurn: number) => readonly string[]
    howToMore: string
    reset: string
    resetAsk: string
    resetYes: string
    home: string
  }
  /** 게임 밖의 일을 알리는 문구 */
  system: {
    /** 첫 화면에 띄우는 설치 권유. 설치 창을 열 수 없는 iPhone과 iPad에서는 방법을 알려 준다 */
    installAsk: string
    installHow: string
    install: string
    updateReady: string
    update: string
    updating: string
    saveFailed: string
    close: string
    /** 이 게임보다 새 버전이 쓴 저장을 만났을 때 */
    newerTitle: string
    newerBody: string
    startOver: string
    /** 오류로 화면을 그리지 못할 때 */
    crashTitle: string
    crashBody: string
    reopen: string
  }
}

/** 테마에서 카드에 관한 것만 떼어 낸 조각 */
export interface CardPack {
  colors: Pick<Theme['colors'], 'card'>
  text: Record<Lang, Pick<Strings, 'suits'> & { round: Pick<Strings['round'], 'suitForYou' | 'suitForFoe'> }>
}
