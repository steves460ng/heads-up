/** 성격마다의 자세와 몸짓. 모든 테마가 함께 쓴다. 성격만 드러내고 패의 세기와는 무관하다. */
import type { OpponentId } from '../../../core/config.ts'
import type { Actor, Key, Pose } from '../../../stage/types.ts'

const P = Math.PI
/** 자유로운 손: 손바닥을 앞으로 세움, 앞을 가리킴, 손바닥을 위로 폄, 식탁을 짚음 */
const UP = { ra: P, rb: 0, rc: 0, hand: 0 }
const FIST = { ...UP, hand: 1 }
const POINT = { ra: -P / 2 + 0.1, rb: P, rc: 0, hand: 2 }
const PALM = { ra: -P / 2 - 0.35, rb: 0, rc: 0, hand: 0 }
const DOWN = { ra: -P / 2, rb: P, rc: -0.35, hand: 0 }
/** 카드를 든 손을 식탁에 엎는다 */
const LAID = { ly: -1.24, lz: 1.35, la: -P / 2, lb: P }
const REST: Partial<Pose> = {}

const show: readonly Key[] = [[0, { ly: -0.45, lz: 1.3 }], [0.25, { ...LAID, ly: -1.22, lz: 1.75 }], [1.1, LAID]]

/** 빛은 테마가 정한다 */
type Motion = Omit<Actor, 'light'>
type Light = Actor['light']

