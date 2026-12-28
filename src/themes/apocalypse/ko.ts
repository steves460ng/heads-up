/** 아포칼립스 테마의 한국어 문구 */
import { koStrings } from '../common/ko.ts'
import { apocalypseCards } from './cards.ts'
import { koCast } from './cast.ts'

export const ko = koStrings({
  head: { name: '아포칼립스', tagline: '읽고, 속이고, 불태워라' },
  resources: { hp: '체력', energy: '물자', heat: '광기' },
  cards: apocalypseCards.text.ko,
  opponents: koCast,
  skills: {
    addCard: '소매치기',
    raiseRank: '개조',
    changeSuit: '재활용',
    extraDamage: '쇠파이프',
    reduceDamage: '고철판',
    swapCard: '물물교환',
    peekCard: '망원경',
    foldBonus: '사냥개',
    healOnWin: '붕대',
    surviveOnce: '구사일생',
  },
  items: { safeFirstAdd: '연막탄', fullEnergy: '비상 배낭' },
  story: '문명이 무너진 뒤, 물과 연료를 둘러싼 다툼은 카드로 정한다. 총알이 카드보다 귀하기 때문이다.',
  exchange: '암시장',
  revive: { title: '쓰러졌다', noun: '부활' },
})
