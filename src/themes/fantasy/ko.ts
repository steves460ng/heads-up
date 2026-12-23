import type { Strings } from '../types.ts'
import { koCast } from './cast.ts'

export const ko: Strings = {
  title: '신수의 패',
  tagline: '읽고, 속이고, 불태워라',
  suits: {
    damage: { name: '드래곤', effect: (n) => `피해 +${n}` },
    resource: { name: '타이거', effect: (n, heat) => `나는 마나 +${n}. 상대는 다음 라운드를 투지 ${heat}로 시작` },
    heal: { name: '피닉스', effect: (n) => `체력 ${n} 회복` },
    disrupt: { name: '크라켄', effect: () => '진 쪽은 다음 라운드 첫 공개 때 참기만 가능' },
  },
  ranks: { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' },
  hands: {
    highCard: '하이 카드',
    onePair: '원 페어',
    twoPair: '투 페어',
    threeOfAKind: '트리플',
    straight: '스트레이트',
    flush: '플러시',
    fullHouse: '풀하우스',
    fourOfAKind: '포카드',
    straightFlush: '스트레이트 플러시',
  },
  resources: { hp: '체력', energy: '마나', heat: '투지' },
  opponents: koCast,
  skills: {
    addCard: {
      name: '밑장빼기',
      short: '카드 +1',
      description: () => '숨긴 카드 1장을 손에 더한다. 쓸 때마다 들킬 확률이 오른다.',
    },
    raiseRank: { name: '랭크업', short: '숫자 +1', description: () => '첫 번째 공개에서만, 손 카드 1장의 숫자를 1 올린다.' },
    changeSuit: { name: '문양 변경', short: '문양 바꿈', description: () => '두 번째 공개까지, 손 카드 1장의 문양을 바꾼다.' },
    extraDamage: { name: '강타', short: '', description: (n) => `패를 공개해 이기면 피해 +${n}` },
    reduceDamage: { name: '방패', short: '', description: (n) => `패를 공개해 졌을 때 피해 -${n}. 쓰러질 공격은 막지 못한다.` },
    surviveOnce: { name: '기사회생', short: '', description: (n) => `쓰러질 때 체력 ${n}${josaRo(n)} 버틴다. 한 런에 1회.` },
  },
  items: {
    safeFirstAdd: { name: '시선 돌리기', description: (n) => `밑장빼기 첫 발각 ${n}%` },
    fullEnergy: { name: '마나 비축', description: (n) => `다음 전투를 마나 ${n}로 시작` },
  },
  common: {
    back: '돌아가기',
    cancel: '취소',
    settings: '설정',
    outOf: (now, max) => `${now} / ${max}`,
    hiddenCard: '뒤집힌 카드',
    emptySlot: '빈칸',
  },
  intro: {
    story: '신수의 카드를 모두 모으면 소원 하나가 이루어진다. 소원을 노리는 자들이 지하 투기장에 모였다.',
    newRun: '새 런',
    resume: '이어 하기',
    revivesLeft: (n, max) => `오늘 남은 부활 ${n} / ${max}`,
    replaceRun: '진행 중인 런이 사라진다. 새로 시작할까?',
    replaceYes: '새로 시작',
  },
  pick: {
    first: '스킬을 하나 고르자',
    more: '스킬을 하나 더 고르자',
    healed: (n) => `승리! 체력을 회복해 ${n}${josaI(n)} 됐다`,
    cost: (n) => `마나 ${n}`,
    auto: '자동',
    rare: '희귀',
  },
  meet: {
    count: (n, max) => `상대 ${n} / ${max}`,
    quote: (line) => `“${line}”`,
    fight: '대결 시작',
  },
  battle: {
    round: (n) => `라운드 ${n}`,
    myHand: '내 패',
    hiddenSlot: '숨긴 카드',
    addedSlot: '추가함',
    noThirdSlot: '',
    handName: (name, rank) => `${name} ${rank}`,
    damageIfWin: (n) => `지금 이기면 피해 ${n}`,
    cost: (n) => `마나 ${n}`,
    catchChance: (p) => `발각 ${p}%`,
    used: '사용함',
    askBurn: '투지를 얼마나 불태울까?',
    askBurnHeld: '방해받아 이번에는 참기만 할 수 있다',
    hold: '참기',
    burn: (n) => `+${n}`,
    fold: '후퇴',
    foldDetail: (n) => `피해 ${n}${josaEul(n)} 받고 라운드를 끝낸다`,
    foldLater: '두 번째 공개부터 고를 수 있다',
    foeThinking: '고민 중...',
    foeBurned: (n) => `투지 +${n}`,
    foeHeld: '참았다',
    foeFolded: '후퇴했다',
    chooseRank: '어느 카드의 숫자를 올릴까?',
    chooseSuit: '어떤 카드로 바꿀까?',
    confirmAdd: (p) => `숨긴 카드를 손에 더할까? 들킬 확률 ${p}%`,
    useIt: '쓴다',
    noOption: '지금 바꿀 수 있는 카드가 없다',
  },
  round: {
    wonWith: (hand) => `${hand}!`,
    lostTo: (hand) => `상대의 ${hand}`,
    tie: '비겼다',
    youFolded: '후퇴했다',
    foeFolded: '상대가 후퇴했다',
    bothFolded: '둘 다 후퇴했다',
    caught: '밑장빼기를 들켰다!',
    power: '족보',
    myHeat: '내 투지',
    foeHeat: '상대 투지',
    myHeatHalf: '무모한 내 투지의 절반',
    foeHeatHalf: '무모한 상대 투지의 절반',
    foldBase: '후퇴',
    caughtBase: '발각',
    suitPower: (suit) => `${suit}의 힘`,
    survived: (skill, hp) => `${skill}! 체력 ${hp}${josaRo(hp)} 버텼다`,
    foeTakes: '상대가 받는 피해',
    youTake: '내가 받는 피해',
    noDamage: '아무도 다치지 않았다',
    suitForYou: {
      resource: (n) => `타이거의 힘: 마나 +${n}`,
      heal: (n) => `피닉스의 힘: 체력 ${n} 회복`,
      disrupt: () => '크라켄의 힘: 상대는 다음 첫 공개에 참기만',
    },
    suitForFoe: {
      resource: (n) => `상대 타이거의 힘: 투지 ${n}로 시작`,
      heal: (n) => `상대 피닉스의 힘: 체력 ${n} 회복`,
      disrupt: () => '상대 크라켄의 힘: 나는 다음 첫 공개에 참기만',
    },
    next: '다음 라운드',
    finish: '계속',
  },
  exchange: {
    title: '피의 거래소',
    myHp: '내 체력',
    nextFoe: '다음 상대',
    price: (n) => `${n}`,
    bought: '구매함',
    rule: (min) => `거래 뒤 체력이 ${min}은 남아야 한다`,
    leave: '다음 상대에게',
  },
  revive: {
    title: '쓰러졌다',
    body: (hp) => `부활하면 체력 ${hp}${josaRo(hp)} 같은 상대와 처음부터 다시 싸운다. 스킬과 거래소 효과는 남는다.`,
    left: (n, perRun) => `오늘 남은 부활 ${n}회 · 한 런에 ${perRun}회`,
    yes: '부활한다',
    no: '여기서 끝낸다',
  },
  result: {
    won: '런 성공!',
    lost: '런 실패',
    rounds: '라운드',
    skillUses: '스킬 사용',
    caught: '들킨 횟수',
    times: (n) => `${n}`,
    again: '다시 하기',
    home: '처음으로',
  },
  settings: {
    title: '설정',
    language: '언어',
    speed: '게임 속도',
    speeds: { normal: '보통', fast: '빠르게' },
    handGuide: '족보와 위력',
    suitGuide: '네 문양의 힘',
    suitRule: '손에 같은 문양이 두 장 이상일 때 패를 공개해 이기면 발동한다.',
    howTo: '싸우는 법',
    howToLines: (max) => [
      `가운데 카드가 세 번에 나뉘어 공개된다. 그때마다 투지를 0~${max} 불태운다.`,
      '이기면 족보 위력 + 내 투지 + 상대 투지의 절반만큼 피해를 준다.',
      '투지를 많이 불태우면 졌을 때 더 아프게 맞는다.',
      '질 것 같으면 두 번째 공개부터 후퇴할 수 있다.',
    ],
    reset: '저장 데이터 초기화',
    resetAsk: '진행 중인 런, 부활 횟수, 설정이 모두 사라진다.',
    resetYes: '모두 지운다',
    home: '처음 화면으로',
  },
}

/** 숫자 뒤의 이/가 */
function josaI(n: number): string {
  return [2, 4, 5, 9].includes(n % 10) ? '가' : '이'
}

/** 숫자 뒤의 로/으로. 받침이 없거나 ㄹ이면 '로'. */
function josaRo(n: number): string {
  return [0, 3, 6].includes(n % 10) ? '으로' : '로'
}

/** 숫자 뒤의 을/를. 끝자리를 읽었을 때 받침이 있으면 '을'. */
function josaEul(n: number): string {
  return [2, 4, 5, 9].includes(n % 10) ? '를' : '을'
}