export const MOTIONS: Record<OpponentId, Motion> = {
  coward: {
    spring: 95, damping: 0.62, palm: 0.18,
    idle: { hx: 0.06, hz: 0.05, by: -0.12, tx: 0.1, bh: 0.03, ba: 0.25, lid: 0.05 },
    life: { breath: [3.1, 0.018], sway: [0.9, 0.05], nod: 0.13, dart: 0.28, shiver: 0.006 },
    acts: {
      think: [[0, { ex: -0.7, hy: -0.35, lid: 0.02, bh: 0.07, ba: 0.4 }], [0.45, { ex: 0.7, hy: 0.35 }], [0.9, { rx: -0.3, ry: -0.35, rz: 1.2, ...UP, rb: 1.2, rc: 0.4, ex: 0.1, hy: 0.1, hx: 0.12, jaw: 0.12 }]],
      burn: [[0, { by: -0.3, hx: 0.3, lid: 0.75, rx: -0.5, ry: -0.7, rz: 1.3 }], [0.35, { by: 0.06, hx: -0.12, lid: 0, jaw: 0.35, rx: -1.15, ry: 0.15, rz: 1.0, ...UP, bh: 0.1, fire: 1 }], [1.2, REST]],
      show,
      fold: [[0, { ...LAID, by: 0.05, hx: -0.15, jaw: 0.3, bh: 0.12, rx: -1.2, ry: 0.2, rz: 0.8, ...UP }], [0.5, { ...LAID, by: -0.55, hx: 0.25, bz: -0.3, lid: 0.4, bh: 0.1, ba: 0.4, rx: -0.6, ry: -0.6, rz: 0.9, ...UP }]],
      notice: [[0, { by: 0.1, hx: -0.1, lid: -0.1, bh: 0.14, ba: 0.2, jaw: 0.4, hf: 0.15 }], [0.5, { rx: -0.35, ry: -0.25, rz: 1.75, ...POINT, hy: -0.12 }], [1.7, REST]],
      hit: [[0, { hx: -0.5, hz: 0.35, tx: -0.35, by: 0.05, bz: -0.35, lid: 0.85, jaw: 0.5, rx: -1.5, ry: -0.2, rz: 0.7, ...UP }], [0.4, { hx: 0.3, by: -0.35, lid: 0.6 }], [1.1, REST]],
      win: [[0, { by: 0.15, jaw: 0.5, bh: 0.12, lid: 0, rx: -1.2, ry: 0.7, rz: 0.7, ...UP }], [0.25, { by: -0.05, hz: 0.25 }], [0.5, { by: 0.17, hz: -0.25 }], [0.75, { by: -0.05, hz: 0.25 }], [1, { by: 0.15 }], [1.4, REST]],
      fall: [[0, { hx: -0.55, tx: -0.45, bz: -0.4, lid: 0.9, jaw: 0.5, rx: -1.4, ry: 0.3, rz: 0.5, ...UP }], [0.55, { hx: 0.7, hz: 0.5, tx: 0.55, by: -0.95, bz: 0, lid: 1, jaw: 0.3, rx: -0.9, ry: -1.3, rz: 1.4, ...DOWN, ...LAID }]],
    },
  },
  bluffer: {
    // 몸이 용수철 같고 늘 과장한다
    spring: 120, damping: 0.42, palm: 0.18,
    idle: { hz: 0.12, hx: -0.04, by: 0.02, jaw: 0.14, bh: 0.04, lid: 0.04, rx: -1.0, ry: -1.1, rz: 1.2, ...DOWN },
    life: { breath: [2.6, 0.03], sway: [1.3, 0.13], nod: 0.12 },
    acts: {
      think: [[0, { hz: 0.42, hx: 0.1, ex: 0.6, rx: -0.42, ry: -0.36, rz: 1.15, ...POINT, ra: P, rb: 0.9, jaw: 0 }], [0.6, { hz: -0.4, ex: -0.6, jaw: 0.2 }], [1.2, { hz: 0.3, ex: 0.2 }]],
      burn: [[0, { by: -0.25, hx: 0.25, rx: -0.9, ry: -0.9, rz: 1.4, ...PALM, jaw: 0 }], [0.3, { by: 0.22, hx: -0.3, hz: -0.2, rx: -1.35, ry: 0.55, rz: 0.9, ...PALM, jaw: 0.6, bh: 0.1, fire: 1 }], [1.25, REST]],
      show,
      fold: [[0, { ...LAID, rx: -1.35, ry: 0.0, rz: 1.0, ...PALM, hz: 0.35, by: 0.08, jaw: 0.4, bh: 0.1 }], [0.7, { ...LAID, hx: 0.45, tx: 0.35, rx: -0.5, ry: -0.6, rz: 1.2, ...DOWN, jaw: 0.25, lid: 0.6 }]],
      notice: [[0, { hx: -0.3, jaw: 0.6, bh: 0.12, by: 0.12 }], [0.35, { rx: -0.35, ry: -0.2, rz: 1.8, ...POINT, hz: 0.3, hf: 0.15, jaw: 0.5 }], [0.7, { hz: -0.25 }], [1.05, { hz: 0.25 }], [1.7, REST]],
      hit: [[0, { hx: -0.45, hy: 0.7, hz: -0.4, tx: -0.25, ty: 0.3, bz: -0.3, jaw: 0.6, lid: 0.7, rx: -1.5, ry: 0.0, rz: 0.6, ...UP }], [0.35, { hy: -0.6, hz: 0.4 }], [0.7, { hy: 0.3, hx: 0.1, jaw: 0.55, lid: 0.1 }], [1.3, REST]],
      win: [[0, { by: 0.2, rx: -1.3, ry: 0.6, rz: 0.7, ...PALM, jaw: 0.6, hz: 0.3 }], [0.3, { by: 0, hz: -0.35 }], [0.6, { by: 0.22, hz: 0.35 }], [0.9, { hx: 0.45, tx: 0.3, by: 0, rx: -0.4, ry: -0.7, rz: 1.1, ...DOWN }], [1.7, REST]],
      fall: [[0, { hx: -0.6, hz: 0.5, tx: -0.4, by: 0.15, jaw: 0.6, rx: -1.4, ry: 0.7, rz: 0.4, ...UP }], [0.6, { hx: 0.7, hz: -0.55, tx: 0.5, by: -0.95, lid: 1, jaw: 0.35, rx: -1.2, ry: -1.3, rz: 1.5, ...PALM, ...LAID }]],
    },
  },
  charger: {
    spring: 60, damping: 0.62, palm: 0.18,
    idle: { tx: 0.1, hx: -0.15, bh: -0.03, ba: -0.3, lid: 0.02, rx: -1.05, ry: -1.2, rz: 1.35, hand: 1, lx: 1.08, ly: -0.72, lz: 1.3 },
    life: { breath: [1.7, 0.03], sway: [0.5, 0.02], nod: 0.08 },
    acts: {
      think: [[0, { hz: 0.2, hx: 0.08, ba: -0.1, ex: 0.5, jaw: 0.08 }], [0.6, { rx: -0.42, ry: -0.42, rz: 1.35, ...FIST, rb: 1.1, rc: 0.35, hz: -0.16, ex: -0.4 }]],
      burn: [[0, { rx: -1.3, ry: 0.85, rz: 0.75, ...FIST, tx: -0.14, hx: -0.2, jaw: 0.2 }], [0.42, { rx: -0.95, ry: -1.2, rz: 1.5, ...DOWN, hand: 1, tx: 0.3, hx: -0.18, jaw: 0.55, ba: -0.6, bh: -0.05, fire: 1 }, 'slam'], [1.35, REST]],
      show,
      fold: [[0, { ...LAID, hx: 0.2, hz: 0.2, jaw: 0.35, rx: -1.0, ry: -1.2, rz: 1.5, ...DOWN, hand: 1 }, 'slam'], [0.6, { ...LAID, hy: 0.55, hx: 0.05, tx: -0.1, bz: -0.25, ba: -0.6, jaw: 0.05 }]],
      notice: [[0, { bz: 0.35, tx: 0.32, hx: -0.22, jaw: 0.4, ba: -0.65, lid: 0, hf: 0.1, rx: -0.45, ry: -0.35, rz: 2.0, ...POINT }], [1.6, REST]],
      hit: [[0, { hx: -0.32, hy: 0.4, tx: -0.2, ty: 0.2, bz: -0.25, lid: 0.8, jaw: 0.35 }], [0.4, { hx: 0.16, hy: -0.1, tx: 0.25, ba: -0.7, lid: 0.3, jaw: 0.45 }], [1.1, REST]],
      win: [[0, { rx: -1.35, ry: 1.0, rz: 0.4, ...FIST, tx: -0.15, hx: -0.4, jaw: 0.75, lid: 0.6 }], [0.7, { hz: 0.12, ry: 1.12 }], [1.0, { hz: -0.12, ry: 0.95 }], [1.5, REST]],
      fall: [[0, { hx: -0.45, tx: -0.35, bz: -0.35, jaw: 0.5, lid: 0.6 }], [0.75, { hx: 0.65, hy: 0.35, tx: 0.7, by: -0.75, bz: 0.1, lid: 1, jaw: 0.25, rx: -1.35, ry: -1.25, rz: 1.5, ...DOWN, ...LAID, lx: 1.35, lc: 0.3 }, 'slam']],
    },
  },
  honest: {
    // 꼿꼿하고 군더더기가 없다
    spring: 70, damping: 0.95, palm: 0.18,
    idle: { tx: 0, hx: 0.03, by: 0.06, rx: -0.92, ry: -1.2, rz: 1.25, ...DOWN, lx: 0.95 },
    life: { breath: [1.4, 0.02], sway: [0.5, 0.015], nod: 0.03 },
    acts: {
      think: [[0, { hx: 0.16 }], [0.5, { rx: -0.4, ry: -0.45, rz: 1.15, ...FIST, rb: 1.2, rc: 0.3, hx: 0.12, hz: 0.06 }]],
      burn: [[0, { rx: -0.15, ry: -0.55, rz: 1.0, ...FIST, rb: 0.9, hx: 0.2 }], [0.45, { rx: -1.2, ry: 0.5, rz: 1.0, ...FIST, hx: -0.1, tx: -0.05, by: 0.14, fire: 1 }], [1.3, REST]],
      show,
      fold: [[0, { ...LAID, rx: -0.15, ry: -0.5, rz: 1.0, ...FIST, rb: 0.9 }], [0.45, { ...LAID, hx: 0.42, tx: 0.24, rx: -0.15, ry: -0.6, rz: 1.1, ...FIST, rb: 0.9 }]],
      notice: [[0, { hx: -0.16, by: 0.16, bz: 0.1, jaw: 0.2 }], [0.45, { rx: -0.4, ry: -0.2, rz: 1.85, ...POINT, hx: -0.06, jaw: 0.25 }], [1.7, REST]],
      hit: [[0, { hx: -0.34, hy: -0.35, tx: -0.2, bz: -0.28, jaw: 0.3, rx: -1.0, ry: -0.3, rz: 1.2, ...FIST }], [0.45, { hx: 0.12, hy: 0, tx: 0.1 }], [1.1, REST]],
      win: [[0, { rx: -1.05, ry: 0.75, rz: 0.8, ...FIST, hx: -0.18, by: 0.16 }], [0.8, { rx: -0.15, ry: -0.5, rz: 1.0, ...FIST, rb: 0.9, hx: 0.25 }], [1.6, REST]],
      fall: [[0, { hx: -0.4, tx: -0.25, bz: -0.3, jaw: 0.3 }], [0.7, { hx: 0.55, tx: 0.5, by: -0.7, jaw: 0.1, rx: -0.95, ry: -1.25, rz: 1.45, ...DOWN, hand: 1, ...LAID }, 'slam']],
    },
  },
  rock: {
    // 거의 움직이지 않고, 움직이면 무겁다
    spring: 18, damping: 1.05, palm: 0.2,
    idle: { tx: 0.12, hx: 0.02, by: -0.06, lid: 0.3, rx: -1.05, ry: -1.2, rz: 1.3, hand: 1, lx: 1.05, ly: -0.78, lz: 1.25 },
    life: { breath: [0.7, 0.014], sway: [0.25, 0.008], nod: 0.02 },
    acts: {
      think: [[0, { lid: 0.95 }], [0.7, { lid: 0.4, ex: 0.3 }], [1.2, { ex: -0.2, hx: 0.06 }]],
      burn: [[0, { tx: 0.2, hx: 0.12, lid: 0.6 }], [0.4, { tx: 0.05, hx: -0.12, lid: 0, jaw: 0.35, rx: -1.0, ry: -0.9, rz: 1.45, ...PALM, by: 0.08, fire: 1.1 }, 'slam'], [1.4, REST]],
      show,
      fold: [[0, { ...LAID, lid: 0.85, hx: 0.12 }], [0.6, { ...LAID, lid: 0.7, hx: 0.24, hy: 0.25, tx: 0.2, by: -0.14 }]],
      notice: [[0, { lid: 0, hx: -0.05, hf: 0.12 }], [0.5, { rx: -0.55, ry: -0.5, rz: 1.9, ...POINT, jaw: 0.25, tx: 0.24 }], [1.9, REST]],
      hit: [[0, { hx: -0.16, hy: 0.25, tx: -0.06, bz: -0.12, lid: 0.8, jaw: 0.15 }], [0.5, { hx: 0.1, hy: 0, lid: 0.35 }], [1.1, REST]],
      win: [[0, { hx: -0.14, jaw: 0.4, lid: 0.6, by: 0.1 }], [0.9, { hx: 0.1, jaw: 0.05 }], [1.4, REST]],
      fall: [[0, { hx: -0.2, tx: -0.12, bz: -0.15, jaw: 0.35, lid: 0.3 }], [0.9, { hx: 0.45, hz: 0.25, tx: 0.55, by: -0.85, lid: 1.2, jaw: 0.1, rx: -1.25, ry: -1.25, rz: 1.5, ...DOWN, ...LAID }, 'slam']],
    },
  },
  ambusher: {
    // 매끄럽고 느긋하다가 갑자기 다가온다
    spring: 34, damping: 1, palm: 0.12,
    idle: { hx: 0.08, hz: -0.06, by: 0.04, tx: 0.02, lid: 0.34, bh: 0.01, ba: -0.12, rx: -0.74, ry: -1.18, rz: 1.25, ...DOWN },
    life: { breath: [0.8, 0.02], sway: [0.45, 0.03], nod: 0.06 },
    acts: {
      // 빈 잔을 돌리듯 손끝을 든다
      think: [[0, { hz: 0.14, rx: -0.72, ry: -0.55, rz: 1.45, ra: P, rb: 0.5, rc: 0.5, hand: 0, lid: 0.45 }], [0.7, { rc: -0.3, ex: 0.35, hz: 0.04 }], [1.3, { rc: 0.4, ex: 0 }]],
      burn: [[0, { hx: 0.24, lid: 0.8, rx: -0.4, ry: -0.7, rz: 1.35, ...PALM }], [0.45, { hx: -0.06, lid: 0, ba: -0.4, rx: -1.0, ry: -0.05, rz: 1.45, ...PALM, hf: 0.1, by: 0.12, fire: 1 }], [1.4, REST]],
      show,
      fold: [[0, { ...LAID, hz: 0.12, lid: 0.7, rx: -0.95, ry: -0.5, rz: 1.35, ...PALM }], [0.6, { ...LAID, hx: 0.32, hz: 0.1, tx: 0.16, lid: 0.85, rx: -0.2, ry: -0.65, rz: 1.1, ...PALM }]],
      notice: [[0, { lid: 0, hx: 0.12, hf: 0.05 }], [0.35, { bz: 0.45, tx: 0.24, hx: -0.12, hf: 0.2, ba: -0.45, jaw: 0.25, rx: -0.35, ry: -0.35, rz: 1.95, ...POINT }], [1.8, REST]],
      hit: [[0, { hx: -0.4, hz: 0.25, hy: -0.4, tx: -0.2, bz: -0.3, jaw: 0.5, lid: 0.7, rx: -0.5, ry: -0.1, rz: 1.1, ...UP }], [0.5, { hx: 0.14, hy: 0, jaw: 0.2, lid: 0, ba: -0.45 }], [1.2, REST]],
      win: [[0, { hx: -0.2, jaw: 0.35, rx: -1.2, ry: 0.15, rz: 1.1, ...PALM, by: 0.12, lid: 0.55 }], [0.9, { hx: 0.26, tx: 0.14, jaw: 0, rx: -0.2, ry: -0.65, rz: 1.1 }], [1.7, REST]],
      fall: [[0, { hx: -0.55, tx: -0.3, jaw: 0.6, lid: 0, by: 0.18, rx: -1.3, ry: 0.55, rz: 0.7, ...UP }], [0.9, { hx: 0.6, hz: -0.3, tx: 0.5, by: -0.92, lid: 1, jaw: 0.3, rx: -0.85, ry: -1.28, rz: 1.5, ...DOWN, ...LAID }]],
    },
  },
  fickle: {
    // 동작마다 빠르기와 방향이 엇갈린다
    spring: 80, damping: 0.5, palm: 0.18,
    idle: { hx: 0.04, hz: -0.1, by: -0.02, tx: 0.08, bh: 0.02, lid: 0.12 },
    life: { breath: [2.1, 0.025], sway: [0.75, 0.1], nod: 0.16, dart: 0.12 },
    acts: {
      think: [[0, { hz: 0.35, ex: 0.8, rx: -0.35, ry: -0.3, rz: 1.2, ...POINT, ra: P, rb: 1.0 }], [0.5, { hz: -0.3, ex: -0.8, bh: 0.1 }], [0.8, { hz: 0.1, ex: 0, lid: 0.9, jaw: 0.1 }], [1.2, { lid: 0, hx: -0.12, jaw: 0.35 }]],
      burn: [[0, { rx: -0.75, ry: -0.85, rz: 1.5, ...PALM, hx: 0.22, jaw: 0.1 }], [0.2, { rx: -0.95, rc: 0.4 }], [0.4, { rx: -1.05, ry: 0.35, rz: 1.1, ...UP, hx: -0.2, hz: 0.25, jaw: 0.55, bh: 0.12, fire: 1.1 }], [1.3, REST]],
      show,
      fold: [[0, { ...LAID, hz: -0.35, jaw: 0.35, rx: -1.3, ry: -0.2, rz: 1.0, ...PALM, bh: 0.12 }], [0.6, { ...LAID, hy: -0.5, hx: 0.1, bz: -0.25, by: -0.15, jaw: 0.1, ex: 0.6, rx: -0.6, ry: -0.9, rz: 1.1, ...DOWN }]],
      notice: [[0, { hf: 0.28, hx: 0.05, lid: -0.1, bh: 0.14, jaw: 0.1 }], [0.6, { hf: 0.1, hx: -0.15, jaw: 0.5, rx: -0.4, ry: -0.25, rz: 1.8, ...POINT, hz: 0.2 }], [1.8, REST]],
      hit: [[0, { hx: -0.45, hz: -0.4, tx: -0.28, bz: -0.3, jaw: 0.5, lid: 0.8, rx: -0.45, ry: 0.3, rz: 0.9, ...UP }], [0.5, { hx: 0.25, hz: 0.3, lid: 0.2, jaw: 0.35 }], [1.1, REST]],
      win: [[0, { hx: -0.35, jaw: 0.65, rx: -1.1, ry: 0.5, rz: 0.9, ...UP, by: 0.1, lid: 0.7 }], [0.3, { by: -0.03 }], [0.6, { by: 0.1 }], [0.9, { by: -0.03, hz: 0.3 }], [1.5, REST]],
      fall: [[0, { hx: -0.5, hz: 0.5, tx: -0.3, by: 0.15, jaw: 0.5, rx: -1.3, ry: 0.6, rz: 0.6, ...UP }], [0.65, { hx: 0.6, hz: -0.35, tx: 0.5, by: -0.95, lid: 1, jaw: 0.3, rx: -0.9, ry: -1.28, rz: 1.45, ...DOWN, ...LAID }]],
    },
  },
  avenger: {
    // 뼈가 덜컥거린다. 멈출 때마다 되튄다
    spring: 150, damping: 0.38, palm: 0.18,
    idle: { hx: 0.1, hz: 0.08, tx: 0.08, by: -0.02, rx: -0.95, ry: -1.18, rz: 1.35, hand: 1 },
    life: { breath: [1.1, 0.012], sway: [0.6, 0.03], nod: 0.08, chatter: 0.1 },
    acts: {
      // 손가락으로 빚을 센다
      think: [[0, { rx: -0.45, ry: -0.35, rz: 1.3, ...POINT, ra: P, hx: 0.16 }], [0.4, { ry: -0.25, hand: 0, rb: 0.4 }], [0.8, { ry: -0.35, hand: 2, rb: 0, hz: -0.12 }], [1.2, { ry: -0.25, hand: 0, rb: 0.4 }]],
      burn: [[0, { rx: -0.9, ry: -0.6, rz: 1.4, ...FIST, hx: 0.25 }], [0.35, { rx: -0.95, ry: -1.2, rz: 1.55, ...DOWN, hand: 1, tx: 0.22, hx: -0.15, jaw: 0.5, fire: 1 }, 'slam'], [1.25, REST]],
      show,
      fold: [[0, { ...LAID, hx: -0.12, jaw: 0.35, rx: -0.45, ry: -0.35, rz: 1.5, ...POINT }], [0.7, { ...LAID, hx: 0.3, hy: 0.3, tx: 0.05, bz: -0.2, jaw: 0 }]],
      notice: [[0, { hf: 0.22, hx: -0.1, jaw: 0.35 }], [0.4, { rx: -0.4, ry: -0.3, rz: 1.95, ...POINT, tx: 0.22, jaw: 0.1 }], [0.8, { jaw: 0.35 }], [1.0, { jaw: 0.05 }], [1.7, REST]],
      hit: [[0, { hx: -0.6, hy: 0.6, hz: 0.4, tx: -0.25, bz: -0.3, jaw: 0.7, hf: -0.1, rx: -1.4, ry: -0.2, rz: 0.9, ...UP }], [0.4, { hx: 0.3, hy: -0.2, hz: 0, jaw: 0.1 }], [0.8, { rx: -0.45, ry: -0.35, rz: 1.7, ...POINT, hx: 0.12 }], [1.6, REST]],
      win: [[0, { rx: -1.0, ry: -0.25, rz: 1.5, ...PALM, hx: -0.25, jaw: 0.6 }], [0.35, { jaw: 0.1 }], [0.6, { jaw: 0.55 }], [0.85, { jaw: 0.1 }], [1.1, { hand: 1, hx: 0.15 }], [1.6, REST]],
      fall: [[0, { hx: -0.6, hy: 0.5, tx: -0.35, jaw: 0.8, by: 0.1, rx: -1.4, ry: 0.4, rz: 0.6, ...UP }], [0.5, { hx: 0.85, hy: -0.4, hz: 0.7, tx: 0.55, by: -1.0, jaw: 0.6, rx: -1.3, ry: -1.3, rz: 1.5, ...DOWN, ...LAID }, 'slam']],
    },
  },
  mimic: {
    // 뼈가 없어 출렁인다
    spring: 70, damping: 0.3, palm: 0.18,
    idle: { hx: 0.02, hz: 0.06, by: -0.04, tx: 0.04, bh: 0.03, ba: 0.15, lid: 0.06, jaw: 0.08 },
    life: { breath: [2.0, 0.02], sway: [0.8, 0.07], nod: 0.1, wobble: 0.035 },
    acts: {
      think: [[0, { hz: 0.4, ex: 0.3, ey: 0.3, sq: 0.1 }], [0.6, { hz: -0.35, rx: -0.4, ry: -0.35, rz: 1.25, ...UP, rb: 1.0, sq: -0.05 }], [1.2, { hz: 0.15, ex: 0 }]],
      burn: [[0, { sq: 0.24, by: -0.2, hx: 0.15, lid: 0.7, rx: -0.6, ry: -0.8, rz: 1.35, ...PALM }], [0.35, { sq: -0.2, by: 0.15, hx: -0.15, jaw: 0.45, lid: 0, bh: 0.1, rx: -1.15, ry: 0.35, rz: 1.0, ...UP, fire: 1 }], [1.2, REST]],
      show,
      fold: [[0, { ...LAID, sq: -0.1, jaw: 0.35, bh: 0.1 }], [0.5, { ...LAID, sq: 0.3, by: -0.35, hx: 0.2, ba: 0.5, lid: 0.35, rx: -0.9, ry: -1.2, rz: 1.2, ...DOWN }]],
      notice: [[0, { sq: -0.22, by: 0.12, lid: -0.1, bh: 0.14, jaw: 0.4 }], [0.5, { sq: 0.05, rx: -0.4, ry: -0.25, rz: 1.8, ...POINT, jaw: 0.35, hf: 0.15 }], [1.7, REST]],
      hit: [[0, { sq: 0.42, hx: -0.3, hz: 0.35, bz: -0.25, jaw: 0.5, lid: 0.9, rx: -1.4, ry: -0.5, rz: 0.9, ...UP }], [0.3, { sq: -0.25, hz: -0.2 }], [1.0, REST]],
      win: [[0, { sq: -0.2, by: 0.2, jaw: 0.5, rx: -1.2, ry: 0.5, rz: 0.8, ...UP }], [0.25, { sq: 0.2, by: -0.05 }], [0.5, { sq: -0.2, by: 0.22 }], [0.75, { sq: 0.2, by: -0.05 }], [1.0, { sq: -0.1, by: 0.1 }], [1.5, REST]],
      fall: [[0, { sq: -0.3, by: 0.15, jaw: 0.5, hx: -0.3 }], [0.5, { sq: 0.75, by: -0.75, hx: 0.35, tx: 0.2, lid: 0.95, jaw: 0.2, rx: -1.35, ry: -1.3, rz: 1.4, ...DOWN, ...LAID, lx: 1.35 }]],
    },
  },
  ruler: {
    spring: 26, damping: 0.95, palm: 0.05,
    idle: { hx: 0.05, hz: -0.05, tx: 0, by: 0.05, ry: -1.2 },
    life: { breath: [0.9, 0.055], sway: [0.55, 0.04], nod: 0.1 },
    acts: {
      think: [[0, { hz: 0.18, hy: 0.12, rx: -0.38, ry: -0.42, rz: 1.1, ...UP, rb: 1.3, rc: 0.4 }], [0.8, { hz: 0.1, hx: 0.1 }]],
      burn: [[0, { rx: -0.95, ry: -0.75, rz: 1.45, ...PALM, hx: 0.2 }], [0.5, { rx: -1.05, ry: 0.1, rz: 1.4, ...PALM, hx: -0.12, jaw: 0.22, by: 0.2, fire: 1 }], [1.5, REST]],
      show,
      fold: [[0, { ...LAID, hx: 0.12, rx: -1.0, ry: -0.55, rz: 1.35, ...PALM }], [0.8, { ...LAID, hx: 0.25, hz: 0.12, by: -0.08, rx: -0.9, ry: -1.2, rz: 1.2, ...DOWN }]],
      notice: [[0, { hx: 0.22, hf: 0.2, hz: 0 }], [0.55, { rx: -0.35, ry: -0.2, rz: 1.75, ...POINT, jaw: 0.2, hx: 0.12 }], [1.8, REST]],
      hit: [[0, { hx: -0.42, hz: -0.3, tx: -0.22, bz: -0.3, jaw: 0.5, rx: -1.3, ry: -0.3, rz: 0.8 }], [0.5, { hx: 0.2, jaw: 0.1 }], [1.2, REST]],
      win: [[0, { hx: -0.25, by: 0.28, jaw: 0.4, rx: -1.25, ry: 0.45, rz: 0.8, ...UP, ra: P + 0.3, rc: 0.3 }], [0.9, { jaw: 0.1 }], [1.5, REST]],
      fall: [[0, { hx: -0.5, by: 0.3, jaw: 0.5, rx: -1.2, ry: 0.5, rz: 0.7, ...UP }], [1.1, { hx: 0.6, hz: 0.3, tx: 0.45, by: -0.95, jaw: 0.35, rx: -0.8, ry: -1.25, rz: 1.5, ...DOWN, ...LAID }]],
    },
  },
}

