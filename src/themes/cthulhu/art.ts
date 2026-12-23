import type { Pix, Theme } from '../types.ts'
import { DARK, GOLD, GRAY, K, paint, RED, W, type Brush } from '../common/paint.ts'
import { ranks } from '../common/ranks.ts'
import { cthulhuCards } from './cards.ts'
import { opponents } from './faces.ts'

const icon = (draw: (brush: Brush) => void, height = 14) => paint(draw, 16, height)

/** 집념은 보랏빛으로 타는 촛불 */
const candle = { B: '#7848e0', S: '#c8a8ff', C: '#e8e0c8', D: '#a09880' }
const heat: Theme['art']['heat'] = {
  on: [
    { colors: candle, rows: ['..B..', '.BB..', '.BSB.', '..S..', '.CCC.', '.CCD.', '.CCD.'] },
    { colors: candle, rows: ['..B..', '..BB.', '.BSB.', '..S..', '.CCC.', '.CCD.', '.CCD.'] },
  ],
  off: { colors: { B: '#383838' }, rows: ['.....', '.....', '.....', '..B..', '.BBB.', '.BBB.', '.BBB.'] },
}
const heatLarge: Pix = {
  colors: { ...candle, W: '#ffffff' },
  rows: ['....B....', '...BB....', '...BBB...', '..BBSBB..', '..BSWSB..', '...SWS...', '....S....', '..CCCCC..', '..CCCDD..', '..CCCDD..', '..CCCDD..'],
}

const TEAL = '#38b8a8'
const skills: Theme['art']['skills'] = {
  // 외투 안에 숨긴 카드
  addCard: icon(({ box }) => {
    box(0, 1, 16, 13, '#584838'); box(6, 1, 5, 13, '#281c14'); box(0, 1, 2, 13, '#806850'); box(14, 1, 2, 13, '#382c20')
    box(5, 3, 6, 8, '#d0dcc8'); box(7, 5, 2, 4, '#209860'); box(9, 7, 6, 2, '#d8a078'); box(9, 10, 5, 2, '#d8a078'); box(3, 6, 1, 1, GOLD); box(3, 10, 1, 1, GOLD)
  }),
  // 바닥에 그린 의식의 원과 촛불
  raiseRank: icon(({ box, pair }) => {
    box(4, 6, 8, 1, TEAL); box(4, 13, 8, 1, TEAL); pair(2, 7, 2, 1, TEAL); pair(2, 12, 2, 1, TEAL); pair(1, 8, 1, 4, TEAL)
    box(7, 8, 2, 4, TEAL); box(5, 9, 6, 1, TEAL); box(7, 2, 2, 5, W); box(7, 0, 2, 2, GOLD); pair(1, 4, 2, 4, W); pair(1, 2, 2, 2, GOLD)
  }),
  // 손가락이 촉수로 바뀌는 손
  changeSuit: icon(({ box }) => {
    box(4, 7, 8, 7, '#d8a078'); box(4, 1, 2, 7, '#d8a078'); box(7, 0, 2, 8, '#d8a078')
    box(10, 2, 2, 7, '#d070e0'); box(12, 0, 2, 3, '#d070e0'); box(14, 0, 2, 1, '#d070e0'); box(12, 8, 2, 3, '#d070e0'); box(13, 5, 3, 3, '#d070e0'); box(15, 4, 1, 1, '#d070e0'); box(10, 8, 2, 6, '#883898')
    box(1, 7, 3, 3, '#d8a078'); box(10, 4, 1, 1, W); box(13, 6, 1, 1, W)
  }),
  // 달과 뒤바뀐 별
  swapCard: icon(({ box }) => {
    box(4, 2, 6, 2, '#a098f8'); box(2, 4, 5, 6, '#a098f8'); box(4, 10, 6, 2, '#a098f8'); box(3, 3, 3, 8, '#a098f8'); box(8, 3, 3, 1, '#a098f8'); box(8, 10, 3, 1, '#a098f8')
    box(12, 5, 1, 5, GOLD); box(10, 7, 5, 1, GOLD); box(13, 1, 1, 3, W); box(12, 2, 3, 1, W); box(0, 12, 3, 1, W); box(1, 11, 1, 3, W)
  }),
  // 감은 눈 위에 뜬 눈
  peekCard: icon(({ box, pair }) => {
    box(4, 1, 8, 1, '#c8d0d8'); pair(2, 2, 2, 1, '#c8d0d8'); pair(0, 3, 2, 2, '#c8d0d8'); pair(2, 5, 2, 1, '#c8d0d8'); box(4, 6, 8, 1, '#c8d0d8'); box(2, 3, 12, 2, W); box(4, 2, 8, 4, W); box(6, 2, 4, 4, '#6040b8'); box(7, 3, 2, 2, K)
    pair(1, 10, 2, 1, '#788088'); pair(3, 11, 2, 1, '#788088'); box(5, 12, 6, 1, '#788088'); pair(2, 12, 1, 1, '#788088'); pair(5, 13, 1, 1, '#788088')
  }),
  // 가로등 밑에 선 그림자
  foldBonus: icon(({ box }) => {
    box(1, 0, 5, 1, '#a0a0a0'); box(1, 0, 1, 14, '#a0a0a0'); box(4, 1, 3, 3, GOLD); box(3, 4, 5, 1, '#806020')
    box(9, 2, 5, 2, '#d8a868'); box(8, 4, 7, 1, '#d8a868'); box(9, 5, 5, 2, '#604020'); box(10, 5, 1, 1, W); box(12, 5, 1, 1, W); box(8, 7, 7, 5, '#d8a868'); box(11, 7, 1, 5, '#906830'); box(9, 12, 2, 2, '#906830'); box(12, 12, 2, 2, '#906830')
  }),
  // 약병과 물방울
  healOnWin: icon(({ box, pair }) => {
    box(5, 0, 6, 2, '#a87840'); box(6, 2, 4, 2, '#a8d8e0'); box(3, 4, 10, 10, '#a8d8e0'); box(4, 7, 8, 6, '#40a840'); box(5, 8, 6, 4, W); box(7, 8, 2, 4, '#70d060'); box(5, 9, 6, 2, '#70d060'); box(4, 5, 1, 2, W); pair(0, 3, 1, 2, '#70d060')
  }),
  // 바늘을 꽂은 인형
  extraDamage: icon(({ box, pair }) => {
    box(5, 1, 6, 5, '#c8a878'); box(4, 6, 8, 4, '#c8a878'); pair(1, 6, 4, 2, '#c8a878'); pair(4, 10, 3, 4, '#c8a878'); pair(6, 3, 1, 1, K); box(6, 5, 4, 1, K)
    box(7, 7, 2, 2, RED)
    for (let i = 0; i < 6; i++) box(9 + i, 6 - i, 1, 1, W)
    box(14, 0, 2, 2, '#f07048'); box(0, 10, 4, 1, W); box(0, 9, 1, 3, '#f07048')
  }),
  // 별을 새긴 돌 부적
  reduceDamage: icon(({ box, pair }) => {
    box(4, 1, 8, 13, '#607080'); box(2, 3, 12, 9, '#607080'); box(4, 1, 8, 1, '#90a0b0'); pair(2, 11, 2, 1, '#384450')
    box(7, 3, 2, 9, '#78a8f0'); box(3, 6, 10, 2, '#78a8f0'); pair(5, 8, 2, 2, '#78a8f0'); pair(4, 10, 2, 1, '#78a8f0'); box(7, 6, 2, 2, W)
  }),
  // 촉수가 감싼 심장
  surviveOnce: icon(({ box, pair }) => {
    pair(3, 1, 4, 2, '#d82840'); box(2, 3, 12, 4, '#d82840'); box(3, 7, 10, 2, '#d82840'); box(5, 9, 6, 2, '#d82840'); box(7, 11, 2, 1, '#d82840'); box(4, 2, 2, 2, '#f090b0')
    box(0, 11, 5, 3, '#209860'); box(0, 5, 2, 7, '#209860'); box(2, 5, 6, 2, '#209860'); box(8, 6, 6, 2, '#209860'); box(14, 7, 2, 5, '#209860'); box(11, 11, 4, 3, '#209860'); box(10, 10, 2, 1, '#209860'); box(3, 6, 1, 1, W); box(9, 7, 1, 1, W); box(14, 9, 1, 1, W)
  }),
}

