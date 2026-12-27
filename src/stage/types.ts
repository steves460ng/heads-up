/** 3D 무대와 테마 사이의 약속. 무대는 인물의 이름을 모르고, 테마가 준 조형과 몸짓만 움직인다. */

export interface MeshData {
  position: Float32Array
  normal: Float32Array
  color: Float32Array
  /** 정점마다 [발광, 그늘] */
  ex: Float32Array
  index: Uint32Array
}

type V3 = readonly [number, number, number]
export interface Eye {
  white: string
  iris?: string
  /** 눈동자의 반지름. 없으면 빛나는 눈 */
  irisR?: number
  pupil?: number
  /** 발광 0~1 */
  glow?: number
}

/** 관절의 위치. 부위마다 관절을 원점으로 따로 빚는다. 얼굴은 +z를 본다 */
export interface Rig {
  neck: V3
  jaw: V3
  shoulder: V3
  /** 위팔과 아래팔의 길이 */
  arm: readonly [number, number]
  eyeAt: V3
  eyeR: number
  /** 화면 왼쪽 눈, 오른쪽 눈 */
  eyes: readonly [Eye, Eye]
  lid?: string
  brow?: { c: string; at: V3; w: number; r: number }
}

/** hands는 편 손, 주먹, 가리키는 손. 카드를 든 손은 주먹을 좌우로 뒤집어 쓴다 */
export interface Figure {
  rig: Rig
  meshes: { head: MeshData; jaw: MeshData; torso: MeshData; upper: MeshData; fore: MeshData; hands: readonly [MeshData, MeshData, MeshData] }
}

/**
 * 몸의 상태. 머리(h) 몸(t) 자유로운 손(r) 카드를 든 손(l)의 위치와 각도, 표정.
 * hand는 자유로운 손의 모양(0 편 손, 1 주먹, 2 가리키기), sq는 몸이 눌리는 정도, fire는 손의 불꽃
 */
export const BASE_POSE = {
  hx: 0, hy: 0, hz: 0, hf: 0, tx: 0.04, ty: 0, tz: 0, by: 0, bz: 0, sq: 0,
  rx: -0.82, ry: -1.24, rz: 1.12, ra: -Math.PI / 2, rb: Math.PI, rc: -0.35, hand: 0,
  lx: 0.86, ly: -0.72, lz: 1.12, la: Math.PI - 0.25, lb: 0, lc: 0.15,
  jaw: 0, bh: 0, ba: 0, lid: 0.12, ex: 0, ey: -0.05, fire: 0,
}
export type Pose = typeof BASE_POSE

/** 한 동작의 마디: 시작하는 때(초), 바뀌는 자세, 식탁을 내리치는지 */
export type Key = readonly [at: number, pose: Partial<Pose>, slam?: 'slam']
export type ActName = 'think' | 'burn' | 'show' | 'notice' | 'hit' | 'win' | 'fold' | 'fall'
export type Cue = ActName | 'idle'

export interface Actor {
  /** 움직임의 빠르기(용수철 세기)와 되튐. 1이면 되튀지 않는다 */
  spring: number
  damping: number
  light: { key: string; fill: string; rim: string; fire: string }
  idle: Partial<Pose>
  /** 가만히 있을 때의 버릇: [빠르기, 크기]. dart는 눈을 굴리는 정도, shiver는 떨림 */
  life: { breath: readonly [number, number]; sway: readonly [number, number]; nod?: number; dart?: number; shiver?: number; chatter?: number; wobble?: number }
  /** 투지의 불꽃이 손바닥 위에 뜨는 높이 */
  palm?: number
  acts: Record<ActName, readonly Key[]>
}
