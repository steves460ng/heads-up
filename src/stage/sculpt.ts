/**
 * 찰흙처럼 더하고 깎을 덩어리를 만든다(SDF). 외부 모델 파일을 쓰지 않는다.
 * 메시로 바꾸는 일은 mesh.ts가 한다. 워커에서 돌리므로 three.js도 DOM도 쓰지 않는다.
 */
import type { Point3 } from './types.ts'

export type { Point3 }
/** 한 점에서 덩어리 표면까지의 거리. 안쪽이면 음수다 */
type Distance = (x: number, y: number, z: number) => number
type Operation = 'add' | 'subtract' | 'paint'

export interface ClayOptions {
  color?: string
  /** 앞의 덩어리와 이어 붙는 부드러움 */
  blend?: number
  /** 더하기, 깎기, 겉만 칠하기 */
  operation?: Operation
  /** 좌우로 똑같이 하나 더 만드는지 */
  isMirrored?: boolean
  /** 스스로 빛나는 정도 0~1 */
  glow?: number
  at?: Point3
  rotation?: Point3
  scale?: Point3
}

export interface Shape {
  getDistance: Distance
  /** 선형 색 [빨강, 초록, 파랑] */
  color: readonly number[]
  blend: number
  operation: Operation
  isMirrored: boolean
  glow: number
}
export type Parts = Shape | readonly Parts[]

/** 관의 마디: [x, y, z, 반지름] */
type TubePoint = readonly [number, number, number, number]

const DEFAULT_COLOR = '#888888'
const DEFAULT_BLEND = 0.08
/** 길이가 0인 캡슐에서 0으로 나누지 않게 한다 */
const TINY_LENGTH = 1e-9
const TINY_SLOPE = 1e-6

/** sRGB 한 칸(0~1)을 선형 값으로 바꾼다 */
function toLinear(channel: number): number {
  if (channel <= 0.04045) return channel / 12.92
  return ((channel + 0.055) / 1.055) ** 2.4
}

/** '#rrggbb'를 선형 색으로 바꾼다 */
function parseColor(hex: string): number[] {
  const channelStarts = [1, 3, 5]
  return channelStarts.map((start) => toLinear(parseInt(hex.slice(start, start + 2), 16) / 255))
}

/** x, y, z 순서로 돌리는 행렬을 만든다. 세로 우선 9칸이다 */
function makeRotationMatrix([angleX, angleY, angleZ]: Point3): number[] {
  const cosX = Math.cos(angleX)
  const sinX = Math.sin(angleX)
  const cosY = Math.cos(angleY)
  const sinY = Math.sin(angleY)
  const cosZ = Math.cos(angleZ)
  const sinZ = Math.sin(angleZ)

  return [
    cosY * cosZ,
    cosX * sinZ + sinX * cosZ * sinY,
    sinX * sinZ - cosX * cosZ * sinY,
    -cosY * sinZ,
    cosX * cosZ - sinX * sinZ * sinY,
    sinX * cosZ + cosX * sinZ * sinY,
    sinY,
    -sinX * cosY,
    cosX * cosY,
  ]
}

/** 거리 함수를 옮기고 돌리고 늘인다 */
function transformDistance(getDistance: Distance, { at, rotation, scale }: ClayOptions): Distance {
  if (!at && !rotation && !scale) return getDistance

  const [atX, atY, atZ] = at ?? [0, 0, 0]
  const [scaleX, scaleY, scaleZ] = scale ?? [1, 1, 1]
  const smallestScale = Math.min(scaleX, scaleY, scaleZ)
  const matrix = makeRotationMatrix(rotation ?? [0, 0, 0])

  return (worldX, worldY, worldZ) => {
    const x = worldX - atX
    const y = worldY - atY
    const z = worldZ - atZ
    const localX = (matrix[0]! * x + matrix[1]! * y + matrix[2]! * z) / scaleX
    const localY = (matrix[3]! * x + matrix[4]! * y + matrix[5]! * z) / scaleY
    const localZ = (matrix[6]! * x + matrix[7]! * y + matrix[8]! * z) / scaleZ
    // 가장 많이 줄인 축에 맞춰야 거리를 실제보다 길게 재지 않는다
    return getDistance(localX, localY, localZ) * smallestScale
  }
}

/** 거리 함수에 색과 붙이는 방법을 더해 덩어리로 만든다 */
function makeShape(getDistance: Distance, options: ClayOptions): Shape {
  return {
    getDistance: transformDistance(getDistance, options),
    color: parseColor(options.color ?? DEFAULT_COLOR),
    blend: options.blend ?? DEFAULT_BLEND,
    operation: options.operation ?? 'add',
    isMirrored: options.isMirrored ?? false,
    glow: options.glow ?? 0,
  }
}

