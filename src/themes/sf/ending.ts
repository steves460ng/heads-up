import { GOLD, W, type Brush } from '../common/paint.ts'
import { disc, scene, SCENE, stars } from '../common/scene.ts'
import type { Theme } from '../types.ts'

const HULL = '#b8c0d0'
const HULL_DARK = '#687890'
const CYAN = '#50e0f0'

/** 오른쪽을 향한 우주선. x, y는 왼쪽 위 */
function ship({ box }: Brush, x: number, y: number, power: number) {
  for (let i = 0; i < power; i++) {
    const h = Math.max(1, 8 - Math.floor((i * 8) / power))
    box(x - 1 - i, y + 13 - (h >> 1), 1, h, i < power / 3 ? W : i < (power * 2) / 3 ? '#f8a0e0' : '#e040b0')
  }
  box(x + 2, y, 8, 6, HULL_DARK); box(x + 6, y + 4, 10, 4, HULL_DARK); box(x + 2, y + 20, 8, 6, HULL_DARK); box(x + 6, y + 18, 10, 4, HULL_DARK)
  box(x, y + 8, 40, 10, HULL); box(x + 40, y + 9, 5, 8, HULL); box(x + 45, y + 11, 4, 5, HULL); box(x + 49, y + 12, 2, 3, HULL_DARK)
  box(x, y + 15, 42, 3, HULL_DARK); box(x, y + 8, 3, 10, '#404858'); box(x + 33, y + 9, 8, 4, CYAN); box(x + 34, y + 9, 3, 1, W)
  for (const dx of [8, 14, 20, 26]) box(x + dx, y + 11, 3, 2, GOLD)
}

/** 바퀴 꼴 정거장. lit이면 창에 불이 켜져 있다. */
function station(b: Brush, cx: number, cy: number, lit: (i: number) => boolean) {
  const { box } = b
  disc(b, cx, cy, 25, HULL_DARK); disc(b, cx, cy, 23, '#485468'); disc(b, cx, cy, 16, '#000000')
  box(cx - 17, cy - 1, 35, 3, HULL_DARK); box(cx - 1, cy - 17, 3, 35, HULL_DARK); disc(b, cx, cy, 6, HULL_DARK); disc(b, cx, cy, 4, '#485468')
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8 + 0.2
    box(cx + Math.round(Math.cos(a) * 20) - 1, cy + Math.round(Math.sin(a) * 20) - 1, 2, 2, lit(i) ? GOLD : '#202838')
  }
  box(cx - 1, cy - 1, 3, 3, lit(0) ? CYAN : '#202838')
}

export const ending: Theme['art']['ending'] = {
  // 시동을 건 우주선 앞에, 아직 불 켜진 구역이 있는 정거장
  normal: scene((b, frame) => {
    const { box } = b
    box(0, 0, SCENE.width, SCENE.height, '#000000')
    stars(b, frame, 46, 66, '#485468', W)
    station(b, 122, 32, (i) => i % 3 !== 0 || i === 0 || (i === 6 && frame === 0))
    box(0, 68, 160, 16, '#283040'); box(0, 68, 160, 2, HULL_DARK); box(0, 76, 160, 1, '#404858')
    for (let i = 0; i < 10; i++) box(4 + i * 16, 71, 8, 2, i % 2 === frame ? CYAN : '#205868')
    box(28, 60, 3, 8, '#404858'); box(54, 60, 3, 8, '#404858')
    ship(b, 20, 42, frame === 0 ? 4 : 7)
  }),
  // 모두를 태운 우주선이 해 뜨는 행성으로 떠나고, 정거장의 불은 꺼진다
  final: scene((b, frame) => {
    const { box } = b
    box(0, 0, SCENE.width, SCENE.height, '#000000')
    stars(b, frame, 60, 84, '#485468', W)
    station(b, 22, 24, () => false)
    disc(b, 138, 20, frame === 0 ? 9 : 10, '#f8c058'); disc(b, 138, 20, 7, '#f8f0b0')
    disc(b, 134, 146, 88, '#2060a8'); disc(b, 137, 149, 88, '#3888d8')
    // 바다 위의 땅과 구름
    for (const [x, y, w] of [[104, 70, 18], [100, 73, 26], [108, 76, 14], [138, 66, 16], [134, 69, 24], [142, 72, 18], [80, 80, 14]] as const) box(x, y, w, 3, '#40a060')
    for (const [x, y, w] of [[118, 64, 14], [122, 67, 8], [96, 78, 12], [128, 78, 20], [150, 76, 10]] as const) box(x, y, w, 1, W)
    ship(b, 66, 34, frame === 0 ? 26 : 32)
  }),
}
