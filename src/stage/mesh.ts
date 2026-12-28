/**
 * 덩어리를 3D 메시로 바꾼다. 공간을 작은 칸으로 나눠, 표면이 지나는 칸마다 정점을 하나씩 두고 잇는다.
 * 계산이 길어 워커에서 돌리므로 three.js도 DOM도 쓰지 않는다.
 */
import type { Parts, Shape } from './sculpt.ts'
import type { MeshData, Point3 } from './types.ts'

/** 담을 상자: [x, y, z의 작은 쪽, x, y, z의 큰 쪽] */
export type Bounds = readonly [number, number, number, number, number, number]
type Visit = (column: number, row: number, layer: number) => void

/** 점마다 표면까지의 거리를 적어 둔 격자 */
interface Grid {
  origin: Point3
  cell: number
  /** 축마다의 점 개수 */
  counts: Point3
  distances: Float32Array
}

/** 정점의 자리와, 격자의 칸마다 놓인 정점의 번호(없으면 -1) */
interface Vertices {
  positions: number[]
  indexByCell: Int32Array
}

const DEFAULT_CELL = 0.04
/** 멀리 있는 곳을 한꺼번에 건너뛰는 덩이의 한 변(칸 수) */
const BLOCK = 6
/** 아직 재지 않은 점 */
const UNMEASURED = 1
/** 멀어서 재지 않고 안팎만 적은 점 */
const FAR = 0.999
/** 아무 덩어리도 없는 곳의 거리 */
const EMPTY_DISTANCE = 1e3
/** 겹쳐 담은 덩어리 묶음을 펼치는 깊이. 테마의 조형은 이보다 얕다 */
const MAX_NESTING = 9
/** 틈이 얼마나 막혔는지 재 보는 거리 */
const SHADE_REACHES = [0.06, 0.14, 0.28]
/** 막힌 정도의 합이 이만큼이면 가장 어둡다 */
const FULL_SHADE = 2.1

/** 칸의 여덟 꼭짓점 */
const CORNERS: readonly Point3[] = [
  [0, 0, 0],
  [1, 0, 0],
  [0, 1, 0],
  [1, 1, 0],
  [0, 0, 1],
  [1, 0, 1],
  [0, 1, 1],
  [1, 1, 1],
]
/** 칸의 열두 모서리. 꼭짓점의 번호 둘씩 */
const EDGES: readonly (readonly [number, number])[] = [
  [0, 1],
  [2, 3],
  [4, 5],
  [6, 7],
  [0, 2],
  [1, 3],
  [4, 6],
  [5, 7],
  [0, 4],
  [1, 5],
  [2, 6],
  [3, 7],
]
/** 축마다 이웃한 점과, 그 사이로 표면이 지날 때 이을 네 칸 */
const FACES: readonly { next: Point3; cells: readonly [Point3, Point3, Point3, Point3] }[] = [
  {
    next: [1, 0, 0],
    cells: [
      [0, -1, -1],
      [0, 0, -1],
      [0, 0, 0],
      [0, -1, 0],
    ],
  },
  {
    next: [0, 1, 0],
    cells: [
      [-1, 0, -1],
      [-1, 0, 0],
      [0, 0, 0],
      [0, 0, -1],
    ],
  },
  {
    next: [0, 0, 1],
    cells: [
      [-1, -1, 0],
      [0, -1, 0],
      [0, 0, 0],
      [-1, 0, 0],
    ],
  },
]

/** 0과 1 사이로 자른다 */
const clamp = (value: number) => Math.min(1, Math.max(0, value))

/** 덩어리까지의 거리. 좌우 대칭이면 오른쪽 것 하나로 잰다 */
function getShapeDistance(shape: Shape, x: number, y: number, z: number): number {
  return shape.getDistance(shape.isMirrored && x < 0 ? -x : x, y, z)
}

