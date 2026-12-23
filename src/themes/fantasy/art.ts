import type { Suit } from '../../core/cards.ts'
import type { Pix, Theme } from '../types.ts'
import { GOLD, paint } from '../common/paint.ts'
import { ranks } from '../common/ranks.ts'
import { opponents } from './faces.ts'

/** 왼쪽 절반만 그리고 좌우로 뒤집어 붙인다. */
const mirror = (half: readonly string[]) => half.map((row) => row + [...row].reverse().join(''))

const K = '#000000'
const W = '#f0f0f0'

/** 문양 그림은 모두 18×16. B 기본, S 그늘, L 밝은색 */
const suits: Record<Suit, Pix> = {
  damage: {
    colors: { B: '#209030', S: '#146020', L: '#48c050', K, W },
    rows: mirror([
      'L........',
      'BL.......',
      '.BL......',
      '.BBL.....',
      '..BBL....',
      '...BBBBBB',
      '..BBBBBLB',
      'BBBBBBBLB',
      'SBWKBBBBB',
      '.SWWBBBLB',
      '..SBBBBBB',
      '...BBBBBB',
      '...SBBKBB',
      '....BBBBB',
      '....SWBBW',
      '.....SBBB',
    ]),
  },
  resource: {
    colors: { B: '#e88020', S: '#a85010', K, W },
    rows: mirror([
      '.BB......',
      'BKBB.....',
      'BKKBBBBBB',
      'BBBBKBBKK',
      '.BBBKKBBK',
      '.BBBBBBBK',
      'KKBBBBBBB',
      '.BBWKBBBB',
      '.BBWWBBBB',
      'KKBBBBBBB',
      '.BBBBBWWW',
      'KKBBWWWKK',
      '.SBBWWWWK',
      '..SBWWKKW',
      '..SBBWWWW',
      '...SSBBBB',
    ]),
  },
  heal: {
    colors: { B: '#d02828', S: '#901818', L: '#f0a020', K },
    rows: mirror([
      'B........',
      'B........',
      'BB.......',
      'BB......B',
      'BBB....BB',
      'BBBB...BK',
      'BBBBB..BB',
      'SBBBBB.BB',
      '.SBBBBBBB',
      '.SBBBBBLL',
      '..SBBBLLL',
      '...SS.LLL',
      '.....BBLL',
      '....BB.LL',
      '..BBB..BL',
      '..B...BB.',
    ]),
  },
  disrupt: {
    colors: { B: '#2850d0', S: '#183080', L: '#5888f8', K, W },
    rows: mirror([
      '......BBB',
      '....BBBBB',
      '...BLLBBB',
      '..BBLBBBB',
      '..BBBBBBB',
      '..BWWBBBB',
      '..BWKBBBB',
      '..BBBBBBB',
      '...SBBBBB',
      'B...BBBBB',
      'B.B.BBBSB',
      'BBB.BB.BB',
      '...BB.BB.',
      'BBBB..B.B',
      '.....BB.B',
      '...BBB..B',
    ]),
  },
}

const flame = { R: '#e85010', Y: '#f8b020', W: '#f8f0a0' }

const heat: Theme['art']['heat'] = {
  on: [
    { colors: flame, rows: ['..R..', '.RR..', '.RYR.', 'RYYRR', 'RYWYR', 'RYWYR', '.RRR.'] },
    { colors: flame, rows: ['...R.', '..RR.', '.RYR.', 'RRYYR', 'RYWYR', 'RYWYR', '.RRR.'] },
  ],
  off: { colors: { R: '#383838' }, rows: ['..R..', '.RR..', '.RRR.', 'RRRRR', 'RRRRR', 'RRRRR', '.RRR.'] },
}

const heatLarge: Pix = {
  colors: flame,
  rows: [
    '....R....',
    '....RR...',
    '...RRR...',
    '.R.RRRR..',
    '.RRRYRR.R',
    'RRRYYYRRR',
    'RRYYYYYRR',
    'RRYYWYYRR',
    'RRYWWWYRR',
    '.RYWWWYR.',
    '..RRRRR..',
  ],
}

