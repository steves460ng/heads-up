/** 인물이 함께 쓰는 손과 몸의 틀. 부위마다 관절을 원점으로 두고 따로 빚는다. 얼굴은 +z를 본다. */
import { cap, ell, mesh, tor, tube, type Parts } from '../../../../stage/sculpt.ts'
import type { Figure, Rig } from '../../../../stage/types.ts'

type Node = [number, number, number, number]
export interface HandLook {
  skin: string
  nail?: string
  /** 크기 */
  w?: number
  bony?: boolean
  ring?: string
}
/** 빚을 것, 담을 상자, 한 칸의 크기 */
type Clay = readonly [parts: readonly Parts[], bounds: readonly number[], cell: number]

/** 손. 손목이 원점이고 손가락은 -y 쪽. fist: 0 편 손, 1 주먹, 2 가리키기 */
function hand({ skin, nail, w = 1, bony = false, ring }: HandLook, fist: 0 | 1 | 2) {
  const L: Parts[] = [], pr = bony ? 0.055 : 0.085 * w, k = bony ? 0.03 : 0.07
  L.push(ell(0, -0.2 * w, 0, 0.2 * w, 0.22 * w, bony ? 0.07 : 0.12 * w, { c: skin }))
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.115 * w, l = [0.9, 1.05, 1, 0.78][i]! * w, y0 = -0.32 * w
    const pts: Node[] = fist && !(fist === 2 && i === 2)
      ? [[x, y0, 0.02, pr], [x, y0 - 0.12 * w, 0.12 * w, pr], [x * 0.95, y0 + 0.02, 0.24 * w, pr * 0.95], [x * 0.9, y0 + 0.12 * w, 0.17 * w, pr * 0.8]]
      : [[x, y0, 0, pr], [x * 1.25, y0 - 0.2 * l, 0.05 * w, pr * 0.95], [x * 1.4, y0 - (fist ? 0.5 : 0.36) * l, (fist ? 0.03 : 0.15) * w, pr * 0.75]]
    L.push(tube(pts, { c: skin, k }))
    if (bony) for (const p of pts.slice(0, 3)) L.push(ell(p[0], p[1], p[2], 0.066, 0.05, 0.066, { c: skin, k: 0.02 }))
    if (nail && (!fist || (fist === 2 && i === 2))) {
      const p = pts[2]!
      L.push(cap([p[0], p[1], p[2]], [p[0], p[1] - 0.12 * w, p[2] + 0.07 * w], pr * 0.6, 0.012, { c: nail, k: 0.02 }))
    }
  }
  L.push(tube(fist ? [[-0.17 * w, -0.14 * w, 0.03, pr], [-0.24 * w, -0.3 * w, 0.15 * w, pr], [-0.06 * w, -0.36 * w, 0.29 * w, pr * 0.85]]
    : [[-0.15 * w, -0.12 * w, 0.02, pr], [-0.31 * w, -0.25 * w, 0.08 * w, pr], [-0.36 * w, -0.4 * w, 0.14 * w, pr * 0.8]], { c: skin, k }))
  if (ring) L.push(tor(0.058 * w, -0.4 * w, 0.03, pr * 1.05, 0.03, { c: ring, k: 0.01 }))
  return mesh(L, [-0.62 * w, -1.05 * w, -0.25 * w, 0.5 * w, 0.12, 0.5 * w], 0.03 * Math.max(1, w * 0.85))
}

export const figure = (rig: Rig, clay: { head: Clay; jaw: Clay; torso: Clay; upper: Clay; fore: Clay; hand: HandLook }): Figure => ({
  rig,
  meshes: {
    head: mesh(...clay.head),
    jaw: mesh(...clay.jaw),
    torso: mesh(...clay.torso),
    upper: mesh(...clay.upper),
    fore: mesh(...clay.fore),
    hands: [hand(clay.hand, 0), hand(clay.hand, 1), hand(clay.hand, 2)],
  },
})
