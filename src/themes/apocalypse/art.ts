import type { Pix, Theme } from '../types.ts'
import { DARK, GOLD, GRAY, K, paint, RED, W, type Brush } from '../common/paint.ts'
import { ranks } from '../common/ranks.ts'
import { apocalypseCards } from './cards.ts'
import { opponents } from './faces.ts'

const RUST = '#b85820'
const icon = (draw: (brush: Brush) => void, height = 14) => paint(draw, 16, height)

/** 광기는 눈이 번득이는 해골 */
const skull = (eye: string) => ({ B: '#d8e060', S: '#889020', E: eye, K })
const heat: Theme['art']['heat'] = {
  on: [
    { colors: skull(RED), rows: ['.BBB.', 'BBBBB', 'BEBEB', 'BEBEB', 'BBKBB', '.BBB.', '.S.S.'] },
    { colors: skull(GOLD), rows: ['.BBB.', 'BBBBB', 'BEBEB', 'BKBKB', 'BBKBB', '.BBB.', '.B.B.'] },
  ],
  off: { colors: { B: '#383838' }, rows: ['.BBB.', 'BBBBB', 'B.B.B', 'B.B.B', 'BB.BB', '.BBB.', '.B.B.'] },
}
const heatLarge: Pix = {
  colors: skull('#ff4020'),
  rows: ['..BBBBB..', '.BBBBBBB.', 'BBBBBBBBB', 'BKKBBBKKB', 'BKEBBBEKB', 'BKKBKBKKB', 'SBBBKBBBS', '.SBBBBBS.', '..BKBKB..', '..BKBKB..', '..SBSBS..'],
}

