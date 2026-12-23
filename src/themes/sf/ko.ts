import { koStrings } from '../common/ko.ts'
import { sfCards } from './cards.ts'
import { koCast } from './cast.ts'

export const ko = koStrings({
  head: { name: 'SF', tagline: '읽고, 속이고, 불태워라' },
  resources: { hp: '선체', energy: '전력', heat: '출력' },
  cards: sfCards.text.ko,
  opponents: koCast,
  skills: {
    addCard: '데이터 조작', raiseRank: '오버클럭', changeSuit: '재프로그래밍', extraDamage: '과충전', reduceDamage: '방어막', surviveOnce: '비상 전원',
  },
  items: { safeFirstAdd: '기록 삭제', fullEnergy: '예비 배터리' },
  story: '버려진 우주 정거장에서 매일 밤 시합이 열린다. 우승자는 정거장을 떠나는 마지막 우주선에 탄다.',
  ending: {
    normal: {
      title: '새벽의 열쇠',
      lines: [
        '제독이 열쇠를 건넨다. 마지막 우주선에 시동이 걸린다.',
        '그런데 정거장에 아직 불 켜진 구역이 있다. 남은 이들을 두고 떠날 수는 없다.',
      ],
    },
    final: {
      title: '모두의 우주선',
      lines: [
        '우승자의 자리는 하나였다. 당신은 문을 열어 둔 채 모두를 태운다.',
        '제독이 정거장의 마지막 불을 끄고 올라탄다. 창밖으로 해 뜨는 행성이 다가온다.',
      ],
    },
  },
  exchange: '정비 도크',
  revive: { title: '기능 정지', noun: '재가동' },
})