/** 지금까지의 표면에 덩어리가 섞이는 비율 0~1 */
function getBlendWeight(shape: Shape, surface: number, distance: number): number {
  if (shape.operation === 'add') return clamp(0.5 + (0.5 * (surface - distance)) / shape.blend)
  if (shape.operation === 'subtract') return clamp(0.5 - (0.5 * (surface + distance)) / shape.blend)
  return clamp(0.5 - distance / shape.blend)
}

/** 덩어리를 더하거나 깎은 뒤의 표면까지의 거리 */
function blendSurface(shape: Shape, surface: number, distance: number, weight: number): number {
  if (shape.operation === 'add') {
    return surface + (distance - surface) * weight - shape.blend * weight * (1 - weight)
  }
  if (shape.operation === 'subtract') {
    return surface + (-distance - surface) * weight + shape.blend * weight * (1 - weight)
  }
  return surface
}

/** 한 점에서 빚은 표면까지의 거리 */
function measureDistance(shapes: readonly Shape[], x: number, y: number, z: number): number {
  let surface = EMPTY_DISTANCE
  for (const shape of shapes) {
    // 칠하기는 모양을 바꾸지 않는다
    if (shape.operation === 'paint') continue
    const distance = getShapeDistance(shape, x, y, z)
    const weight = getBlendWeight(shape, surface, distance)
    surface = blendSurface(shape, surface, distance, weight)
  }
  return surface
}

/** 한 점의 색과 발광을 섞는다: [빨강, 초록, 파랑, 발광] */
function mixColor(shapes: readonly Shape[], [x, y, z]: Point3): [number, number, number, number] {
  let surface = EMPTY_DISTANCE
  let red = 0
  let green = 0
  let blue = 0
  let glow = 0
  for (const shape of shapes) {
    const distance = getShapeDistance(shape, x, y, z)
    const weight = getBlendWeight(shape, surface, distance)
    surface = blendSurface(shape, surface, distance, weight)

    const smoothWeight = weight * weight * (3 - 2 * weight)
    red += (shape.color[0]! - red) * smoothWeight
    green += (shape.color[1]! - green) * smoothWeight
    blue += (shape.color[2]! - blue) * smoothWeight
    glow += (shape.glow - glow) * smoothWeight
  }
  return [red, green, blue, glow]
}

/** 격자의 점을 x, y, z 순서로 돈다. 끝은 넣지 않는다 */
function forEachPoint(start: Point3, end: Point3, step: number, visit: Visit) {
  for (let layer = start[2]; layer < end[2]; layer += step) {
    for (let row = start[1]; row < end[1]; row += step) {
      for (let column = start[0]; column < end[0]; column += step) visit(column, row, layer)
    }
  }
}

/** 격자에서 점의 번호. 이웃 점과의 번호 차이를 구할 때도 쓴다 */
function getPointIndex({ counts }: Grid, column: number, row: number, layer: number): number {
  return column + counts[0] * (row + counts[1] * layer)
}

/** 상자를 덮는 빈 격자를 만든다 */
function makeGrid(bounds: Bounds, cell: number): Grid {
  const countPoints = (length: number) => Math.ceil(length / cell / BLOCK) * BLOCK + 1
  const counts: Point3 = [
    countPoints(bounds[3] - bounds[0]),
    countPoints(bounds[4] - bounds[1]),
    countPoints(bounds[5] - bounds[2]),
  ]
  const distances = new Float32Array(counts[0] * counts[1] * counts[2]).fill(UNMEASURED)
  return { origin: [bounds[0], bounds[1], bounds[2]], cell, counts, distances }
}

