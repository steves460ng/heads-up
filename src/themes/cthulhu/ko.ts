/** 크툴루 테마의 한국어 문구 */
import { koStrings } from '../common/ko.ts'
import { cthulhuCards } from './cards.ts'
import { koCast } from './cast.ts'

export const ko = koStrings({
  head: { name: '크툴루', tagline: '읽고, 속이고, 불태워라' },
  resources: { hp: '이성', energy: '영감', heat: '집념' },
  cards: cthulhuCards.text.ko,
  opponents: koCast,
  skills: {
    addCard: '밀반입',
    raiseRank: '의식',
    changeSuit: '변이',
    extraDamage: '저주',
    reduceDamage: '수호 부적',
    swapCard: '뒤바뀐 꿈',
    peekCard: '예지몽',
    foldBonus: '미행',
    healOnWin: '진정제',
    surviveOnce: '심연의 계약',
  },
  items: { safeFirstAdd: '짙은 안개', fullEnergy: '별자리 지도' },
  story: '안개가 걷히지 않는 항구 마을. 바다 밑에서 깨어나는 것을 다시 재우려면 카드로 이겨야 한다.',
  exchange: '심야 골동품점',
  revive: { title: '정신을 잃었다', noun: '각성' },
})
