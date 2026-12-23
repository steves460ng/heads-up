import type { Suit } from '../../core/cards.ts'
import { DARK, GOLD, W, type Brush } from '../common/paint.ts'
import { bands, disc, mound, scene, stamp } from '../common/scene.ts'
import type { Pix, Theme } from '../types.ts'

const STONE = '#38384a'
const STONE_LIGHT = '#50506a'
const STONE_DARK = '#20202e'

/** 벽돌 기둥 */
function pillar({ box }: Brush, x: number, top: number, w: number) {
  box(x, top, w, 70 - top, STONE); box(x, top, 2, 70 - top, STONE_LIGHT); box(x + w - 2, top, 2, 70 - top, STONE_DARK)
  box(x - 2, top - 3, w + 4, 4, STONE_LIGHT); box(x - 2, 67, w + 4, 4, STONE_LIGHT)
  for (let y = top + 8; y < 66; y += 9) box(x + 2, y, w - 4, 1, STONE_DARK)
}

function torch({ box }: Brush, x: number, y: number, frame: 0 | 1) {
  box(x, y, 3, 9, '#704020'); box(x - 1, y - 1, 5, 2, '#a06030')
  box(x - 1, y - 6, 5, 5, '#e85010'); box(x + frame, y - 9, 2, 4, '#e85010'); box(x, y - 5, 3, 4, '#f8b020'); box(x + 1, y - 3, 1, 2, W)
}

/** 가시가 셋인 왕관. x는 왼쪽 끝 */
function crown({ box }: Brush, x: number, y: number) {
  for (const [dx, h] of [[0, 6], [8, 9], [16, 6]] as const) box(x + dx, y + 9 - h, 4, h, GOLD)
  box(x, y + 8, 20, 6, GOLD); box(x, y + 13, 20, 1, '#a88020')
  box(x + 3, y + 10, 2, 2, '#48c050'); box(x + 9, y + 9, 2, 3, '#d02828'); box(x + 15, y + 10, 2, 2, '#48c050')
}

export function ending(suits: Record<Suit, Pix>): Theme['art']['ending'] {
  const beasts = [suits.damage, suits.resource, suits.heal, suits.disrupt]
  return {
    // 빛나는 네 장 사이에 아직 빈자리가 있다
    normal: scene((b, frame) => {
      const { box } = b
      bands(b, [[70, '#101018'], [14, STONE_DARK]])
      for (const x of [30, 78, 126]) { disc(b, x + 2, 30, 16, '#181826'); box(x - 14, 30, 33, 40, '#181826') }
      for (const x of [2, 146]) pillar(b, x, 8, 12)
      torch(b, 21, 32, frame); torch(b, 136, 32, frame === 0 ? 1 : 0)
      mound(b, 80, 62, 4, 84, 96, STONE_LIGHT); box(32, 66, 97, 8, STONE); box(26, 74, 109, 5, STONE_LIGHT); box(26, 79, 109, 5, STONE)
      const card = (x: number, y: number, pix: Pix) => {
        box(x - 1, y - 1, 24, 32, frame === 0 ? '#806820' : GOLD); box(x, y, 22, 30, '#f0e0a0'); stamp(b, pix, x + 2, y + 7)
      }
      const gap = (x: number, y: number) => {
        for (let i = 0; i < 22; i += 4) { box(x + i, y, 2, 1, STONE_LIGHT); box(x + i, y + 29, 2, 1, STONE_LIGHT) }
        for (let i = 0; i < 30; i += 4) { box(x, y + i, 1, 2, STONE_LIGHT); box(x + 21, y + i, 1, 2, STONE_LIGHT) }
      }
      card(28, 26, beasts[0]!); card(55, 18, beasts[1]!); gap(82, 18); card(109, 26, beasts[2]!)
    }),
    // 무너진 투기장에 아침이 들고, 빈 옥좌에 왕관만 남는다
    final: scene((b, frame) => {
      const { box } = b
      bands(b, [[14, '#302858'], [12, '#583878'], [12, '#a04878'], [12, '#e07050'], [10, '#f8a848'], [10, '#f8d878'], [14, '#403048']])
      disc(b, 80, 62, frame === 0 ? 25 : 27, '#f8c058'); disc(b, 80, 62, 21, '#f8f0b0')
      stamp(b, beasts[2]!, 18, frame === 0 ? 14 : 12); stamp(b, beasts[0]!, 44, frame === 0 ? 4 : 6)
      stamp(b, beasts[1]!, 98, frame === 0 ? 6 : 4); stamp(b, beasts[3]!, 124, frame === 0 ? 12 : 14)
      // 기둥은 아침 빛을 등지고 부서져 있다
      for (const [x, y, w] of [[0, 34, 10], [14, 50, 9], [137, 44, 9], [150, 30, 10]] as const) {
        box(x, y, w, 70 - y, DARK); box(x + 2, y - 3, w - 5, 3, DARK)
      }
      box(0, 70, 160, 14, '#282038'); box(0, 70, 160, 1, '#f8a848')
      // 옥좌
      box(66, 40, 28, 36, STONE_DARK); box(68, 42, 24, 24, '#602040'); box(62, 58, 5, 18, STONE_DARK); box(93, 58, 5, 18, STONE_DARK)
      box(65, 36, 4, 6, STONE_DARK); box(91, 36, 4, 6, STONE_DARK); box(62, 66, 36, 6, '#803050'); box(56, 76, 48, 8, STONE_DARK); box(56, 76, 48, 1, STONE_LIGHT)
      crown(b, 70, 52)
    }),
  }
}