/** 덩이 하나의 거리를 잰다. 표면에서 멀면 안팎만 적는다 */
function measureBlock(grid: Grid, shapes: readonly Shape[], start: Point3) {
  const { origin, cell, distances } = grid
  const half = (BLOCK / 2) * cell
  // 덩이의 대각선 절반(1.733배)에, 섞인 거리가 부정확한 만큼 여유를 더한다
  const reach = half * 1.733 * 1.5 + 0.06
  const centerDistance = measureDistance(
    shapes,
    origin[0] + start[0] * cell + half,
    origin[1] + start[1] * cell + half,
    origin[2] + start[2] * cell + half,
  )
  const isFar = Math.abs(centerDistance) > reach
  const farValue = centerDistance > 0 ? FAR : -FAR
  const end: Point3 = [start[0] + BLOCK + 1, start[1] + BLOCK + 1, start[2] + BLOCK + 1]

  forEachPoint(start, end, 1, (column, row, layer) => {
    const index = getPointIndex(grid, column, row, layer)
    if (!isFar) {
      distances[index] = measureDistance(
        shapes,
        origin[0] + column * cell,
        origin[1] + row * cell,
        origin[2] + layer * cell,
      )
      return
    }
    // 이웃한 덩이가 이미 정확히 잰 점은 덮어쓰지 않는다
    if (distances[index] === UNMEASURED) distances[index] = farValue
  })
}

/** 칸 안에서 표면이 지나는 자리(0~1). 지나지 않으면 null */
function findSurfaceInCell(grid: Grid, column: number, row: number, layer: number): Point3 | null {
  const cellIndex = getPointIndex(grid, column, row, layer)
  const getCornerDistance = (corner: Point3) => grid.distances[cellIndex + getPointIndex(grid, ...corner)]!
  let insideCount = 0
  for (const corner of CORNERS) if (getCornerDistance(corner) < 0) insideCount++
  if (insideCount === 0 || insideCount === CORNERS.length) return null

  let sumX = 0
  let sumY = 0
  let sumZ = 0
  let crossings = 0
  for (const [startIndex, endIndex] of EDGES) {
    const start = CORNERS[startIndex]!
    const end = CORNERS[endIndex]!
    const startDistance = getCornerDistance(start)
    const endDistance = getCornerDistance(end)
    if (startDistance < 0 === endDistance < 0) continue
    const along = startDistance / (startDistance - endDistance)
    sumX += start[0] + (end[0] - start[0]) * along
    sumY += start[1] + (end[1] - start[1]) * along
    sumZ += start[2] + (end[2] - start[2]) * along
    crossings++
  }
  return [sumX / crossings, sumY / crossings, sumZ / crossings]
}

/** 표면이 지나는 칸마다 정점을 하나씩 둔다 */
function placeVertices(grid: Grid): Vertices {
  const { origin, cell, counts, distances } = grid
  const positions: number[] = []
  const indexByCell = new Int32Array(distances.length).fill(-1)

  forEachPoint([0, 0, 0], [counts[0] - 1, counts[1] - 1, counts[2] - 1], 1, (column, row, layer) => {
    const surface = findSurfaceInCell(grid, column, row, layer)
    if (!surface) return
    indexByCell[getPointIndex(grid, column, row, layer)] = positions.length / 3
    positions.push(
      origin[0] + (column + surface[0]) * cell,
      origin[1] + (row + surface[1]) * cell,
      origin[2] + (layer + surface[2]) * cell,
    )
  })
  return { positions, indexByCell }
}

