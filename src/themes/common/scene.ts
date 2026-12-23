/** 엔딩 그림. 얼굴과 같은 붓으로 더 넓은 도화지에 그린다. */
import type { Pix } from '../types.ts'
import { paint, type Brush } from './paint.ts'

export const SCENE = { width: 160, height: 84 }

/** 번갈아 보일 두 장면. draw의 두 번째 값이 0이면 첫 장면, 1이면 둘째 장면이다. */
export const scene = (draw: (brush: Brush, frame: 0 | 1) => void): readonly [Pix, Pix] => [
  paint((b) => draw(b, 0), SCENE.width, SCENE.height),
  paint((b) => draw(b, 1), SCENE.width, SCENE.height),
]

/** 채운 원. 위아래 끝에 점 하나만 튀어나오지 않게 조금 넓게 잡는다. */
export function disc({ box }: Brush, cx: number, cy: number, r: number, color: string) {
  for (let y = -r; y <= r; y++) {
    const half = Math.round(Math.sqrt(r * (r + 1) - y * y))
    box(cx - half, cy + y, half * 2 + 1, 1, color)
  }
}

/** 위로 갈수록 좁아지는 비탈. 꼭대기의 폭은 top, 바닥의 폭은 bottom */
export function mound({ box }: Brush, cx: number, y: number, h: number, top: number, bottom: number, color: string) {
  for (let i = 0; i < h; i++) {
    const w = Math.round(top + ((bottom - top) * i) / Math.max(1, h - 1))
    box(cx - (w >> 1), y + i, w, 1, color)
  }
}

/** 다른 도트 그림을 그대로 찍는다. color를 주면 한 색의 그림자로 찍는다. */
export function stamp({ box }: Brush, pix: Pix, x: number, y: number, color?: string) {
  pix.rows.forEach((row, j) => [...row].forEach((dot, i) => dot !== '.' && box(x + i, y + j, 1, 1, color ?? pix.colors[dot]!)))
}

/** 정해진 자리에 흩어진 별. 장면마다 다른 별이 밝아진다. */
export function stars({ box }: Brush, frame: 0 | 1, count: number, bottom: number, dim: string, bright: string) {
  for (let i = 0; i < count; i++) {
    let h = Math.imul(i + 1, 0x9e3779b1)
    h = Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0
    box(h % SCENE.width, (h >>> 12) % bottom, 1, 1, i % 2 === frame ? bright : dim)
  }
}

/** 바탕을 가로 띠로 채운다. [높이, 색]을 위에서부터 */
export function bands({ box }: Brush, list: readonly (readonly [number, string])[], y = 0) {
  for (const [h, color] of list) {
    box(0, y, SCENE.width, h, color)
    y += h
  }
}