const items: Theme['art']['items'] = {
  // 안개에 잠긴 등대
  safeFirstAdd: icon(({ box }) => {
    box(6, 2, 4, 12, GRAY); box(6, 5, 4, 2, RED); box(6, 9, 4, 2, RED); box(5, 1, 6, 2, DARK); box(7, 1, 2, 2, GOLD); box(6, 0, 4, 1, GRAY)
    box(0, 5, 7, 2, '#c0ccd0'); box(9, 7, 7, 2, '#a8b8c0'); box(0, 10, 9, 2, '#d8e0e4'); box(4, 12, 12, 2, '#c0ccd0'); box(0, 1, 3, 1, '#a8b8c0')
  }),
  // 별과 별을 이은 지도
  fullEnergy: icon(({ box }) => {
    box(0, 1, 16, 12, '#283068'); box(0, 1, 2, 12, '#e8d8b0'); box(14, 1, 2, 12, '#e8d8b0')
    for (let i = 0; i < 4; i++) { box(4 + i, 4 + i, 1, 1, '#a8a0f0'); box(8 + i, 7 - i, 1, 1, '#a8a0f0') }
    box(8, 8, 1, 3, '#a8a0f0'); box(3, 3, 2, 2, W); box(7, 7, 2, 2, GOLD); box(11, 3, 2, 2, W); box(8, 10, 2, 2, W); box(4, 9, 1, 1, W); box(12, 8, 1, 1, W)
  }),
}

export const art: Theme['art'] = { suits: cthulhuCards.suits, ranks, opponents, skills, items, heat, heatLarge }