const skills: Theme['art']['skills'] = {
  // 주머니에서 카드를 빼는 손
  addCard: icon(({ box }) => {
    box(0, 6, 11, 8, '#5870a0'); box(0, 6, 11, 2, '#384868'); box(1, 9, 1, 1, GOLD); box(1, 12, 1, 1, GOLD)
    box(3, 1, 6, 7, '#d8c8a0'); box(5, 3, 2, 3, RED)
    box(8, 2, 4, 2, '#c88860'); box(8, 5, 5, 2, '#c88860'); box(11, 1, 5, 7, '#c88860'); box(13, 7, 3, 1, '#885030')
  }),
  // 렌치와 볼트
  raiseRank: icon(({ box }) => {
    box(9, 0, 3, 5, '#38b8a8'); box(13, 0, 3, 5, '#38b8a8'); box(9, 4, 7, 3, '#38b8a8')
    for (let i = 0; i < 7; i++) box(8 - i, 6 + i, 4, 2, i % 2 ? '#288878' : '#38b8a8')
    box(1, 1, 5, 5, GRAY); box(0, 2, 7, 3, GRAY); box(2, 2, 3, 3, DARK)
  }),
  // 돌고 도는 깡통
  changeSuit: icon(({ box }) => {
    box(5, 3, 6, 8, GRAY); box(5, 3, 6, 1, W); box(5, 10, 6, 1, '#606060'); box(5, 5, 6, 3, '#d070e0')
    box(2, 0, 9, 2, '#48c050'); box(1, 1, 2, 6, '#48c050'); box(0, 5, 4, 1, '#48c050'); box(1, 6, 2, 1, '#48c050')
    box(5, 12, 9, 2, '#48c050'); box(13, 7, 2, 6, '#48c050'); box(12, 8, 4, 1, '#48c050'); box(13, 7, 2, 1, '#48c050')
  }),
  // 맞바꾸는 통조림과 총알
  swapCard: icon(({ box }) => {
    box(0, 4, 6, 8, GRAY); box(0, 4, 6, 1, W); box(0, 6, 6, 3, '#a098f8'); box(11, 5, 3, 7, GOLD); box(11, 3, 3, 2, RUST); box(12, 2, 1, 1, RUST); box(11, 11, 3, 1, '#806010')
    box(3, 0, 9, 1, '#48c050'); box(10, 1, 1, 1, '#48c050'); box(11, 0, 1, 2, '#48c050'); box(5, 13, 9, 1, '#48c050'); box(5, 12, 1, 1, '#48c050')
  }),
  // 접이식 망원경
  peekCard: icon(({ box }) => {
    box(0, 8, 5, 4, '#806040'); box(4, 6, 5, 5, '#a87848'); box(8, 3, 6, 6, '#c89858'); box(13, 2, 2, 8, GOLD); box(15, 3, 1, 6, '#80d8f0'); box(4, 6, 1, 5, GOLD); box(8, 3, 1, 6, GOLD); box(0, 8, 1, 4, DARK)
    box(9, 4, 3, 1, W); box(6, 11, 1, 3, GRAY); box(9, 9, 1, 5, GRAY)
  }),
  // 이빨을 드러낸 사냥개
  foldBonus: icon(({ box }) => {
    box(1, 0, 3, 5, '#704820'); box(2, 3, 8, 8, '#a87038'); box(8, 5, 7, 3, '#a87038'); box(13, 4, 3, 2, K); box(8, 8, 6, 1, '#401010'); box(8, 10, 6, 2, '#a87038'); box(9, 8, 1, 1, W); box(11, 8, 1, 1, W); box(13, 8, 1, 2, W); box(10, 9, 1, 1, W)
    box(6, 4, 2, 2, '#ff4020'); box(1, 10, 7, 3, RED); box(4, 10, 1, 1, GOLD); box(2, 13, 5, 1, '#704820')
  }),
  // 감아 둔 붕대
  healOnWin: icon(({ box, pair }) => {
    box(3, 1, 9, 12, '#e8d8b0'); box(4, 0, 7, 1, '#e8d8b0'); box(2, 3, 11, 8, '#e8d8b0'); box(5, 4, 5, 6, '#b8a070'); box(6, 5, 3, 4, '#e8d8b0'); box(7, 6, 1, 2, DARK)
    box(9, 11, 7, 3, W); box(12, 12, 3, 1, '#b8a070'); pair(0, 1, 2, 2, '#70d060')
  }),
  // 휘두르는 쇠파이프
  extraDamage: icon(({ box }) => {
    for (let i = 0; i < 10; i++) { box(2 + i, 11 - i, 4, 2, '#a0a8b8'); box(2 + i, 11 - i, 1, 1, W) }
    box(11, 0, 5, 5, '#707888'); box(13, 1, 2, 2, DARK); box(1, 11, 4, 3, RUST)
    box(0, 3, 3, 1, '#f07048'); box(2, 0, 1, 3, '#f07048'); box(5, 1, 2, 1, '#f07048'); box(13, 9, 2, 1, '#f07048')
  }),
  // 못을 박은 고철판
  reduceDamage: icon(({ box }) => {
    box(0, 1, 9, 7, '#7088a8'); box(8, 0, 8, 8, '#506078'); box(1, 7, 7, 7, '#506078'); box(8, 7, 7, 6, '#8098b8')
    box(3, 3, 3, 2, RUST); box(11, 9, 3, 2, RUST)
    for (const [x, y] of [[1, 2], [7, 2], [14, 1], [9, 6], [2, 12], [6, 8], [13, 12], [9, 11]] as const) box(x, y, 1, 1, W)
  }),
  // 꿰매고 붕대를 감은 심장
  surviveOnce: icon(({ box, pair }) => {
    pair(2, 1, 4, 1, '#d82840'); pair(1, 2, 6, 1, '#d82840'); box(0, 3, 16, 4, '#d82840'); box(1, 7, 14, 2, '#d82840'); box(3, 9, 10, 1, '#d82840'); box(4, 10, 8, 1, '#d82840'); box(5, 11, 6, 1, '#d82840'); box(6, 12, 4, 1, '#d82840'); box(7, 13, 2, 1, '#d82840')
    for (let i = 0; i < 8; i++) box(4 + i, 9 - i, 3, 2, '#e8d8b0')
    box(3, 3, 1, 3, K); box(2, 4, 3, 1, K); box(11, 7, 1, 3, K); box(10, 8, 3, 1, K)
  }),
}

const items: Theme['art']['items'] = {
  safeFirstAdd: icon(({ box }) => {
    box(5, 6, 6, 8, '#607040'); box(5, 9, 6, 1, W); box(9, 6, 2, 8, '#384024'); box(6, 4, 4, 2, GRAY); box(10, 4, 3, 1, GOLD); box(13, 5, 1, 3, GOLD)
    box(1, 0, 6, 3, '#b0b0b0'); box(6, 1, 7, 3, '#d8d8d8'); box(0, 2, 3, 3, '#808080'); box(12, 0, 3, 3, '#a0a0a0')
  }),
  fullEnergy: icon(({ box, pair }) => {
    box(5, 0, 6, 2, '#584030'); box(3, 1, 10, 13, '#a07840'); box(3, 1, 10, 4, '#c8a068'); box(7, 4, 2, 3, GOLD); box(5, 8, 6, 5, '#785020'); box(5, 8, 6, 1, '#c8a068'); pair(1, 6, 2, 7, '#785020')
    box(1, 0, 2, 5, '#4090c0')
  }),
}

export const art: Theme['art'] = { suits: apocalypseCards.suits, ranks, opponents, skills, items, heat, heatLarge }
