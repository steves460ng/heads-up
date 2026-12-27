/**
 * 찰흙처럼 형태를 더하고 깎아서(SDF) 3D 메시를 만든다. 외부 모델 파일을 쓰지 않는다.
 * 계산이 길어 워커에서 돌리므로 three.js도 DOM도 쓰지 않는다.
 */
import type { MeshData } from './types.ts'

export type V3 = readonly [number, number, number]
type Dist = (x: number, y: number, z: number) => number
/** c 색, k 이어 붙는 부드러움, op 더하기·깎기·칠하기, m 좌우 대칭, e 발광, at·rot·s 변형 */
export interface Opt {
  c?: string
  k?: number
  op?: 'add' | 'sub' | 'paint'
  m?: 0 | 1
  e?: number
  at?: V3
  rot?: V3
  s?: V3
}
interface Prim {
  d: Dist
  c: number[]
  k: number
  op: 'add' | 'sub' | 'paint'
  m: boolean
  e: number
}
export type Parts = Prim | readonly Parts[]

const M = Math
/** '#rrggbb' → 선형 색 */
const rgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
/** x, y, z 순서로 돌리는 행렬. 세로 우선 9칸 */
function rotation([x, y, z]: V3): number[] {
  const [a, b, c, d, e, f] = [M.cos(x), M.sin(x), M.cos(y), M.sin(y), M.cos(z), M.sin(z)]
  return [c * e, a * f + b * e * d, b * f - a * e * d, -c * f, a * e - b * f * d, b * e + a * f * d, d, -b * c, a * c]
}

function prim(dist: Dist, o: Opt): Prim {
  const p: Prim = { d: dist, c: rgb(o.c ?? '#888888'), k: o.k ?? 0.08, op: o.op ?? 'add', m: !!o.m, e: o.e ?? 0 }
  if (o.at || o.rot || o.s) {
    const s = o.s ?? [1, 1, 1], ms = M.min(...s), at = o.at ?? [0, 0, 0]
    const e = rotation(o.rot ?? [0, 0, 0])
    p.d = (x, y, z) => {
      x -= at[0]; y -= at[1]; z -= at[2]
      return dist((e[0] * x + e[1] * y + e[2] * z) / s[0], (e[3] * x + e[4] * y + e[5] * z) / s[1], (e[6] * x + e[7] * y + e[8] * z) / s[2]) * ms
    }
  }
  return p
}
export const ell = (x: number, y: number, z: number, a: number, b: number, c: number, o: Opt = {}) =>
  prim((X, Y, Z) => {
    const u = X / a, v = Y / b, w = Z / c
    const k0 = M.sqrt(u * u + v * v + w * w)
    const k1 = M.sqrt((u / a) ** 2 + (v / b) ** 2 + (w / c) ** 2)
    return k1 < 1e-6 ? -M.min(a, b, c) : (k0 * (k0 - 1)) / k1
  }, { ...o, at: [x, y, z] })
export const cap = (a: V3, b: V3, r1: number, r2: number, o: Opt = {}) => {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], L = bx * bx + by * by + bz * bz || 1e-9
  return prim((x, y, z) => {
    x -= a[0]; y -= a[1]; z -= a[2]
    const h = M.min(1, M.max(0, (x * bx + y * by + z * bz) / L))
    return M.hypot(x - bx * h, y - by * h, z - bz * h) - (r1 + (r2 - r1) * h)
  }, o)
}
export const box = (x: number, y: number, z: number, a: number, b: number, c: number, r: number, o: Opt = {}) =>
  prim((X, Y, Z) => {
    const u = M.abs(X) - a + r, v = M.abs(Y) - b + r, w = M.abs(Z) - c + r
    return M.hypot(M.max(u, 0), M.max(v, 0), M.max(w, 0)) + M.min(M.max(u, v, w), 0) - r
  }, { ...o, at: [x, y, z] })
export const tor = (x: number, y: number, z: number, R: number, r: number, o: Opt = {}) =>
  prim((X, Y, Z) => M.hypot(M.hypot(X, Z) - R, Y) - r, { ...o, at: [x, y, z] })
/** 여러 마디로 휘는 관. pts: [x,y,z,r] */
export const tube = (pts: readonly (readonly [number, number, number, number])[], o: Opt = {}): Parts =>
  pts.slice(1).map((p, i) => {
    const q = pts[i]!
    return cap([q[0], q[1], q[2]], [p[0], p[1], p[2]], q[3], p[3], { k: 0.06, ...o })
  })
/** 한 덩어리를 z축으로 기울여 옮긴다 */
export const move = (parts: Parts, at: V3, tilt = 0): Parts => {
  if ('d' in parts) {
    const c = Math.cos(tilt), s = Math.sin(tilt), { d } = parts
    return { ...parts, d: (x, y, z) => { x -= at[0]; y -= at[1]; return d(x * c + y * s, y * c - x * s, z - at[2]) } }
  }
  return parts.map((p) => move(p, at, tilt))
}

