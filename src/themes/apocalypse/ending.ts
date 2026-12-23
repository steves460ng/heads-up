import { GOLD, W, type Brush } from '../common/paint.ts'
import { bands, disc, mound, scene } from '../common/scene.ts'
import type { Theme } from '../types.ts'

const RUST = '#a05028'
const RUST_DARK = '#603018'
const WATER = '#58b8f0'

/** 고철 지붕을 얹은 우물 */
function well({ box }: Brush, x: number, y: number, frame: 0 | 1) {
  box(x + 3, y + 6, 3, 30, RUST_DARK); box(x + 34, y + 6, 3, 30, RUST_DARK)
  box(x - 2, y + 3, 44, 4, RUST); box(x + 3, y, 34, 3, '#c06830'); box(x - 2, y + 6, 44, 1, RUST_DARK)
  box(x + 6, y + 11, 28, 2, '#786858'); box(x + 19, y + 13, 1, 7, '#d8c8a0')
  box(x + 15, y + 20 + frame, 10, 7, '#889098'); box(x + 15, y + 20 + frame, 10, 2, WATER); box(x + 23, y + 22 + frame, 2, 5, '#586068')
  box(x, y + 30, 40, 16, '#887868'); box(x, y + 30, 40, 2, '#b0a088')
  for (let r = 0; r < 3; r++) { box(x, y + 35 + r * 4, 40, 1, '#584838'); for (let i = 0; i < 4; i++) box(x + 4 + i * 10 + (r % 2) * 5, y + 32 + r * 4, 1, 4, '#584838') }
}

const sprout = ({ box }: Brush, x: number, y: number) => { box(x, y - 5, 1, 5, '#289040'); box(x - 3, y - 6, 3, 2, '#58c858'); box(x + 1, y - 7, 3, 2, '#58c858') }

/** 줄을 선 사람. 옷 색만 다르다. */
function person({ box }: Brush, x: number, y: number, h: number, coat: string, cup: boolean) {
  box(x + 1, y - h, 5, 5, '#c89068'); box(x + 1, y - h - 1, 5, 2, '#402818'); box(x, y - h + 5, 7, h - 9, coat)
  box(x + 1, y - 4, 2, 4, '#302820'); box(x + 4, y - 4, 2, 4, '#302820')
  if (cup) { box(x - 3, y - h + 7, 4, 2, coat); box(x - 5, y - h + 5, 3, 3, W); box(x - 5, y - h + 5, 3, 1, WATER) }
}

export const ending: Theme['art']['ending'] = {
  // 해 질 녘의 우물. 지평선에서 더 큰 무리가 온다
  normal: scene((b, frame) => {
    const { box } = b
    bands(b, [[16, '#401828'], [14, '#702828'], [12, '#a84020'], [10, '#d87028'], [6, '#f0a840'], [26, '#805030']])
    disc(b, 34, 54, 14, '#f8d060'); box(0, 58, 160, 26, '#805030'); box(0, 58, 160, 1, '#d89048')
    mound(b, 12, 46, 12, 4, 40, '#502020'); mound(b, 66, 50, 8, 6, 34, '#502020')
    // 먼지를 일으키는 차 세 대
    for (const [x, w] of [[104, 12], [122, 16], [144, 12]] as const) {
      box(x - 3, 54 - frame, w + 8, 5, '#a86838'); box(x, 51, w, 6, '#281818'); box(x + 3, 48, w - 6, 3, '#281818')
      box(x + 1, 57, 3, 2, '#000000'); box(x + w - 4, 57, 3, 2, '#000000'); box(x, 53, 2, 2, frame === 0 ? '#f8f0a0' : GOLD)
    }
    for (const [x, y, w] of [[8, 66, 14], [30, 76, 20], [112, 68, 16], [132, 78, 22], [94, 74, 8]] as const) box(x, y, w, 1, '#603820')
    well(b, 52, 34, frame)
    box(56, 80, 34, 2, '#603820')
  }),
  // 자물쇠를 부순 우물에 사람들이 모이고, 톱니바퀴 왕관에 싹이 튼다
  final: scene((b, frame) => {
    const { box } = b
    bands(b, [[20, '#3078b8'], [18, '#58a0d0'], [14, '#98c8d8'], [6, '#d8e0c0'], [26, '#907040']])
    disc(b, 136, 14, 8, '#f8f0a0')
    const drift = frame * 2
    for (const [x, y, w] of [[14, 12, 22], [18, 9, 12], [84, 18, 26], [90, 15, 14]] as const) box(x + drift, y, w, 3, W)
    mound(b, 20, 44, 14, 10, 64, '#688850'); mound(b, 126, 40, 18, 12, 80, '#587840'); box(0, 58, 160, 26, '#907040'); box(0, 58, 160, 2, '#78a048')
    for (const [x, y, w] of [[0, 62, 30], [44, 64, 22], [100, 62, 28], [120, 72, 40], [10, 78, 26], [66, 82, 40]] as const) box(x, y, w, 3, '#78a048')
    well(b, 26, 26, frame)
    person(b, 74, 73, 19, '#3868a8', true); person(b, 87, 72, 15, '#c84838', false); person(b, 99, 73, 20, '#589048', false); person(b, 113, 72, 17, '#c89830', false)
    for (const x of [8, 20, 70, 150]) sprout(b, x, 74)
    // 버려진 왕관
    disc(b, 137, 76, 8, '#b06838'); for (const [x, y] of [[135, 65], [135, 83], [126, 74], [145, 74]] as const) box(x, y, 5, 5, '#b06838')
    disc(b, 137, 76, 4, '#503020'); sprout(b, 137, 77); box(137, 66, 1, 8, '#289040'); box(133, 64 + frame, 4, 2, '#58c858'); box(138, 63 + frame, 4, 2, '#58c858')
  }),
}