/** 이웃한 정점 넷씩 이어 삼각형 두 개로 만든다 */
function connectVertices(grid: Grid, { indexByCell }: Vertices): number[] {
  const { counts, distances } = grid
  const triangles: number[] = []
  // 칸마다 다시 계산하지 않게 번호의 차이로 바꿔 둔다
  const faces = FACES.map(({ next, cells }) => ({
    nextOffset: getPointIndex(grid, ...next),
    cellOffsets: cells.map((cell) => getPointIndex(grid, ...cell)),
  }))

  const connectFace = (point: number, { nextOffset, cellOffsets }: (typeof faces)[number]) => {
    const isInside = distances[point]! < 0
    if (isInside === distances[point + nextOffset]! < 0) return
    const [first, second, third, fourth] = cellOffsets.map((offset) => indexByCell[point + offset]!) as [
      number,
      number,
      number,
      number,
    ]
    if (first < 0 || second < 0 || third < 0 || fourth < 0) return
    // 겉면이 늘 바깥을 보게 도는 방향을 고른다
    if (isInside) triangles.push(first, second, third, first, third, fourth)
    else triangles.push(first, third, second, first, fourth, third)
  }

  forEachPoint([1, 1, 1], [counts[0] - 1, counts[1] - 1, counts[2] - 1], 1, (column, row, layer) => {
    const point = getPointIndex(grid, column, row, layer)
    for (const face of faces) connectFace(point, face)
  })
  return triangles
}

/** 표면이 바라보는 방향 */
function findNormal(shapes: readonly Shape[], [x, y, z]: Point3, reach: number): Point3 {
  const slopeX = measureDistance(shapes, x + reach, y, z) - measureDistance(shapes, x - reach, y, z)
  const slopeY = measureDistance(shapes, x, y + reach, z) - measureDistance(shapes, x, y - reach, z)
  const slopeZ = measureDistance(shapes, x, y, z + reach) - measureDistance(shapes, x, y, z - reach)
  const length = Math.hypot(slopeX, slopeY, slopeZ) || 1
  return [slopeX / length, slopeY / length, slopeZ / length]
}

/** 틈에 든 그늘. 1이면 트인 곳, 0이면 꽉 막힌 곳 */
function measureShade(shapes: readonly Shape[], point: Point3, normal: Point3): number {
  let blocked = 0
  for (const reach of SHADE_REACHES) {
    const distance = measureDistance(
      shapes,
      point[0] + normal[0] * reach,
      point[1] + normal[1] * reach,
      point[2] + normal[2] * reach,
    )
    blocked += Math.max(0, reach - distance) / reach
  }
  return 1 - Math.min(1, blocked / FULL_SHADE)
}

/** 정점마다 방향, 색, 발광, 그늘을 구한다 */
function paintVertices(shapes: readonly Shape[], positions: readonly number[], cell: number) {
  const vertexCount = positions.length / 3
  const normal = new Float32Array(vertexCount * 3)
  const color = new Float32Array(vertexCount * 3)
  const glowShade = new Float32Array(vertexCount * 2)

  for (let vertex = 0; vertex < vertexCount; vertex++) {
    const point: Point3 = [positions[vertex * 3]!, positions[vertex * 3 + 1]!, positions[vertex * 3 + 2]!]
    const direction = findNormal(shapes, point, cell * 0.6)
    const [red, green, blue, glow] = mixColor(shapes, point)
    normal.set(direction, vertex * 3)
    color.set([red, green, blue], vertex * 3)
    glowShade.set([glow, measureShade(shapes, point, direction)], vertex * 2)
  }
  return { normal, color, glowShade }
}

/** 덩어리들을 메시로 바꾼다. cell은 한 칸의 크기로, 작을수록 곱고 느리다 */
export function buildMesh(parts: readonly Parts[], bounds: Bounds, cell = DEFAULT_CELL): MeshData {
  const shapes = (parts as unknown[]).flat(MAX_NESTING as 1) as Shape[]
  const grid = makeGrid(bounds, cell)
  const lastPoint: Point3 = [grid.counts[0] - 1, grid.counts[1] - 1, grid.counts[2] - 1]
  forEachPoint([0, 0, 0], lastPoint, BLOCK, (column, row, layer) => measureBlock(grid, shapes, [column, row, layer]))

  const vertices = placeVertices(grid)
  const triangles = connectVertices(grid, vertices)

  return {
    position: new Float32Array(vertices.positions),
    ...paintVertices(shapes, vertices.positions, cell),
    index: new Uint32Array(triangles),
  }
}
