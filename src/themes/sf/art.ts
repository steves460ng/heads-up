import type { Pix, Theme } from '../types.ts'
import { DARK, GOLD, GRAY, K, paint, RED, W, type Brush } from '../common/paint.ts'
import { ranks } from '../common/ranks.ts'
import { sfCards } from './cards.ts'
import { opponents } from './faces.ts'

const CYAN = '#50e0f0'
const icon = (draw: (brush: Brush) => void, height = 14) => paint(draw, 16, height)

/** 출력은 추진기의 불꽃. 아래로 뿜는다. */
const jet = { S: '#a0a8b8', P: '#e040b0', L: '#f8a0e0', W: '#f8f8f8' }
const heat: Theme['art']['heat'] = {
  on: [
    { colors: jet, rows: ['SSSSS', '.SSS.', 'PLWLP', 'PLWLP', '.PLP.', '.PLP.', '..P..'] },
    { colors: jet, rows: ['SSSSS', '.SSS.', 'PLWLP', '.PWP.', '.PLP.', '..P..', '.....'] },
  ],
  off: { colors: { S: '#505058', D: '#303034' }, rows: ['SSSSS', '.SSS.', 'DDDDD', 'DDDDD', '.DDD.', '.DDD.', '..D..'] },
}
const heatLarge: Pix = {
  colors: jet,
  rows: ['SSSSSSSSS', '.SSSSSSS.', '..SSSSS..', '.PPLWLPP.', 'PPLWWWLPP', 'PPLWWWLPP', '.PPLWLPP.', '.PPLWLPP.', '..PPLPP..', '...PLP...', '....P....'],
}

