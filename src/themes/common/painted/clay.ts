/** 인물을 짧게 적기 위한 틀. 사람 얼굴, 소매, 자주 쓰는 치수를 모아 둔다. */
import type { Bounds } from '../../../stage/mesh.ts'
import { capsule, ellipsoid, tube, type Parts } from '../../../stage/sculpt.ts'
import type { Eye, Figure, Rig } from '../../../stage/types.ts'
import { assembleFigure, type HandLook } from './body.ts'

export const PI = Math.PI
/** 덩어리를 깎거나 겉만 칠하는 옵션. 색과 함께 펼쳐 쓴다 */
export const CARVE = { operation: 'subtract' } as const
export const PAINT = { operation: 'paint' } as const
const MOUTH_INSIDE = '#2c0e0c'

/** 같은 것을 여러 번 만든다 */
export function repeat<T>(count: number, make: (index: number) => T): T[] {
  return Array.from({ length: count }, (_, index) => make(index))
}

/** 둥글게 늘어놓는다 */
export function arrangeInRing<T>(count: number, make: (x: number, z: number, index: number) => T): T[] {
  return repeat(count, (index) => {
    const angle = (index / count) * PI * 2
    return make(Math.sin(angle), Math.cos(angle), index)
  })
}

export interface Skin {
  skin: string
  shade: string
  lips?: string
  /** 얼굴의 폭, 코의 크기 */
  width?: number
  nose?: number
  /** 이빨의 색 */
  teeth?: string
  /** 귀를 가리면 뺀다 */
  hasEars?: boolean
}
/** 사람 얼굴. 눈은 [0.18, 0.1], 입은 y -0.23에 온다 */
export const sculptFace = ({
  skin: color,
  shade,
  lips = shade,
  width = 1,
  nose = 1,
  hasEars = true,
}: Skin): Parts[] => [
  ellipsoid(0, 0.16, -0.05, 0.46 * width, 0.55, 0.5, { color }),
  ellipsoid(0, -0.15, 0.1, 0.36 * width, 0.31, 0.34, { color, blend: 0.12 }),
  ellipsoid(0.26 * width, -0.05, 0.27, 0.14, 0.12, 0.14, { color, isMirrored: true, blend: 0.08 }),
  ellipsoid(0.36 * width, -0.24, 0.27, 0.06, 0.08, 0.08, { ...CARVE, color, isMirrored: true, blend: 0.12 }),
  capsule([0.07, 0.21, 0.43], [0.33 * width, 0.26, 0.33], 0.07, 0.06, { color, isMirrored: true, blend: 0.07 }),
  ellipsoid(0.18, 0.1, 0.46, 0.14, 0.1, 0.13, { ...CARVE, color: shade, isMirrored: true, blend: 0.05 }),
  tube(
    [
      [0, 0.17, 0.44, 0.055],
      [0, 0.03, 0.55 + 0.04 * nose, 0.07 * nose],
      [0, -0.05, 0.56 + 0.05 * nose, 0.075 * nose],
    ],
    { color, blend: 0.06 },
  ),
  ellipsoid(0.07 * nose, -0.06, 0.53, 0.055 * nose, 0.045, 0.06, { color, isMirrored: true, blend: 0.03 }),
  capsule([-0.17, -0.235, 0.43], [0.17, -0.235, 0.43], 0.028, 0.028, { ...CARVE, color: MOUTH_INSIDE, blend: 0.02 }),
  capsule([-0.14, -0.205, 0.45], [0.14, -0.205, 0.45], 0.026, 0.026, { color: lips, blend: 0.02 }),
  hasEars
    ? [
        ellipsoid(0.47 * width, 0.04, -0.02, 0.06, 0.12, 0.08, { color, isMirrored: true, blend: 0.03 }),
        ellipsoid(0.51 * width, 0.04, 0.02, 0.03, 0.07, 0.04, {
          ...CARVE,
          color: shade,
          isMirrored: true,
          blend: 0.02,
        }),
      ]
    : [],
]
/** 사람 턱. 아랫입술과 이빨까지 빚는다 */
export const sculptChin = ({ skin: color, shade, lips = shade, width = 1, teeth }: Skin): Parts[] => [
  ellipsoid(0, -0.12, 0.2, 0.29 * width, 0.15, 0.25, { color }),
  ellipsoid(0, -0.2, 0.36, 0.13 * width, 0.1, 0.1, { color, blend: 0.08 }),
  ellipsoid(0, 0.02, 0.24, 0.18, 0.08, 0.18, { ...CARVE, color: MOUTH_INSIDE, blend: 0.03 }),
  capsule([-0.13, -0.03, 0.42], [0.13, -0.03, 0.42], 0.032, 0.032, { color: lips, blend: 0.02 }),
  teeth ? capsule([-0.1, 0.005, 0.38], [0.1, 0.005, 0.38], 0.026, 0.026, { color: teeth, blend: 0.01 }) : [],
]
/** 넓은 어깨와 가슴 */
export const sculptTrunk = (color: string, shoulder: string, width = 1): Parts[] => [
  ellipsoid(0, -0.72, 0, 0.72 * width, 0.86, 0.46, { color }),
  ellipsoid(0, -1.4, 0.02, 0.7 * width, 0.5, 0.46, { color, blend: 0.2 }),
  capsule([0.1, -0.1, 0], [0.8 * width, -0.17, 0], 0.24, 0.26, { color: shoulder, isMirrored: true, blend: 0.12 }),
]
/** 곧은 팔다리 한 마디 */
export const sculptLimb = (length: number, startRadius: number, endRadius: number, color: string): Parts =>
  capsule([0, 0, 0], [0, -length, 0], startRadius, endRadius, { color })

