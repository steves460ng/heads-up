/** 여러 테마가 함께 쓰는 붓. 사각형을 겹쳐 도트 그림을 만든다. */
import type { Mood, Pix } from '../types.ts'

export const K = '#000000'
export const W = '#ececec'
export const RED = '#d02828'
export const GOLD = '#ecc83c'
export const LIME = '#5cd05c'
export const DARK = '#181820'
export const MOUTH = '#401010'
export const GRAY = '#989898'

/** 얼굴 도화지의 폭과 높이(도트) */
const WIDTH = 48
const HEIGHT = 49
/** 도트 한 글자로 쓸 기호. '.'은 빈칸, '#'은 화면이 색을 정하는 글자라 뺀다. */
const SYMBOLS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'

type Rect = (x: number, y: number, w: number, h: number, color: string) => void

export interface Brush {
  /** 사각형 하나 */
  box: Rect
  /** 좌우 대칭으로 두 개. x는 왼쪽 것의 위치 */
  pair: Rect
  /** 맞았을 때의 X자 눈. 좌우 대칭으로 두 개 */
  crosses: (x: number, y: number, color: string, size?: number) => void
}

/** 사각형을 차례로 겹쳐 그린다. 도화지 밖은 잘린다. */
export function paint(draw: (brush: Brush) => void, width = WIDTH, height = HEIGHT): Pix {
  const dots = Array.from({ length: height }, () => Array<string>(width).fill('.'))
  const symbols = new Map<string, string>()
  const box: Rect = (x, y, w, h, color) => {
    if (!symbols.has(color)) symbols.set(color, SYMBOLS[symbols.size]!)
    const symbol = symbols.get(color)!
    for (let j = Math.max(0, y); j < Math.min(height, y + h); j++) {
      for (let i = Math.max(0, x); i < Math.min(width, x + w); i++) dots[j]![i] = symbol
    }
  }
  const pair: Rect = (x, y, w, h, color) => {
    box(x, y, w, h, color)
    box(width - x - w, y, w, h, color)
  }
  draw({
    box,
    pair,
    crosses: (x, y, color, size = 7) => {
      for (let i = 0; i < size; i++) {
        pair(x + i, y + i, 2, 1, color)
        pair(x + size - 1 - i, y + i, 2, 1, color)
      }
    },
  })
  return { rows: dots.map((row) => row.join('')), colors: Object.fromEntries([...symbols].map(([c, s]) => [s, c])) }
}

/** 얼굴 하나를 표정 네 가지로 그린다. */
export const portrait = (draw: (brush: Brush, mood: Mood) => void): Record<Mood, Pix> => ({
  idle: paint((b) => draw(b, 'idle')),
  thinking: paint((b) => draw(b, 'thinking')),
  caught: paint((b) => draw(b, 'caught')),
  hit: paint((b) => draw(b, 'hit')),
})

/** 사람 꼴 머리. 바탕, 그늘, 밝은색 */
export function head({ box }: Brush, base: string, shade: string, light: string, x = 10, w = 28, top = 10, h = 34) {
  box(x + 2, top, w - 4, h, base)
  box(x, top + 3, w, h - 10, base)
  box(x + w - 4, top + 3, 4, h - 10, shade)
  box(x + w - 6, top + h - 7, 4, 5, shade)
  box(x + 4, top + h, w - 8, 2, shade)
  box(x + 1, top + 5, 2, 9, light)
}

/** 사람 꼴 눈. 고민하면 눈꺼풀을 내리고 옆을 보고, 놀라면 커지고, 맞으면 X가 된다. */
export function eyes({ box, pair, crosses }: Brush, mood: Mood, lid: string, y = 21, white = W, pupil = K) {
  if (mood === 'hit') return crosses(14, y - 1, pupil, 6)
  if (mood === 'caught') { pair(13, y - 2, 9, 9, white); return pair(17, y + 1, 2, 3, pupil) }
  pair(14, y, 7, 5, white)
  const x = mood === 'thinking' ? 0 : 3
  box(14 + x, y, 3, 5, pupil); box(27 + (x && 2), y, 3, 5, pupil)
  if (mood === 'thinking') pair(14, y, 7, 2, lid)
}

export function nose({ box }: Brush, shade: string, y = 26) { box(23, y, 3, 5, shade); box(21, y + 4, 6, 2, shade) }
