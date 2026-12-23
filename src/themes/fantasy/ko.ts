import { koStrings } from '../common/ko.ts'
import { koCast } from './cast.ts'

export const ko = koStrings({
  head: { name: '판타지', tagline: '읽고, 속이고, 불태워라' },
  resources: { hp: '체력', energy: '마나', heat: '투지' },
  cards: {
    suits: {
      damage: { name: '드래곤', effect: (n) => `피해 +${n}` },
      resource: { name: '타이거', effect: (n, heat) => `나는 마나 +${n}. 상대는 다음 라운드를 투지 ${heat}로 시작` },
      heal: { name: '피닉스', effect: (n) => `체력 ${n} 회복` },
      disrupt: { name: '크라켄', effect: () => '진 쪽은 다음 라운드 첫 선택 때 참기만 가능' },
    },
    round: {
      suitForYou: {
        resource: (n) => `타이거의 힘: 마나 +${n}`,
        heal: (n) => `피닉스의 힘: 체력 ${n} 회복`,
        disrupt: () => '크라켄의 힘: 상대는 다음 첫 선택에 참기만',
      },
      suitForFoe: {
        resource: (n) => `상대 타이거의 힘: 투지 ${n}로 시작`,
        heal: (n) => `상대 피닉스의 힘: 체력 ${n} 회복`,
        disrupt: () => '상대 크라켄의 힘: 나는 다음 첫 선택에 참기만',
      },
    },
  },
  opponents: koCast,
  skills: {
    addCard: '그림자손', raiseRank: '랭크업', changeSuit: '문양 변경', extraDamage: '강타', reduceDamage: '방패', surviveOnce: '기사회생',
  },
  items: { safeFirstAdd: '시선 돌리기', fullEnergy: '마나 비축' },
  story: '신수의 카드를 모두 모으면 소원 하나가 이루어진다. 소원을 노리는 자들이 지하 투기장에 모였다.',
  ending: {
    normal: {
      title: '소원의 문턱',
      lines: [
        '에즈라드가 카드를 내려놓고 웃는다. 천 년 만에 처음이다.',
        '신수의 카드가 빛난다. 하지만 아직 빈자리가 있다. 더 강한 자가 나머지를 쥐고 있다.',
      ],
    },
    final: {
      title: '마지막 소원',
      lines: [
        '신수의 카드가 모두 모였다. 에즈라드가 묻는다. 무엇을 빌겠느냐?',
        '당신은 그를 놓아 달라고 빈다. 옥좌에는 왕관만 남고, 투기장에 처음으로 아침이 든다.',
      ],
    },
  },
  exchange: '피의 거래소',
  revive: { title: '쓰러졌다', noun: '부활' },
})