/** 손발의 한 마디를 담을 상자 */
function makeLimbBounds(length: number, halfWidth: number): Bounds {
  return [-halfWidth, -length - 0.35, -halfWidth, halfWidth, 0.45, halfWidth]
}

const DEFAULT_ARM = [0.92, 0.9] as const
const HEAD_BOUNDS: Bounds = [-1.05, -0.75, -0.95, 1.05, 1.35, 1.0]
const JAW_BOUNDS: Bounds = [-0.7, -0.75, -0.35, 0.7, 0.45, 1.0]
const TORSO_BOUNDS: Bounds = [-1.75, -1.8, -0.9, 1.75, 1.0, 1.05]
/** 관절과 눈의 자리를 적지 않으면 쓰는 값 */
const DEFAULT_RIG = {
  neck: [0, 0.68, 0.08],
  jaw: [0, -0.22, 0.04],
  shoulder: [0.86, -0.16, 0],
  eyeAt: [0.18, 0.1, 0.36],
  eyeRadius: 0.105,
} as const

/** 인물 하나를 적는 틀. 적지 않은 관절은 DEFAULT_RIG를 쓴다 */
interface Model extends Partial<Omit<Rig, 'eyes' | 'arm'>> {
  eyes: Rig['eyes'] | Eye
  head: Parts[]
  chin: Parts[]
  torso: Parts[]
  /** 위팔과 아래팔. 길이를 받아 -y로 뻗는다 */
  upper: (length: number) => Parts[]
  fore: (length: number) => Parts[]
  arm?: Rig['arm']
  hand: HandLook
  /** 큰 머리장식처럼 상자를 벗어날 때만 */
  headBox?: Bounds
  torsoBox?: Bounds
}
/** 적은 대로 인물을 빚는다 */
export function buildFigure({
  head,
  chin,
  torso,
  upper,
  fore,
  hand,
  headBox = HEAD_BOUNDS,
  torsoBox = TORSO_BOUNDS,
  eyes,
  arm = DEFAULT_ARM,
  ...joints
}: Model): Figure {
  const [upperLength, foreLength] = arm
  const rig: Rig = { ...DEFAULT_RIG, ...joints, arm, eyes: 'white' in eyes ? [eyes, eyes] : eyes }

  return assembleFigure(rig, {
    head: [head, headBox, 0.035],
    jaw: [chin, JAW_BOUNDS, 0.03],
    torso: [torso, torsoBox, 0.047],
    upper: [upper(upperLength), makeLimbBounds(upperLength, 0.5), 0.045],
    fore: [fore(foreLength), makeLimbBounds(foreLength, 0.45), 0.038],
    hand,
  })
}
