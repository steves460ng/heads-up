/** 판타지 테마의 한국어 문구 */
import { koStrings } from '../common/ko.ts'
import { koCast } from './cast.ts'

export const ko = koStrings({
  head: { name: '판타지', tagline: '읽고, 속이고, 불태워라' },
  resources: { hp: '체력', energy: '마나', heat: '투지' },
  cards: {
    suits: {
      damage: { name: '드래곤', effect: (amount) => `피해 +${amount}` },
      resource: {
        name: '타이거',
        effect: (amount, foeHeat) => `나는 마나 +${amount}. 상대는 다음 라운드를 투지 ${foeHeat}로 시작`,
      },
      heal: { name: '피닉스', effect: (amount) => `체력 ${amount} 회복` },
      disrupt: { name: '크라켄', effect: () => '진 쪽은 다음 라운드 첫 선택 때 참기만 가능' },
    },
    round: {
      suitForYou: {
        resource: (amount) => `타이거의 힘: 마나 +${amount}`,
        heal: (amount) => `피닉스의 힘: 체력 ${amount} 회복`,
        disrupt: () => '크라켄의 힘: 상대는 다음 첫 선택에 참기만',
      },
      suitForFoe: {
        resource: (amount) => `상대 타이거의 힘: 투지 ${amount}로 시작`,
        heal: (amount) => `상대 피닉스의 힘: 체력 ${amount} 회복`,
        disrupt: () => '상대 크라켄의 힘: 나는 다음 첫 선택에 참기만',
      },
    },
  },
  opponents: koCast,
  skills: {
    addCard: '그림자손',
    raiseRank: '랭크업',
    changeSuit: '문양 변경',
    extraDamage: '강타',
    reduceDamage: '방패',
    swapCard: '운명 교환',
    peekCard: '꿰뚫는 눈',
    foldBonus: '추격',
    healOnWin: '흡수',
    surviveOnce: '기사회생',
  },
  items: { safeFirstAdd: '시선 돌리기', fullEnergy: '마나 비축' },
  story: '신수의 카드를 모두 모으면 소원 하나가 이루어진다. 소원을 노리는 자들이 지하 투기장에 모였다.',
  exchange: '피의 거래소',
  revive: { title: '쓰러졌다', noun: '부활' },
})
