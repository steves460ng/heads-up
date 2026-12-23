import type { Mood, Pix } from '../types.ts'

/** 얼굴 도화지의 크기(도트) */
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
function paint(draw: (brush: Brush) => void): Pix {
  const dots = Array.from({ length: HEIGHT }, () => Array<string>(WIDTH).fill('.'))
  const symbols = new Map<string, string>()
  const box: Rect = (x, y, w, h, color) => {
    if (!symbols.has(color)) symbols.set(color, SYMBOLS[symbols.size]!)
    const symbol = symbols.get(color)!
    for (let j = Math.max(0, y); j < Math.min(HEIGHT, y + h); j++) {
      for (let i = Math.max(0, x); i < Math.min(WIDTH, x + w); i++) dots[j]![i] = symbol
    }
  }
  const pair: Rect = (x, y, w, h, color) => {
    box(x, y, w, h, color)
    box(WIDTH - x - w, y, w, h, color)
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
