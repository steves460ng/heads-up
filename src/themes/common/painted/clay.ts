/** 인물을 짧게 적기 위한 틀. 사람 얼굴, 소매, 자주 쓰는 치수를 모아 둔다. */
import { cap, ell, tube, type Parts, type V3 } from '../../../stage/sculpt.ts'
import type { Eye, Figure, Rig } from '../../../stage/types.ts'
import { figure, type HandLook } from './body.ts'

export const P = Math.PI
export const sub = { op: 'sub' } as const, paint = { op: 'paint' } as const
export const many = <T>(n: number, f: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => f(i))
/** 둥글게 늘어놓는다 */
export const round = <T>(n: number, f: (x: number, z: number, i: number) => T): T[] => many(n, (i) => f(Math.sin((i / n) * P * 2), Math.cos((i / n) * P * 2), i))

interface Skin {
  skin: string
  shade: string
  lips?: string
  /** 얼굴의 폭, 코의 크기 */
  w?: number
  nose?: number
  /** 이빨의 색 */
  teeth?: string
  /** 귀를 가리면 뺀다 */
  ears?: boolean
}
/** 사람 얼굴. 눈은 [0.18, 0.1], 입은 y -0.23에 온다 */
export const face = ({ skin: c, shade, lips = shade, w = 1, nose = 1, ears = true }: Skin): Parts[] => [
  ell(0, 0.16, -0.05, 0.46 * w, 0.55, 0.5, { c }), ell(0, -0.15, 0.1, 0.36 * w, 0.31, 0.34, { c, k: 0.12 }),
  ell(0.26 * w, -0.05, 0.27, 0.14, 0.12, 0.14, { c, m: 1, k: 0.08 }), ell(0.36 * w, -0.24, 0.27, 0.06, 0.08, 0.08, { ...sub, c, m: 1, k: 0.12 }),
  cap([0.07, 0.21, 0.43], [0.33 * w, 0.26, 0.33], 0.07, 0.06, { c, m: 1, k: 0.07 }), ell(0.18, 0.1, 0.46, 0.14, 0.1, 0.13, { ...sub, c: shade, m: 1, k: 0.05 }),
  tube([[0, 0.17, 0.44, 0.055], [0, 0.03, 0.55 + 0.04 * nose, 0.07 * nose], [0, -0.05, 0.56 + 0.05 * nose, 0.075 * nose]], { c, k: 0.06 }), ell(0.07 * nose, -0.06, 0.53, 0.055 * nose, 0.045, 0.06, { c, m: 1, k: 0.03 }),
  cap([-0.17, -0.235, 0.43], [0.17, -0.235, 0.43], 0.028, 0.028, { ...sub, c: '#2c0e0c', k: 0.02 }), cap([-0.14, -0.205, 0.45], [0.14, -0.205, 0.45], 0.026, 0.026, { c: lips, k: 0.02 }),
  ears ? [ell(0.47 * w, 0.04, -0.02, 0.06, 0.12, 0.08, { c, m: 1, k: 0.03 }), ell(0.51 * w, 0.04, 0.02, 0.03, 0.07, 0.04, { ...sub, c: shade, m: 1, k: 0.02 })] : [],
]
export const chin = ({ skin: c, shade, lips = shade, w = 1, teeth }: Skin): Parts[] => [
  ell(0, -0.12, 0.2, 0.29 * w, 0.15, 0.25, { c }), ell(0, -0.2, 0.36, 0.13 * w, 0.1, 0.1, { c, k: 0.08 }),
  ell(0, 0.02, 0.24, 0.18, 0.08, 0.18, { ...sub, c: '#2c0e0c', k: 0.03 }), cap([-0.13, -0.03, 0.42], [0.13, -0.03, 0.42], 0.032, 0.032, { c: lips, k: 0.02 }),
  teeth ? cap([-0.1, 0.005, 0.38], [0.1, 0.005, 0.38], 0.026, 0.026, { c: teeth, k: 0.01 }) : [],
]
/** 넓은 어깨와 가슴 */
export const trunk = (c: string, shoulder: string, w = 1): Parts[] => [
  ell(0, -0.72, 0, 0.72 * w, 0.86, 0.46, { c }), ell(0, -1.4, 0.02, 0.7 * w, 0.5, 0.46, { c, k: 0.2 }), cap([0.1, -0.1, 0], [0.8 * w, -0.17, 0], 0.24, 0.26, { c: shoulder, m: 1, k: 0.12 }),
]
/** 곧은 팔다리 한 마디 */
export const limb = (l: number, r1: number, r2: number, c: string): Parts => cap([0, 0, 0], [0, -l, 0], r1, r2, { c })

type Bounds = readonly [number, number, number, number, number, number]
interface Model extends Partial<Omit<Rig, 'eyes' | 'arm'>> {
  eyes: Rig['eyes'] | Eye
  head: Parts[]
  chin: Parts[]
  torso: Parts[]
  /** 위팔과 아래팔. 길이를 받아 -y로 뻗는다 */
  upper: (l: number) => Parts[]
  fore: (l: number) => Parts[]
  arm?: Rig['arm']
  hand: HandLook
  /** 큰 머리장식처럼 상자를 벗어날 때만 */
  headBox?: Bounds
  torsoBox?: Bounds
}
export function build({ head, chin: jaw, torso, upper, fore, hand, headBox = [-1.05, -0.75, -0.95, 1.05, 1.35, 1.0], torsoBox = [-1.75, -1.8, -0.9, 1.75, 1.0, 1.05], ...r }: Model): Figure {
  const [l, f] = r.arm ?? [0.92, 0.9]
  const limbBox = (n: number, w: number) => [-w, -n - 0.35, -w, w, 0.45, w]
  const shoulder: V3 = r.shoulder ?? [0.86, -0.16, 0]
  return figure(
    { neck: [0, 0.68, 0.08], jaw: [0, -0.22, 0.04], eyeAt: [0.18, 0.1, 0.36], eyeR: 0.105, ...r, shoulder, arm: [l, f], eyes: 'white' in r.eyes ? [r.eyes, r.eyes] : r.eyes },
    {
      head: [head, headBox, 0.035], jaw: [jaw, [-0.7, -0.75, -0.35, 0.7, 0.45, 1.0], 0.03], torso: [torso, torsoBox, 0.047],
      upper: [upper(l), limbBox(l, 0.5), 0.045], fore: [fore(f), limbBox(f, 0.45), 0.038], hand,
    },
  )
}