const out = [0, 0, 0, 0]
function field(ps: readonly Prim[], x: number, y: number, z: number, col = false) {
  let d = 1e3, r = 0, g = 0, b = 0, e = 0
  for (let i = 0; i < ps.length; i++) {
    const p = ps[i], v = p.d(p.m && x < 0 ? -x : x, y, z), k = p.k
    let h
    if (p.op === 'add') {
      h = M.min(1, M.max(0, 0.5 + (0.5 * (d - v)) / k))
      d = d + (v - d) * h - k * h * (1 - h)
    } else if (p.op === 'sub') {
      h = M.min(1, M.max(0, 0.5 - (0.5 * (d + v)) / k))
      d = d + (-v - d) * h + k * h * (1 - h)
    } else {
      if (!col) continue
      h = M.min(1, M.max(0, 0.5 - v / k))
    }
    if (col) {
      h = h * h * (3 - 2 * h)
      r += (p.c[0] - r) * h; g += (p.c[1] - g) * h; b += (p.c[2] - b) * h; e += (p.e - e) * h
    }
  }
  if (col) { out[0] = r; out[1] = g; out[2] = b; out[3] = e }
  return d
}

/** bounds: [x0,y0,z0,x1,y1,z1], cell: 한 칸의 크기. 결과에는 색, 발광, 그늘(ao)이 들어 있다 */
export function mesh(parts: readonly Parts[], bounds: readonly number[], cell = 0.04): MeshData {
  const ps = (parts as unknown[]).flat(9 as 1) as Prim[]
  const [x0, y0, z0, x1, y1, z1] = bounds as [number, number, number, number, number, number]
  const B = 6
  const n = [x1 - x0, y1 - y0, z1 - z0].map((v) => M.ceil(v / cell / B) * B + 1)
  const [nx, ny, nz] = n as [number, number, number]
  const g = new Float32Array(nx * ny * nz).fill(1)
  const id = (i: number, j: number, k: number) => i + nx * (j + ny * k)
  const half = (B / 2) * cell, reach = half * 1.733 * 1.5 + 0.06
  for (let bk = 0; bk < nz - 1; bk += B) for (let bj = 0; bj < ny - 1; bj += B) for (let bi = 0; bi < nx - 1; bi += B) {
    const c = field(ps, x0 + bi * cell + half, y0 + bj * cell + half, z0 + bk * cell + half)
    const far = M.abs(c) > reach
    for (let k = bk; k <= bk + B; k++) for (let j = bj; j <= bj + B; j++) for (let i = bi; i <= bi + B; i++) {
      const q = id(i, j, k)
      if (far) { if (g[q] === 1) g[q] = c > 0 ? 0.999 : -0.999 }
      else g[q] = field(ps, x0 + i * cell, y0 + j * cell, z0 + k * cell)
    }
  }
  const vid = new Int32Array(nx * ny * nz).fill(-1), pos: number[] = [], idx: number[] = []
  const C: V3[] = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]]
  const E: (readonly [number, number])[] = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let s = 0
    for (let c = 0; c < 8; c++) if (g[id(i + C[c][0], j + C[c][1], k + C[c][2])] < 0) s++
    if (s === 0 || s === 8) continue
    let a = 0, b = 0, c = 0, m = 0
    for (const [p, q] of E) {
      const P = C[p], Q = C[q]
      const u = g[id(i + P[0], j + P[1], k + P[2])], v = g[id(i + Q[0], j + Q[1], k + Q[2])]
      if (u < 0 === v < 0) continue
      const t = u / (u - v)
      a += P[0] + (Q[0] - P[0]) * t; b += P[1] + (Q[1] - P[1]) * t; c += P[2] + (Q[2] - P[2]) * t; m++
    }
    vid[id(i, j, k)] = pos.length / 3
    pos.push(x0 + (i + a / m) * cell, y0 + (j + b / m) * cell, z0 + (k + c / m) * cell)
  }
  const quad = (a: number, b: number, c: number, d: number, f: boolean) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return
    if (f) idx.push(a, b, c, a, c, d)
    else idx.push(a, c, b, a, d, c)
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = g[id(i, j, k)] < 0
    if (a !== g[id(i + 1, j, k)] < 0) quad(vid[id(i, j - 1, k - 1)], vid[id(i, j, k - 1)], vid[id(i, j, k)], vid[id(i, j - 1, k)], a)
    if (a !== g[id(i, j + 1, k)] < 0) quad(vid[id(i - 1, j, k - 1)], vid[id(i - 1, j, k)], vid[id(i, j, k)], vid[id(i, j, k - 1)], a)
    if (a !== g[id(i, j, k + 1)] < 0) quad(vid[id(i - 1, j - 1, k)], vid[id(i, j - 1, k)], vid[id(i, j, k)], vid[id(i - 1, j, k)], a)
  }
  const N = pos.length / 3, nor = new Float32Array(N * 3), col = new Float32Array(N * 3), ex = new Float32Array(N * 2)
  const h = cell * 0.6
  for (let i = 0; i < N; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]
    let a = field(ps, x + h, y, z) - field(ps, x - h, y, z), b = field(ps, x, y + h, z) - field(ps, x, y - h, z), c = field(ps, x, y, z + h) - field(ps, x, y, z - h)
    const l = M.hypot(a, b, c) || 1
    a /= l; b /= l; c /= l
    nor.set([a, b, c], i * 3)
    let o = 0
    for (const s of [0.06, 0.14, 0.28]) o += M.max(0, s - field(ps, x + a * s, y + b * s, z + c * s)) / s
    field(ps, x, y, z, true)
    col.set([out[0], out[1], out[2]], i * 3)
    ex[i * 2] = out[3]
    ex[i * 2 + 1] = 1 - M.min(1, o / 2.1)
  }
  return { position: new Float32Array(pos), normal: nor, color: col, ex, index: new Uint32Array(idx) }
}
