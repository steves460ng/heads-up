import { koStrings } from '../common/ko.ts'
import { apocalypseCards } from './cards.ts'
import { koCast } from './cast.ts'

export const ko = koStrings({
  head: { name: '아포칼립스', tagline: '읽고, 속이고, 불태워라' },
  resources: { hp: '체력', energy: '물자', heat: '광기' },
  cards: apocalypseCards.text.ko,
  opponents: koCast,
  skills: {
    addCard: '소매치기', raiseRank: '개조', changeSuit: '재활용', extraDamage: '쇠파이프', reduceDamage: '고철판', surviveOnce: '구사일생',
  },
  items: { safeFirstAdd: '연막탄', fullEnergy: '비상 배낭' },
  story: '문명이 무너진 뒤, 물과 연료를 둘러싼 다툼은 카드로 정한다. 총알이 카드보다 귀하기 때문이다.',
  ending: {
    normal: {
      title: '첫 한 모금',
      lines: [
        '녹슨 여왕이 두레박을 건넨다. 물은 차갑고 조금 녹 맛이 난다.',
        '목을 축이기도 전에 지평선에서 먼지가 인다. 더 거친 무리가 우물을 찾아온다.',
      ],
    },
    final: {
      title: '모두의 우물',
      lines: [
        '당신은 우물의 자물쇠를 부순다. 이제 누구나 물을 마신다.',
        '사람들이 줄을 서서 카드를 섞는다. 이번에는 싸움이 아니라 놀이다. 버려진 왕관에 싹이 텄다.',
      ],
    },
  },
  exchange: '암시장',
  revive: { title: '쓰러졌다', noun: '부활' },
})
