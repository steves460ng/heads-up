/** 인물이 함께 쓰는 손과 몸의 틀. 부위마다 관절을 원점으로 두고 따로 빚는다. 얼굴은 +z를 본다. */
import { buildMesh, type Bounds } from '../../../stage/mesh.ts'
import { capsule, ellipsoid, torus, tube, type Parts } from '../../../stage/sculpt.ts'
import type { Figure, MeshData, Rig } from '../../../stage/types.ts'

export interface HandLook {
  skin: string
  nail?: string
  /** 크기 */
  width?: number
  isBony?: boolean
  ring?: string
}
/** 0 편 손, 1 주먹, 2 가리키기 */
type HandShape = 0 | 1 | 2
/** 손가락의 마디: [x, y, z, 반지름] */
type Knuckle = readonly [number, number, number, number]
/** 빚을 것, 담을 상자, 한 칸의 크기 */
type Clay = readonly [parts: readonly Parts[], bounds: Bounds, cell: number]
interface HandSize {
  width: number
  /** 손가락의 굵기 */
  radius: number
  blend: number
}

const FIST = 1
const POINT = 2
/** 가리킬 때 펴는 손가락의 번호 */
const POINTING_FINGER = 2
/** 손가락마다의 길이 비율 */
const FINGER_LENGTHS = [0.9, 1.05, 1, 0.78]

/** 구부린 손가락의 마디 */
function curlFinger(x: number, knuckleY: number, { width, radius }: HandSize): Knuckle[] {
  return [
    [x, knuckleY, 0.02, radius],
    [x, knuckleY - 0.12 * width, 0.12 * width, radius],
    [x * 0.95, knuckleY + 0.02, 0.24 * width, radius * 0.95],
    [x * 0.9, knuckleY + 0.12 * width, 0.17 * width, radius * 0.8],
  ]
}

/** 편 손가락의 마디. 가리킬 때는 더 곧게 편다 */
function stretchFinger(
  x: number,
  knuckleY: number,
  length: number,
  isPointing: boolean,
  { width, radius }: HandSize,
): Knuckle[] {
  const tipReach = isPointing ? 0.5 : 0.36
  const tipDepth = isPointing ? 0.03 : 0.15
  return [
    [x, knuckleY, 0, radius],
    [x * 1.25, knuckleY - 0.2 * length, 0.05 * width, radius * 0.95],
    [x * 1.4, knuckleY - tipReach * length, tipDepth * width, radius * 0.75],
  ]
}

/** 손가락 하나를 빚는다 */
function sculptFinger(finger: number, { skin, nail, isBony }: HandLook, handShape: HandShape, size: HandSize): Parts[] {
  const { width, radius, blend } = size
  const x = (finger - 1.5) * 0.115 * width
  const length = FINGER_LENGTHS[finger]! * width
  const knuckleY = -0.32 * width
  const isPointing = handShape === POINT && finger === POINTING_FINGER
  const isStretched = handShape === 0 || isPointing
  const knuckles = isStretched ? stretchFinger(x, knuckleY, length, isPointing, size) : curlFinger(x, knuckleY, size)

  const parts: Parts[] = [tube(knuckles, { color: skin, blend })]
  if (isBony) {
    for (const [jointX, jointY, jointZ] of knuckles.slice(0, 3)) {
      parts.push(ellipsoid(jointX, jointY, jointZ, 0.066, 0.05, 0.066, { color: skin, blend: 0.02 }))
    }
  }
  if (nail && isStretched) {
    const [tipX, tipY, tipZ] = knuckles[2]!
    const nailEnd = [tipX, tipY - 0.12 * width, tipZ + 0.07 * width] as const
    parts.push(capsule([tipX, tipY, tipZ], nailEnd, radius * 0.6, 0.012, { color: nail, blend: 0.02 }))
  }
  return parts
}

/** 엄지를 빚는다. 주먹이면 손가락 앞을 감싼다 */
function sculptThumb(skin: string, handShape: HandShape, { width, radius, blend }: HandSize): Parts {
  const foldedKnuckles: Knuckle[] = [
    [-0.17 * width, -0.14 * width, 0.03, radius],
    [-0.24 * width, -0.3 * width, 0.15 * width, radius],
    [-0.06 * width, -0.36 * width, 0.29 * width, radius * 0.85],
  ]
  const openKnuckles: Knuckle[] = [
    [-0.15 * width, -0.12 * width, 0.02, radius],
    [-0.31 * width, -0.25 * width, 0.08 * width, radius],
    [-0.36 * width, -0.4 * width, 0.14 * width, radius * 0.8],
  ]
  return tube(handShape === 0 ? openKnuckles : foldedKnuckles, { color: skin, blend })
}

/** 손을 빚는다. 손목이 원점이고 손가락은 -y 쪽으로 뻗는다 */
function sculptHand(look: HandLook, handShape: HandShape): MeshData {
  const { skin, width = 1, isBony = false, ring } = look
  const size: HandSize = { width, radius: isBony ? 0.055 : 0.085 * width, blend: isBony ? 0.03 : 0.07 }
  const palmDepth = isBony ? 0.07 : 0.12 * width

  const parts: Parts[] = [
    ellipsoid(0, -0.2 * width, 0, 0.2 * width, 0.22 * width, palmDepth, { color: skin }),
    FINGER_LENGTHS.map((_, finger) => sculptFinger(finger, look, handShape, size)),
    sculptThumb(skin, handShape, size),
  ]
  if (ring) parts.push(torus(0.058 * width, -0.4 * width, 0.03, size.radius * 1.05, 0.03, { color: ring, blend: 0.01 }))

  const bounds: Bounds = [-0.62 * width, -1.05 * width, -0.25 * width, 0.5 * width, 0.12, 0.5 * width]
  return buildMesh(parts, bounds, 0.03 * Math.max(1, width * 0.85))
}

/** 부위마다 메시로 바꿔 인물 하나로 묶는다 */
export function assembleFigure(
  rig: Rig,
  clay: { head: Clay; jaw: Clay; torso: Clay; upper: Clay; fore: Clay; hand: HandLook },
): Figure {
  return {
    rig,
    meshes: {
      head: buildMesh(...clay.head),
      jaw: buildMesh(...clay.jaw),
      torso: buildMesh(...clay.torso),
      upper: buildMesh(...clay.upper),
      fore: buildMesh(...clay.fore),
      hands: [sculptHand(clay.hand, 0), sculptHand(clay.hand, FIST), sculptHand(clay.hand, POINT)],
    },
  }
}