/** 타원체. 가운데와 축마다의 반지름을 받는다 */
export function ellipsoid(
  centerX: number,
  centerY: number,
  centerZ: number,
  radiusX: number,
  radiusY: number,
  radiusZ: number,
  options: ClayOptions = {},
): Shape {
  const getDistance: Distance = (x, y, z) => {
    const ratioX = x / radiusX
    const ratioY = y / radiusY
    const ratioZ = z / radiusZ
    const depth = Math.sqrt(ratioX * ratioX + ratioY * ratioY + ratioZ * ratioZ)
    const slope = Math.sqrt((ratioX / radiusX) ** 2 + (ratioY / radiusY) ** 2 + (ratioZ / radiusZ) ** 2)
    if (slope < TINY_SLOPE) return -Math.min(radiusX, radiusY, radiusZ)
    return (depth * (depth - 1)) / slope
  }
  return makeShape(getDistance, { ...options, at: [centerX, centerY, centerZ] })
}

/** 두 점을 잇는 캡슐. 양 끝의 굵기가 달라도 된다 */
export function capsule(
  start: Point3,
  end: Point3,
  startRadius: number,
  endRadius: number,
  options: ClayOptions = {},
): Shape {
  const lengthX = end[0] - start[0]
  const lengthY = end[1] - start[1]
  const lengthZ = end[2] - start[2]
  const squaredLength = lengthX * lengthX + lengthY * lengthY + lengthZ * lengthZ || TINY_LENGTH

  const getDistance: Distance = (worldX, worldY, worldZ) => {
    const x = worldX - start[0]
    const y = worldY - start[1]
    const z = worldZ - start[2]
    const along = Math.min(1, Math.max(0, (x * lengthX + y * lengthY + z * lengthZ) / squaredLength))
    const radius = startRadius + (endRadius - startRadius) * along
    return Math.hypot(x - lengthX * along, y - lengthY * along, z - lengthZ * along) - radius
  }
  return makeShape(getDistance, options)
}

/** 모서리가 둥근 상자. 가운데와 축마다의 절반 길이, 모서리의 반지름을 받는다 */
export function box(
  centerX: number,
  centerY: number,
  centerZ: number,
  halfWidth: number,
  halfHeight: number,
  halfDepth: number,
  cornerRadius: number,
  options: ClayOptions = {},
): Shape {
  const getDistance: Distance = (x, y, z) => {
    const overX = Math.abs(x) - halfWidth + cornerRadius
    const overY = Math.abs(y) - halfHeight + cornerRadius
    const overZ = Math.abs(z) - halfDepth + cornerRadius
    const outside = Math.hypot(Math.max(overX, 0), Math.max(overY, 0), Math.max(overZ, 0))
    const inside = Math.min(Math.max(overX, overY, overZ), 0)
    return outside + inside - cornerRadius
  }
  return makeShape(getDistance, { ...options, at: [centerX, centerY, centerZ] })
}

/** 바닥에 눕힌 고리. 고리의 반지름과 관의 반지름을 받는다 */
export function torus(
  centerX: number,
  centerY: number,
  centerZ: number,
  ringRadius: number,
  tubeRadius: number,
  options: ClayOptions = {},
): Shape {
  const getDistance: Distance = (x, y, z) => Math.hypot(Math.hypot(x, z) - ringRadius, y) - tubeRadius
  return makeShape(getDistance, { ...options, at: [centerX, centerY, centerZ] })
}

/** 여러 마디로 휘는 관 */
export function tube(points: readonly TubePoint[], options: ClayOptions = {}): Parts {
  return points.slice(1).map((end, index) => {
    const start = points[index]!
    return capsule([start[0], start[1], start[2]], [end[0], end[1], end[2]], start[3], end[3], {
      blend: 0.06,
      ...options,
    })
  })
}

/** 덩어리들을 z축으로 기울여 옮긴다 */
export function move(parts: Parts, at: Point3, tilt = 0): Parts {
  if (!('getDistance' in parts)) return parts.map((part) => move(part, at, tilt))

  const cosine = Math.cos(tilt)
  const sine = Math.sin(tilt)
  const { getDistance } = parts
  const getMovedDistance: Distance = (worldX, worldY, worldZ) => {
    const x = worldX - at[0]
    const y = worldY - at[1]
    return getDistance(x * cosine + y * sine, y * cosine - x * sine, worldZ - at[2])
  }
  return { ...parts, getDistance: getMovedDistance }
}