const skills: Theme['art']['skills'] = {
  addCard: {
    colors: { C: '#f0e0a0', E: '#b8a870', D: '#b01828', Y: '#f0c838', P: '#e8a070' },
    rows: [
      '....DDDDDDDD....',
      '...DDDDDDDDDD...',
      '...DDYDYDYDDD...',
      '...DDDYDYDYDD...',
      '...DDYDYDYDDD...',
      '...DDDYDYDYDD...',
      '...DDYDYDYDDD...',
      '...DDDDDDDDDD...',
      '................',
      '.CCCCCCCCCC.....',
      'CCCCCCCCCCCPPPP.',
      'CCCCCCCCCCPPPPPP',
      'EEEEEEEEEEPPPPPP',
      '...........PPPP.',
    ],
  },
  raiseRank: {
    colors: { B: '#28a898', L: '#70e0d0' },
    rows: [
      '.......LL.......',
      '......LBBL......',
      '.....LBBBBL.....',
      '....LBBBBBBL....',
      '...LBBBBBBBBL...',
      '..LBBBBBBBBBBL..',
      '......BBBB......',
      '......BBBB......',
      '......BBBB......',
      '......BBBB......',
      '................',
      '......BBBB......',
      '......BBBB......',
    ],
  },
  changeSuit: {
    colors: { G: '#209030', R: '#d02828', B: '#2850d0', O: '#e88020', W },
    rows: [
      'GGGGGGG..RRRRRRR',
      'GGGGGGG..RRRRRRR',
      'GG...GG..RR...RR',
      'GG...GG..RR...RR',
      'GGGGGGG..RRRRRRR',
      'GGGGGGG..RRRRRRR',
      '.......WW.......',
      '.......WW.......',
      'OOOOOOO..BBBBBBB',
      'OOOOOOO..BBBBBBB',
      'OO...OO..BB...BB',
      'OO...OO..BB...BB',
      'OOOOOOO..BBBBBBB',
      'OOOOOOO..BBBBBBB',
    ],
  },
  // 자리를 바꾸는 두 장의 카드
  swapCard: paint(({ box }) => {
    box(1, 0, 7, 9, '#f0e0a0'); box(3, 2, 3, 4, '#d02828'); box(1, 8, 7, 1, '#b8a870'); box(8, 5, 7, 9, '#a098f8'); box(10, 7, 3, 4, W); box(8, 13, 7, 1, '#5c50b0')
    box(10, 1, 4, 1, GOLD); box(13, 1, 1, 3, GOLD); box(12, 3, 3, 1, GOLD); box(2, 12, 4, 1, GOLD); box(2, 10, 1, 3, GOLD); box(1, 10, 3, 1, GOLD)
  }, 16, 14),
  // 빛을 뿜는 눈
  peekCard: paint(({ box, pair }) => {
    box(4, 4, 8, 7, W); pair(2, 5, 2, 5, W); pair(0, 7, 2, 1, W); box(5, 4, 6, 7, '#9048d8'); box(6, 5, 4, 5, '#c890f8'); box(7, 5, 2, 5, K); box(6, 5, 1, 1, W)
    box(7, 0, 2, 2, GOLD); pair(2, 1, 2, 2, GOLD); box(7, 12, 2, 2, GOLD); pair(2, 12, 2, 1, GOLD)
  }, 16, 14),
  // 날개 달린 장화
  foldBonus: paint(({ box }) => {
    box(6, 0, 6, 8, '#a87038'); box(6, 8, 9, 4, '#a87038'); box(6, 0, 6, 2, GOLD); box(5, 12, 11, 2, '#503018'); box(12, 8, 3, 1, '#d8a868'); box(10, 2, 2, 6, '#805028')
    box(0, 2, 6, 2, W); box(1, 4, 5, 2, W); box(2, 6, 4, 2, '#b8c0d0'); box(0, 10, 3, 1, '#d8a868'); box(1, 12, 3, 1, '#d8a868')
  }, 16, 14),
  // 심장으로 모이는 생명력
  healOnWin: paint(({ box, pair }) => {
    pair(4, 4, 3, 1, '#d82840'); box(3, 5, 10, 4, '#d82840'); box(4, 9, 8, 1, '#d82840'); box(5, 10, 6, 1, '#d82840'); box(6, 11, 4, 1, '#d82840'); box(7, 12, 2, 1, '#d82840'); box(5, 5, 2, 2, '#f8a0a0')
    pair(0, 2, 2, 2, '#70d060'); pair(1, 7, 1, 2, '#70d060'); pair(2, 11, 2, 2, '#70d060'); box(7, 0, 2, 2, '#70d060')
  }, 16, 14),
  extraDamage: {
    colors: { W, S: '#a0a8b8', G: '#ecc83c', B: '#8c5428', R: '#f07048' },
    rows: [
      '............WWW.',
      '...........WWWS.',
      '..R.......WWWS..',
      '...R.....WWWS...',
      '........WWWS....',
      'RR.....WWWS.....',
      '..G...WWWS......',
      '..GG.WWWS.......',
      '...GGWWS........',
      '....GGS....RR...',
      '...BBGG.........',
      '..BB..GG..R.....',
      '.BB........R....',
      'GB..............',
    ],
  },
  reduceDamage: {
    colors: { W, B: '#4878d8', S: '#284890', G: '#ecc83c' },
    rows: [
      '.GGGGGGGGGGGGGG.',
      '.GWBBBBGGBBBBSG.',
      '.GWBBBBGGBBBBSG.',
      '.GWBBBBGGBBBBSG.',
      '.GGGGGGGGGGGGGG.',
      '.GGGGGGGGGGGGGG.',
      '.GWBBBBGGBBBBSG.',
      '.GWBBBBGGBBBBSG.',
      '..GBBBBGGBBBSG..',
      '..GBBBBGGBBBSG..',
      '...GBBBGGBBSG...',
      '....GBBGGBSG....',
      '.....GGGGGG.....',
      '.......GG.......',
    ],
  },
  surviveOnce: {
    colors: { W, R: '#d82840', S: '#881830', Y: '#f8d848' },
    rows: [
      '..RRRR....RRRR..',
      '.RRRRRR..RRRRRR.',
      'RRWWRRRRRRRRRRRR',
      'RRWRRRRYYRRRRRRR',
      'RRRRRRYYRRRRRRRS',
      'RRRRRYYYYYRRRRRS',
      '.RRRRRRYYRRRRRS.',
      '..RRRRYYRRRRRS..',
      '...RRYYRRRRRS...',
      '....RYRRRRRS....',
      '.....RRRRRS.....',
      '......RRRS......',
      '.......RS.......',
      '................',
    ],
  },
}

const items: Theme['art']['items'] = {
  safeFirstAdd: {
    colors: { W, S: '#a0a0a0', B: '#2850d0', K },
    rows: [
      '.....WWWWWWW....',
      '...WWWWWWBBBWW..',
      '.WWWWWWWBBKKBWW.',
      'WWWWWWWWBKKKBBWW',
      'SWWWWWWWBBKKBWW.',
      '..SSWWWWWBBBWS..',
      '....SSSSSSSS....',
    ],
  },
  fullEnergy: {
    colors: { B: '#4078e8', S: '#2850b0', W },
    rows: [
      '.....BB.....',
      '.....BB.....',
      '....BBBB....',
      '....BBBB....',
      '...BBBBBB...',
      '..BBBBBBBB..',
      '..BBBBBBBB..',
      '.BWBBBBBBBB.',
      '.BWBBBBBBBS.',
      '.BWWBBBBBBS.',
      '.BBWWBBBBSS.',
      '..BBBBBBSS..',
      '...SSSSSS...',
    ],
  },
}

export const art: Theme['art'] = { suits, ranks, opponents, skills, items, heat, heatLarge }