const skills: Theme['art']['skills'] = {
  // 저장 장치에 끼워 넣은 조각
  addCard: icon(({ box }) => {
    box(1, 1, 13, 12, '#b08818'); box(2, 2, 11, 10, GOLD); box(4, 2, 7, 4, '#d0d8e0'); box(8, 3, 2, 2, DARK)
    box(3, 8, 9, 4, W); box(4, 9, 5, 1, DARK); box(10, 7, 6, 2, CYAN); box(12, 5, 2, 6, CYAN)
  }),
  // 회로 칩과 위쪽 화살표
  raiseRank: icon(({ box, pair }) => {
    for (const y of [3, 6, 9]) pair(0, y, 3, 1, GRAY)
    for (const x of [4, 7, 11]) { box(x, 0, 1, 2, GRAY); box(x, 12, 1, 2, GRAY) }
    box(2, 2, 12, 10, '#187868'); box(7, 3, 2, 8, W); box(6, 4, 4, 1, W); box(5, 5, 6, 1, W); box(4, 6, 2, 1, W); box(10, 6, 2, 1, W)
  }),
  // 코드가 적힌 창
  changeSuit: icon(({ box }) => {
    box(0, 0, 16, 14, '#883898'); box(1, 3, 14, 10, '#180820'); box(1, 1, 2, 1, RED); box(4, 1, 2, 1, GOLD); box(7, 1, 2, 1, '#48c050')
    box(2, 4, 5, 1, '#48c050'); box(4, 6, 7, 1, '#f09020'); box(4, 8, 4, 1, '#f06060'); box(9, 8, 4, 1, '#6090ff'); box(2, 10, 6, 1, W); box(9, 10, 2, 2, '#d070e0')
  }),
  // 전파를 타고 오가는 카드
  swapCard: icon(({ box }) => {
    box(0, 4, 7, 9, W); box(2, 6, 3, 3, '#5c50b0'); box(9, 1, 7, 9, '#a098f8'); box(11, 3, 3, 3, W)
    box(1, 1, 6, 1, CYAN); box(5, 0, 1, 3, CYAN); box(9, 12, 6, 1, CYAN); box(10, 11, 1, 3, CYAN)
  }),
  // 레이더 화면
  peekCard: icon(({ box, pair }) => {
    box(4, 0, 8, 14, '#104830'); pair(2, 1, 2, 12, '#104830'); pair(1, 3, 1, 8, '#104830')
    box(5, 0, 6, 1, W); pair(3, 1, 2, 1, W); pair(2, 2, 1, 2, W); pair(1, 4, 1, 6, W); pair(2, 10, 1, 2, W); pair(3, 12, 2, 1, W); box(5, 13, 6, 1, W)
    box(8, 2, 1, 5, '#48e070'); box(8, 7, 5, 1, '#48e070'); box(4, 7, 3, 1, '#288850'); box(7, 6, 2, 2, W); box(11, 4, 2, 2, RED)
  }),
  // 불을 뿜으며 쫓는 유도탄
  foldBonus: icon(({ box }) => {
    box(5, 5, 8, 4, '#d0d8e0'); box(13, 6, 2, 2, RED); box(5, 8, 8, 1, GRAY); box(4, 2, 3, 3, '#906830'); box(4, 9, 3, 3, '#906830'); box(9, 6, 2, 1, DARK)
    box(2, 5, 3, 4, '#f8b020'); box(0, 6, 2, 2, '#e85010'); box(10, 1, 5, 1, CYAN); box(14, 1, 1, 3, CYAN); box(10, 12, 5, 1, CYAN); box(14, 10, 1, 3, CYAN)
  }),
  // 톱니를 고치는 로봇 팔
  healOnWin: icon(({ box }) => {
    box(1, 6, 8, 6, '#70d060'); box(3, 4, 4, 10, '#70d060'); box(0, 8, 10, 2, '#70d060'); box(4, 8, 2, 2, DARK)
    box(13, 0, 3, 6, GRAY); box(9, 0, 5, 3, '#d0d8e0'); box(8, 2, 3, 3, GRAY); box(7, 5, 1, 2, CYAN); box(10, 5, 1, 2, CYAN); box(12, 9, 3, 1, W); box(13, 8, 1, 3, W)
  }),
  // 번개
  extraDamage: icon(({ box }) => {
    box(8, 0, 5, 2, '#f8e070'); box(6, 2, 5, 2, '#f8e070'); box(4, 4, 5, 2, '#f8e070'); box(2, 6, 11, 2, W); box(8, 8, 4, 2, '#f07048'); box(6, 10, 4, 2, '#f07048'); box(5, 12, 3, 2, '#f07048')
    box(0, 2, 2, 1, '#f07048'); box(14, 10, 2, 1, '#f07048'); box(13, 4, 2, 1, '#f07048'); box(1, 11, 2, 1, '#f07048')
  }),
  // 육각 방어막
  reduceDamage: icon(({ box, pair }) => {
    box(5, 0, 6, 1, W); pair(3, 1, 2, 1, W); pair(2, 2, 1, 2, W); pair(1, 4, 1, 6, W); pair(2, 10, 1, 2, W); pair(3, 12, 2, 1, W); box(5, 13, 6, 1, W)
    box(5, 1, 6, 12, '#4068a8'); pair(3, 2, 2, 10, '#4068a8'); pair(2, 4, 1, 6, '#4068a8')
    box(6, 3, 4, 1, CYAN); pair(4, 5, 1, 4, CYAN); box(6, 10, 4, 1, CYAN); box(7, 5, 2, 4, W)
  }),
  // 전원 단추
  surviveOnce: icon(({ box, pair }) => {
    pair(3, 2, 3, 2, '#f090b0'); pair(1, 4, 3, 6, '#f090b0'); pair(2, 9, 3, 2, '#f090b0'); box(4, 11, 8, 2, '#f090b0'); pair(4, 10, 2, 1, '#f090b0')
    box(7, 0, 2, 7, W)
  }),
}

const items: Theme['art']['items'] = {
  // 지운 기록
  safeFirstAdd: icon(({ box }) => {
    box(2, 0, 9, 14, W); box(11, 3, 3, 11, W); box(11, 0, 1, 3, GRAY); box(12, 2, 2, 1, GRAY)
    box(4, 3, 5, 1, GRAY); box(4, 5, 8, 1, GRAY); box(4, 7, 3, 1, GRAY)
    for (let i = 0; i < 6; i++) { box(7 + i, 7 + i, 2, 1, RED); box(13 - i, 7 + i, 2, 1, RED) }
  }),
  fullEnergy: icon(({ box }) => {
    box(5, 0, 6, 2, GRAY); box(3, 2, 10, 12, '#d0d8e0'); box(4, 3, 8, 10, K)
    for (const y of [3, 6, 9]) box(5, y + 1, 6, 2, GOLD)
    box(3, 2, 1, 12, W)
  }),
}

export const art: Theme['art'] = { suits: sfCards.suits, ranks, opponents, skills, items, heat, heatLarge }
