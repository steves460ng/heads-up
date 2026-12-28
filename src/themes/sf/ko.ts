/** SF 테마의 한국어 문구 */
import { koStrings } from '../common/ko.ts'
import { sfCards } from './cards.ts'
import { koCast } from './cast.ts'

export const ko = koStrings({
  head: { name: 'SF', tagline: '읽고, 속이고, 불태워라' },
  resources: { hp: '선체', energy: '전력', heat: '출력' },
  cards: sfCards.text.ko,
  opponents: koCast,
  skills: {
    addCard: '데이터 조작',
    raiseRank: '오버클럭',
    changeSuit: '재프로그래밍',
    extraDamage: '과충전',
    reduceDamage: '방어막',
    swapCard: '재전송',
    peekCard: '스캔',
    foldBonus: '추적탄',
    healOnWin: '자가 수리',
    surviveOnce: '비상 전원',
  },
  items: { safeFirstAdd: '기록 삭제', fullEnergy: '예비 배터리' },
  story: '버려진 우주 정거장에서 매일 밤 시합이 열린다. 우승자는 정거장을 떠나는 마지막 우주선에 탄다.',
  exchange: '정비 도크',
  revive: { title: '기능 정지', noun: '재가동' },
})