/**
 * 뼈나 젤리가 아니라 평범한 몸을 가졌을 때의 몸짓.
 * mimic은 늘 한 박자 늦게, 자로 잰 듯 움직인다. 남의 몸짓을 외운 것 같다.
 */
export const PLAIN = {
  avenger: { ...MOTIONS.avenger, spring: 85, damping: 0.62, life: { breath: [1.3, 0.022], sway: [0.5, 0.025], nod: 0.06 } },
  mimic: {
    spring: 55, damping: 0.9, palm: 0.18,
    idle: { hx: 0.03, hz: 0, by: 0, tx: 0.02, lid: 0.1 },
    life: { breath: [1.2, 0.018], sway: [0.4, 0.05], nod: 0.02 },
    acts: {
      think: [[0, { hz: 0.32, ex: 0.3 }], [0.8, { hz: -0.32, ex: -0.3 }], [1.6, { hz: 0, ex: 0, rx: -0.4, ry: -0.4, rz: 1.25, ...UP, rb: 1.0 }]],
      burn: [[0, { hx: 0.2, lid: 0.7, rx: -0.6, ry: -0.8, rz: 1.35, ...PALM }], [0.45, { by: 0.1, hx: -0.12, lid: 0, bh: 0.08, jaw: 0.3, rx: -1.1, ry: 0.25, rz: 1.05, ...UP, fire: 1 }], [1.3, REST]],
      show,
      fold: [[0, { ...LAID, hz: 0.25 }], [0.6, { ...LAID, hx: 0.3, hz: 0, tx: 0.16, by: -0.15, lid: 0.6, rx: -0.9, ry: -1.2, rz: 1.2, ...DOWN }]],
      notice: [[0, { hz: 0.35, lid: -0.1, bh: 0.1 }], [0.6, { hz: 0, rx: -0.4, ry: -0.25, rz: 1.8, ...POINT, jaw: 0.2, hf: 0.12 }], [1.8, REST]],
      hit: [[0, { hx: -0.4, hz: 0.3, tx: -0.2, bz: -0.3, jaw: 0.35, lid: 0.8, rx: -1.3, ry: -0.3, rz: 0.9, ...UP }], [0.5, { hx: 0.12, hz: 0, lid: 0.1 }], [1.1, REST]],
      win: [[0, { by: 0.12, jaw: 0.35, rx: -1.2, ry: 0.5, rz: 0.8, ...UP }], [0.5, { hz: 0.25 }], [1.0, { hz: -0.25 }], [1.5, REST]],
      fall: [[0, { hx: -0.45, tx: -0.3, bz: -0.3, jaw: 0.4, lid: 0.7, rx: -1.2, ry: 0.3, rz: 0.7, ...UP }], [0.8, { hx: 0.65, hz: 0.3, tx: 0.5, by: -0.9, lid: 1, jaw: 0.2, rx: -0.9, ry: -1.28, rz: 1.45, ...DOWN, ...LAID }]],
    },
  },
} satisfies Partial<Record<OpponentId, Motion>>

/** 몸짓에 테마의 빛을 입힌다. fire는 투지의 불꽃이며 주황과 호박색은 쓰지 않는다. 그 색은 내 투지다. */
export const light = (motions: Record<OpponentId, Motion>, lights: Record<OpponentId, Light>) =>
  Object.fromEntries(Object.entries(motions).map(([who, m]) => [who, { ...m, light: lights[who as OpponentId] }])) as Record<OpponentId, Actor>
