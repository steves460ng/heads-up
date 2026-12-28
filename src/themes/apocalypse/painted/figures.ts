/** 황무지에서 만나는 열 명 */
import type { OpponentId } from '../../../core/config.ts'
import { box, capsule, ellipsoid, torus, tube, type Parts, type Point3 } from '../../../stage/sculpt.ts'
import type { Figure } from '../../../stage/types.ts'
import {
  buildFigure,
  sculptChin,
  sculptFace,
  sculptLimb,
  repeat,
  PI,
  PAINT,
  arrangeInRing,
  CARVE,
  sculptTrunk,
  type Skin,
} from '../../common/painted/clay.ts'

const DARK = '#1e1a18'
const IRON = '#5d5a58'
const STEEL = '#9a9a98'
const RUST = '#a4532a'
const DARK_RUST = '#6e3418'
const LEATHER = '#5a3822'
const BRASS = '#cf9e3e'
const RAG = '#8a7452'

/** 옷과 장비를 잇는 못 */
const sculptRivet = (x: number, y: number, z: number, radius = 0.035, color = STEEL) =>
  ellipsoid(x, y, z, radius, radius, radius, { color, blend: 0.008 })
/** 감은 붕대나 천 */
const sculptWraps = (length: number, radius: number, color: string, darkColor: string) =>
  repeat(5, (index) =>
    torus(0, -length * (0.42 + index * 0.11), 0, radius * 0.8, radius * 0.34, {
      color: index % 2 ? color : darkColor,
      blend: 0.02,
      rotation: [0.12 * (index % 2 ? 1 : -1), 0, 0.1],
    }),
  )

/** 부스럭: 깡통 모자를 쓴 쥐인간 */
function coward() {
  const fur = '#8d8078'
  const darkFur = '#5c524e'
  const pink = '#dc9098'
  const pale = '#c4b5a6'
  return buildFigure({
    neck: [0, 0.6, 0.14],
    jaw: [0, -0.22, 0.16],
    shoulder: [0.76, -0.12, 0.02],
    arm: [0.82, 0.82],
    eyeAt: [0.25, 0.14, 0.34],
    eyeRadius: 0.13,
    eyes: { white: '#1a1214', glow: 0.08, iris: '#fff6e8', irisRadius: 0.036 },
    lid: darkFur,
    headBox: [-1.3, -0.75, -0.95, 1.3, 1.35, 1.25],
    head: [
      ellipsoid(0, 0.14, -0.08, 0.5, 0.46, 0.52, { color: fur }),
      capsule([0, 0.0, 0.3], [0, -0.14, 0.84], 0.32, 0.14, { color: fur, blend: 0.12 }),
      ellipsoid(0.13, -0.2, 0.66, 0.15, 0.12, 0.2, { color: pale, isMirrored: true, blend: 0.07 }),
      ellipsoid(0, -0.06, 0.96, 0.11, 0.085, 0.08, { color: pink, blend: 0.02 }),
      // 큰 귀
      ellipsoid(0.7, 0.46, -0.12, 0.42, 0.42, 0.09, {
        color: fur,
        isMirrored: true,
        blend: 0.05,
        rotation: [0, -0.25, 0],
      }),
      ellipsoid(0.71, 0.45, -0.03, 0.3, 0.3, 0.07, {
        ...CARVE,
        color: pink,
        isMirrored: true,
        blend: 0.04,
        rotation: [0, -0.25, 0],
      }),
      ellipsoid(0.98, 0.72, -0.14, 0.09, 0.09, 0.2, { ...CARVE, color: darkFur, blend: 0.02 }),
      repeat(3, (index) =>
        capsule([0.18, -0.12 - index * 0.05, 0.78], [0.72, -0.02 - index * 0.14, 0.7], 0.014, 0.006, {
          color: '#d8d0c4',
          isMirrored: true,
          blend: 0.005,
        }),
      ),
      ellipsoid(0, 0.42, 0.36, 0.1, 0.16, 0.1, { ...PAINT, color: darkFur, blend: 0.12 }),
      // 앞니
      box(0.055, -0.32, 0.8, 0.05, 0.13, 0.03, 0.02, { color: '#f6ecc8', isMirrored: true, blend: 0.006 }),
      // 깡통 모자
      capsule([0.06, 0.62, -0.06], [0.12, 0.98, -0.1], 0.27, 0.27, { color: '#b4bac0', blend: 0.015 }),
      box(0.14, 1.28, -0.12, 0.5, 0.1, 0.5, 0.01, { ...CARVE, color: '#6e757c', blend: 0.01, rotation: [0, 0, -0.16] }),
      torus(0.09, 0.8, -0.08, 0.265, 0.09, {
        color: '#c8342c',
        blend: 0.01,
        rotation: [0, 0, -0.16],
        scale: [1, 1.2, 1],
      }),
      torus(0.04, 0.56, -0.06, 0.275, 0.03, { color: '#dfe4e8', blend: 0.01, rotation: [0, 0, -0.16] }),
      torus(0.13, 1.16, -0.1, 0.26, 0.03, { color: '#dfe4e8', blend: 0.01, rotation: [0, 0, -0.16] }),
      ellipsoid(0.1, 0.8, 0.28, 0.08, 0.08, 0.02, { ...PAINT, color: '#ffe08a', blend: 0.02 }),
    ],
    chin: [
      capsule([0, -0.06, 0.16], [0, -0.12, 0.52], 0.18, 0.09, { color: pale }),
      ellipsoid(0, 0.02, 0.36, 0.11, 0.05, 0.22, { ...CARVE, color: '#4a1a1c', blend: 0.02 }),
    ],
    torso: [
      ellipsoid(0, -0.7, 0.02, 0.6, 0.85, 0.44, { color: LEATHER }),
      capsule([0.1, -0.08, 0], [0.7, -0.14, 0.02], 0.2, 0.2, { color: RAG, isMirrored: true, blend: 0.12 }),
      capsule([0, 0, 0.02], [0, 0.4, 0.1], 0.2, 0.22, { color: fur, blend: 0.08 }),
      ellipsoid(0, -0.6, 0.26, 0.3, 0.5, 0.24, { color: pale, blend: 0.04 }),
      tube(
        [
          [-0.44, 0.04, 0.22, 0.11],
          [0, -0.08, 0.42, 0.13],
          [0.44, 0.04, 0.22, 0.11],
        ],
        { color: '#6f7a4a', blend: 0.05 },
      ),
      tube(
        [
          [0.12, -0.12, 0.46, 0.09],
          [0.2, -0.42, 0.5, 0.1],
          [0.24, -0.62, 0.46, 0.03],
        ],
        { color: '#6f7a4a', blend: 0.03 },
      ),
      box(-0.34, -0.72, 0.42, 0.14, 0.14, 0.04, 0.03, { color: '#a8433a', blend: 0.01, rotation: [0, -0.2, 0.15] }),
      capsule([0.6, 0, 0.24], [-0.4, -1.3, 0.42], 0.045, 0.045, { color: DARK, blend: 0.01 }),
      capsule([-0.12, -1.0, 0.52], [-0.12, -1.26, 0.52], 0.09, 0.09, { color: STEEL, blend: 0.01 }),
      torus(-0.12, -0.95, 0.52, 0.09, 0.02, { color: '#dfe4e8', blend: 0.01 }),
      // 등에 진 보따리
      ellipsoid(-0.3, 0.1, -0.52, 0.52, 0.5, 0.3, { color: RAG, blend: 0.05 }),
      capsule([-0.5, 0.4, -0.42], [-0.78, 0.86, -0.46], 0.05, 0.05, { color: STEEL, blend: 0.01 }),
      ellipsoid(-0.8, 0.92, -0.46, 0.1, 0.13, 0.05, { color: STEEL, blend: 0.01 }),
    ],
    upper: (length) => [
      sculptLimb(length, 0.18, 0.13, RAG),
      box(0, -length * 0.6, 0.13, 0.08, 0.09, 0.04, 0.02, { color: '#6f7a4a', blend: 0.01, rotation: [0, 0, 0.2] }),
    ],
    fore: (length) => [sculptLimb(length, 0.13, 0.09, fur), sculptWraps(length, 0.13, '#b8a684', RAG)],
    hand: { skin: pink, nail: '#e8dcc0', width: 0.98 },
  })
}
/** 닥터 뻥: 무엇이든 고치는 약장수 */
function bluffer() {
  const look: Skin = { skin: '#dba27a', shade: '#a2683f', lips: '#a04a40', teeth: '#fff4d8', nose: 1.15 }
  const purple = '#46365c'
  const darkPurple = '#2c2040'
  const mustache = '#4a2412'
  return buildFigure({
    neck: [0, 0.68, 0.1],
    shoulder: [0.78, -0.16, 0],
    eyes: { white: '#6fe08a', glow: 0.4, iris: '#0f3a20', irisRadius: 0.045 },
    brow: { color: mustache, at: [0.2, 0.3, 0.46], width: 0.13, radius: 0.035 },
    headBox: [-1.05, -0.75, -0.95, 1.05, 1.65, 1.0],
    head: [
      sculptFace(look),
      torus(0.18, 0.1, 0.46, 0.145, 0.028, { color: BRASS, isMirrored: true, blend: 0.01, rotation: [PI / 2, 0, 0] }),
      capsule([-0.05, 0.12, 0.55], [0.05, 0.12, 0.55], 0.022, 0.022, { color: BRASS, blend: 0.01 }),
      // 말아 올린 콧수염
      tube(
        [
          [0, -0.14, 0.6, 0.05],
          [0.2, -0.18, 0.57, 0.07],
          [0.42, -0.12, 0.46, 0.05],
          [0.56, 0.02, 0.4, 0.036],
          [0.52, 0.12, 0.42, 0.028],
          [0.44, 0.08, 0.45, 0.02],
        ],
        { color: mustache, isMirrored: true, blend: 0.02 },
      ),
      capsule([0.45, 0.32, 0.05], [0.44, -0.14, 0.12], 0.07, 0.05, { color: mustache, isMirrored: true, blend: 0.03 }),
      ellipsoid(0, 0.3, -0.34, 0.46, 0.34, 0.26, { color: mustache, blend: 0.03 }),
      ellipsoid(0.3, -0.04, 0.4, 0.1, 0.07, 0.08, { ...PAINT, color: '#d8705a', isMirrored: true, blend: 0.07 }),
      // 기운 실크해트
      ellipsoid(0, 0.5, -0.03, 0.82, 0.06, 0.74, { color: purple, blend: 0.02, rotation: [0.03, 0, -0.08] }),
      capsule([0.02, 0.7, -0.06], [0.1, 1.2, -0.1], 0.43, 0.48, { color: purple, blend: 0.02 }),
      box(0.16, 1.72, -0.1, 0.8, 0.22, 0.8, 0.02, {
        ...CARVE,
        color: darkPurple,
        blend: 0.02,
        rotation: [0, 0, -0.12],
      }),
      torus(0.02, 0.64, -0.05, 0.45, 0.075, {
        color: BRASS,
        blend: 0.01,
        rotation: [0.02, 0, -0.1],
        scale: [1, 1.3, 1],
      }),
      box(0.3, 1.08, 0.31, 0.14, 0.13, 0.05, 0.02, { color: RUST, blend: 0.01, rotation: [0, 0.6, 0.15] }),
      repeat(4, (index) =>
        capsule(
          [0.17 + (index % 2) * 0.26, 0.98 + Math.floor(index / 2) * 0.2, 0.4 - (index % 2) * 0.14],
          [0.21 + (index % 2) * 0.2, 1.0 + Math.floor(index / 2) * 0.16, 0.4 - (index % 2) * 0.12],
          0.014,
          0.014,
          { color: '#f0e0b0', blend: 0.004 },
        ),
      ),
    ],
    chin: [
      sculptChin(look),
      box(0.05, 0.01, 0.405, 0.03, 0.036, 0.02, 0.01, { color: '#ffc83c', blend: 0.005, glow: 0.3 }),
      tube(
        [
          [0, -0.24, 0.42, 0.05],
          [0, -0.42, 0.44, 0.012],
        ],
        { color: mustache, blend: 0.02 },
      ),
    ],
    torso: [
      sculptTrunk('#7c4a34', '#7c4a34', 0.96),
      capsule([0, 0, 0], [0, 0.42, 0.04], 0.15, 0.15, { color: look.skin, blend: 0.04 }),
      repeat(4, (index) =>
        box(0, -0.35 - index * 0.36, 0, 1.2, 0.04, 1, 0.01, { ...PAINT, color: '#a8743e', blend: 0.012 }),
      ),
      repeat(5, (index) =>
        box((index - 2) * 0.3, -0.9, 0, 0.03, 1.2, 1, 0.01, { ...PAINT, color: '#54301e', blend: 0.012 }),
      ),
      ellipsoid(0, -0.8, 0.16, 0.3, 0.9, 0.36, { color: '#e4d6b4', blend: 0.02 }),
      ellipsoid(0, -0.95, 0.18, 0.33, 0.6, 0.37, { color: '#56704a', blend: 0.02 }),
      repeat(4, (index) => sculptRivet(0, -0.6 - index * 0.18, 0.56, 0.035, BRASS)),
      capsule([0.06, 0.02, 0.4], [0.26, 0.1, 0.36], 0.05, 0.12, { color: '#c83a34', isMirrored: true, blend: 0.02 }),
      ellipsoid(0, 0.03, 0.43, 0.075, 0.075, 0.06, { color: '#8a1f20', blend: 0.01 }),
      tube(
        [
          [0.22, 0.04, 0.28, 0.07],
          [0.36, -0.42, 0.44, 0.1],
          [0.36, -1.7, 0.4, 0.11],
        ],
        { color: '#54301e', isMirrored: true, blend: 0.03 },
      ),
      // 외투 안의 약병
      (
        [
          [-0.52, -0.62, '#5ae07a'],
          [-0.54, -1.0, '#e25aa0'],
          [0.52, -0.62, '#4ac0e8'],
          [0.54, -1.0, '#e8d04a'],
        ] as const
      ).map(([x, y, color]) => [
        capsule([x, y, 0.42], [x, y - 0.12, 0.44], 0.05, 0.085, { color, blend: 0.01, glow: 0.4 }),
        capsule([x, y + 0.05, 0.42], [x, y + 0.12, 0.42], 0.035, 0.035, { color: '#d0b080', blend: 0.01 }),
      ]),
      tube(
        [
          [0.05, -0.75, 0.56, 0.014],
          [-0.14, -0.92, 0.56, 0.014],
          [-0.26, -0.8, 0.54, 0.014],
        ],
        { color: BRASS, blend: 0.01 },
      ),
    ],
    upper: (length) => [
      sculptLimb(length, 0.21, 0.17, '#7c4a34'),
      repeat(3, (index) => torus(0, -0.18 - index * 0.24, 0, 0.19, 0.03, { ...PAINT, color: '#a8743e', blend: 0.012 })),
    ],
    fore: (length) => [
      sculptLimb(length * 0.84, 0.17, 0.17, '#7c4a34'),
      torus(0, -length * 0.86, 0, 0.13, 0.055, { color: '#e4d6b4', blend: 0.02 }),
      sculptLimb(length, 0.09, 0.09, look.skin),
    ],
    hand: { skin: look.skin, width: 1.0, ring: BRASS },
  })
}
/** 엔진: 브레이크를 팔아 버린 폭주족 두목 */
function charger() {
  const look: Skin = { skin: '#c08058', shade: '#7d4630', lips: '#8a4030', teeth: '#e8d8b0', width: 1.14, nose: 1.4 }
  const beard = '#3a2014'
  const lightBeard = '#56301c'
  const red = '#d8302a'
  const black = '#2a2422'
  return buildFigure({
    neck: [0, 0.66, 0.18],
    shoulder: [1.12, -0.14, 0.02],
    arm: [0.96, 0.94],
    eyeAt: [0.2, 0.11, 0.38],
    eyeRadius: 0.13,
    eyes: { white: '#fff4e0', iris: '#a81c1c', irisRadius: 0.05, pupil: 0.03 },
    lid: '#94583a',
    brow: { color: '#241510', at: [0.22, 0.29, 0.5], width: 0.17, radius: 0.05 },
    headBox: [-1.05, -0.75, -0.95, 1.05, 1.5, 1.0],
    head: [
      sculptFace(look),
      ellipsoid(0, 0.3, -0.06, 0.52, 0.48, 0.52, { color: look.skin, blend: 0.08 }),
      // 볏머리
      repeat(8, (index) => {
        const angle = -0.5 + index * 0.3
        return capsule(
          [0, 0.32 + Math.cos(angle) * 0.4, -0.06 + -Math.sin(angle) * 0.46 + 0.08],
          [0, 0.36 + Math.cos(angle) * 1.0, -0.1 - Math.sin(angle) * 0.88 + 0.08],
          0.12,
          0.03,
          { color: index % 2 ? red : '#f05a34', blend: 0.03 },
        )
      }),
      // 구레나룻
      capsule([0.5, 0.12, 0.08], [0.4, -0.24, 0.26], 0.1, 0.15, { color: beard, isMirrored: true, blend: 0.04 }),
      tube(
        [
          [0, -0.13, 0.6, 0.08],
          [0.2, -0.18, 0.55, 0.11],
          [0.4, -0.32, 0.42, 0.07],
        ],
        { color: lightBeard, isMirrored: true, blend: 0.03 },
      ),
      torus(0.61, -0.1, 0, 0.08, 0.022, { color: BRASS, isMirrored: true, blend: 0.008, rotation: [PI / 2, 0.4, 0] }),
      torus(0, -0.1, 0.68, 0.06, 0.018, { color: STEEL, blend: 0.006, rotation: [PI / 2, 0, 0] }),
      capsule([-0.36, 0.5, 0.36], [-0.16, 0.34, 0.47], 0.02, 0.02, { ...CARVE, color: '#8a3a2c', blend: 0.03 }),
      capsule([0.08, 0.02, 0.5], [0.42, 0.0, 0.42], 0.05, 0.05, {
        ...PAINT,
        color: '#2a1a16',
        isMirrored: true,
        blend: 0.04,
      }),
    ],
    chin: [
      sculptChin(look),
      ellipsoid(0, -0.24, 0.24, 0.38, 0.22, 0.3, { color: beard, blend: 0.03 }),
      repeat(7, (index) =>
        capsule(
          [(index - 3) * 0.1, -0.26, 0.42 - Math.abs(index - 3) * 0.03],
          [(index - 3) * 0.13, -0.52 + Math.abs(index - 3) * 0.04, 0.52 - Math.abs(index - 3) * 0.05],
          0.09,
          0.03,
          { color: index % 2 ? beard : lightBeard, blend: 0.04 },
        ),
      ),
      box(0, 0.0, 0.42, 0.15, 0.03, 0.03, 0.01, { color: '#e8d8b0', blend: 0.005 }),
    ],
    torso: [
      ellipsoid(0, -0.62, 0, 0.98, 0.84, 0.56, { color: look.skin }),
      ellipsoid(0, -1.3, 0.08, 0.84, 0.55, 0.58, { color: look.skin, blend: 0.12 }),
      capsule([0.2, 0.02, -0.02], [1.0, -0.1, 0], 0.28, 0.33, { color: look.skin, isMirrored: true, blend: 0.15 }),
      capsule([0, 0, 0], [0, 0.44, 0.1], 0.32, 0.29, { color: look.shade, blend: 0.08 }),
      ellipsoid(0, -0.42, 0.44, 0.26, 0.24, 0.16, { ...PAINT, color: lightBeard, blend: 0.12 }),
      // 가죽 조끼
      tube(
        [
          [0.6, 0.12, 0.16, 0.22],
          [0.64, -0.5, 0.34, 0.26],
          [0.66, -1.7, 0.34, 0.3],
        ],
        { color: black, isMirrored: true, blend: 0.04 },
      ),
      repeat(4, (index) => sculptRivet(0.44, -0.3 - index * 0.3, 0.6, 0.045, STEEL)),
      repeat(4, (index) => sculptRivet(-0.44, -0.3 - index * 0.3, 0.6, 0.045, STEEL)),
      capsule([-0.85, -1.36, 0.4], [0.85, -1.36, 0.4], 0.16, 0.16, { color: DARK, blend: 0.02 }),
      box(0, -1.34, 0.72, 0.2, 0.15, 0.08, 0.04, { color: BRASS, blend: 0.01 }),
      // 못 박은 목걸이
      torus(0, 0.16, 0.08, 0.36, 0.085, { color: DARK, blend: 0.02, rotation: [0.16, 0, 0] }),
      arrangeInRing(12, (x, z) =>
        capsule(
          [x * 0.42, 0.16 - z * 0.06, 0.08 + z * 0.42],
          [x * 0.62, 0.18 - z * 0.08, 0.08 + z * 0.62],
          0.05,
          0.008,
          { color: '#d0d4d8', blend: 0.008 },
        ),
      ),
      // 어깨에 멘 배기관과 타이어 어깨받이
      [0, 1].map((index) => [
        capsule([-0.62 - index * 0.28, 0.0, -0.46], [-0.72 - index * 0.34, 0.82 - index * 0.12, -0.58], 0.1, 0.12, {
          color: STEEL,
          blend: 0.02,
        }),
        ellipsoid(-0.73 - index * 0.345, 0.92 - index * 0.12, -0.59, 0.09, 0.09, 0.09, {
          ...CARVE,
          color: DARK,
          blend: 0.01,
        }),
      ]),
      torus(1.18, 0.0, 0, 0.32, 0.17, { color: '#2a2a2c', blend: 0.02, rotation: [0, 0, 1.1] }),
      arrangeInRing(12, (x, z) => {
        const ringRadius = 0.47
        const cosine = Math.cos(1.1)
        const sine = Math.sin(1.1)
        return ellipsoid(1.18 + x * ringRadius * cosine, x * ringRadius * sine, z * ringRadius, 0.05, 0.05, 0.05, {
          color: '#48484a',
          blend: 0.01,
        })
      }),
      ellipsoid(1.24, -0.03, 0, 0.18, 0.18, 0.18, { color: RUST, blend: 0.02 }),
    ],
    upper: (length) => [
      sculptLimb(length, 0.3, 0.22, look.skin),
      ellipsoid(0, -length * 0.5, 0.08, 0.26, 0.3, 0.24, { color: look.skin, blend: 0.1 }),
      torus(0, -length * 0.62, 0, 0.26, 0.035, { ...PAINT, color: '#2a3a4a', blend: 0.02 }),
      capsule([-0.12, -0.3, 0.27], [0.12, -0.42, 0.27], 0.035, 0.03, { ...PAINT, color: '#2a3a4a', blend: 0.02 }),
    ],
    fore: (length) => [
      sculptLimb(length, 0.23, 0.16, look.skin),
      capsule([0, -length * 0.45, 0], [0, -length * 0.84, 0], 0.235, 0.2, { color: black, blend: 0.02 }),
      arrangeInRing(6, (x, z) =>
        capsule([x * 0.22, -length * 0.62, z * 0.22], [x * 0.36, -length * 0.62, z * 0.36], 0.04, 0.008, {
          color: '#d0d4d8',
          blend: 0.006,
        }),
      ),
    ],
    hand: { skin: look.skin, width: 1.32, ring: STEEL },
  })
}
/** 강 하사: 아직 보고서를 쓰는 퇴역 군인 */
function honest() {
  const look: Skin = { skin: '#b67c54', shade: '#7c4c32', lips: '#8c5240', teeth: '#f0e4cc' }
  const olive = '#66713c'
  const darkOlive = '#434c28'
  const lightOlive = '#8a9450'
  return buildFigure({
    shoulder: [0.92, -0.16, 0],
    eyes: { white: '#f2ecde', iris: '#3a2616', irisRadius: 0.05, pupil: 0.026 },
    lid: '#94603e',
    brow: { color: '#2e2018', at: [0.19, 0.25, 0.48], width: 0.14, radius: 0.034 },
    head: [
      sculptFace(look),
      ellipsoid(0, -0.2, 0.18, 0.37, 0.2, 0.32, { ...PAINT, color: '#7d5a48', blend: 0.09 }),
      ellipsoid(0, 0.42, -0.05, 0.64, 0.48, 0.66, { color: olive, blend: 0.02 }),
      box(0, 0.0, 0.0, 0.8, 0.28, 0.9, 0.02, { operation: 'paint', color: look.skin, blend: 0.001 }),
      torus(0, 0.32, -0.03, 0.62, 0.05, { color: darkOlive, blend: 0.03, scale: [1, 1, 1.04], rotation: [0.05, 0, 0] }),
      ellipsoid(-0.3, 0.72, 0.28, 0.2, 0.13, 0.18, { ...PAINT, color: darkOlive, blend: 0.06 }),
      ellipsoid(0.28, 0.6, 0.42, 0.16, 0.11, 0.16, { ...PAINT, color: lightOlive, blend: 0.06 }),
      ellipsoid(0.46, 0.76, -0.1, 0.16, 0.14, 0.2, { ...PAINT, color: darkOlive, blend: 0.06 }),
      torus(0, 0.5, -0.04, 0.62, 0.025, { color: DARK, blend: 0.01 }),
      box(-0.4, 0.52, 0.48, 0.1, 0.06, 0.05, 0.015, { color: '#e0d4b0', blend: 0.01, rotation: [0, -0.6, 0] }),
      tube(
        [
          [0.56, 0.3, 0.06, 0.028],
          [0.44, -0.2, 0.2, 0.028],
          [0.24, -0.46, 0.3, 0.028],
        ],
        { color: darkOlive, isMirrored: true, blend: 0.01 },
      ),
      box(0.3, -0.05, 0.42, 0.13, 0.04, 0.05, 0.015, { color: '#f0e8d6', blend: 0.008, rotation: [0, 0.5, 0.5] }),
      box(0.3, -0.05, 0.42, 0.13, 0.04, 0.05, 0.015, { color: '#f0e8d6', blend: 0.008, rotation: [0, 0.5, -0.6] }),
    ],
    chin: [
      sculptChin(look),
      ellipsoid(0, -0.16, 0.24, 0.31, 0.15, 0.27, { ...PAINT, color: '#7d5a48', blend: 0.08 }),
      tube(
        [
          [0.3, -0.12, 0.2, 0.026],
          [0, -0.32, 0.38, 0.03],
        ],
        { color: darkOlive, isMirrored: true, blend: 0.01 },
      ),
    ],
    torso: [
      sculptTrunk(olive, olive, 1.04),
      capsule([0, 0, 0], [0, 0.42, 0.04], 0.18, 0.17, { color: look.skin, blend: 0.04 }),
      tube(
        [
          [0.12, 0.08, 0.32, 0.1],
          [0.34, 0.02, 0.32, 0.09],
          [0.4, 0.14, 0.08, 0.1],
        ],
        { color: darkOlive, isMirrored: true, blend: 0.04 },
      ),
      capsule([0, -0.12, 0.42], [0, -1.7, 0.48], 0.015, 0.015, { ...CARVE, color: darkOlive, blend: 0.03 }),
      box(0.38, -0.5, 0.42, 0.2, 0.2, 0.06, 0.04, { color: lightOlive, isMirrored: true, blend: 0.02 }),
      box(0.38, -0.38, 0.47, 0.21, 0.07, 0.05, 0.02, { color: olive, isMirrored: true, blend: 0.01 }),
      sculptRivet(0.38, -0.4, 0.53, 0.028, BRASS),
      sculptRivet(-0.38, -0.4, 0.53, 0.028, BRASS),
      // 군번줄과 훈장
      tube(
        [
          [-0.16, 0.06, 0.36, 0.014],
          [-0.06, -0.3, 0.5, 0.014],
          [0.05, -0.3, 0.5, 0.014],
          [0.16, 0.06, 0.36, 0.014],
        ],
        { color: STEEL, blend: 0.006 },
      ),
      box(-0.03, -0.4, 0.52, 0.055, 0.09, 0.02, 0.02, { color: '#d4d8da', blend: 0.006, rotation: [0, 0, 0.1] }),
      box(0.06, -0.42, 0.51, 0.055, 0.09, 0.02, 0.02, { color: '#b0b6ba', blend: 0.006, rotation: [0, 0, -0.15] }),
      repeat(3, (index) =>
        box(0.24 + index * 0.12, -0.22, 0.46, 0.05, 0.035, 0.04, 0.008, {
          color: ['#b8342c', '#e0c04a', '#3a6a9a'][index]!,
          blend: 0.006,
        }),
      ),
      // 멜빵과 탄띠
      capsule([-0.6, 0.02, 0.24], [-0.5, -1.7, 0.42], 0.06, 0.06, { color: LEATHER, blend: 0.01 }),
      capsule([-0.8, -1.36, 0.32], [0.8, -1.36, 0.32], 0.16, 0.16, { color: LEATHER, blend: 0.02 }),
      box(0, -1.3, 0.5, 0.14, 0.11, 0.05, 0.02, { color: BRASS, blend: 0.01 }),
      box(0.94, 0.06, 0, 0.26, 0.05, 0.16, 0.03, {
        color: darkOlive,
        isMirrored: true,
        blend: 0.02,
        rotation: [0, 0, -0.15],
      }),
      box(0, 0.05, -0.56, 0.5, 0.42, 0.2, 0.1, { color: '#7a6a42', blend: 0.02 }),
      capsule([-0.56, 0.5, -0.56], [0.56, 0.5, -0.56], 0.14, 0.14, { color: lightOlive, blend: 0.02 }),
    ],
    upper: (length) => [
      sculptLimb(length, 0.23, 0.19, olive),
      repeat(3, (index) =>
        [1, -1].map((side) =>
          capsule([0, -0.34 - index * 0.07, 0.235], [side * 0.12, -0.27 - index * 0.07, 0.2], 0.018, 0.018, {
            color: '#e8d070',
            blend: 0.006,
          }),
        ),
      ),
    ],
    fore: (length) => [
      sculptLimb(length * 0.66, 0.19, 0.19, olive),
      torus(0, -length * 0.66, 0, 0.165, 0.05, { color: darkOlive, blend: 0.02 }),
      sculptLimb(length, 0.13, 0.1, look.skin),
      torus(0, -length * 0.88, 0, 0.115, 0.03, { color: DARK, blend: 0.01 }),
      ellipsoid(0, -length * 0.88, 0.13, 0.07, 0.07, 0.03, { color: '#e8e4d0', blend: 0.01 }),
    ],
    hand: { skin: look.skin, width: 1.06 },
  })
}
/** 납덩이: 방호복을 입고 문을 지킨다 */
function rock() {
  const yellow = '#d8b02a'
  const darkYellow = '#957014'
  const lightYellow = '#f0d45e'
  const glass = '#8ab4b0'
  return buildFigure({
    neck: [0, 0.64, 0.14],
    jaw: [0, -0.26, 0.06],
    shoulder: [1.06, -0.16, 0.02],
    arm: [0.94, 0.92],
    eyeAt: [0.17, 0.2, 0.44],
    eyeRadius: 0.085,
    eyes: { white: '#f6f2e4', iris: '#28221c', irisRadius: 0.036 },
    lid: '#a5704e',
    brow: { color: '#3a2618', at: [0.17, 0.335, 0.52], width: 0.09, radius: 0.024 },
    headBox: [-1.05, -0.8, -0.95, 1.05, 1.35, 1.2],
    head: [
      box(0, 0.16, -0.06, 0.64, 0.62, 0.52, 0.3, { color: yellow }),
      box(0, 0.2, 0.42, 0.5, 0.29, 0.1, 0.07, { color: IRON, blend: 0.03 }),
      box(0, 0.2, 0.52, 0.42, 0.22, 0.08, 0.05, { ...CARVE, color: glass, blend: 0.015 }),
      ellipsoid(0, 0.14, 0.38, 0.34, 0.24, 0.12, { color: '#b88460', blend: 0.01 }),
      ellipsoid(0, 0.1, 0.5, 0.06, 0.07, 0.05, { color: '#a87250', blend: 0.02 }),
      [1, -1].flatMap((side) => [1, -1].map((row) => sculptRivet(side * 0.46, 0.2 + row * 0.245, 0.53, 0.035))),
      capsule([-0.36, 0.36, 0.5], [-0.26, 0.38, 0.5], 0.02, 0.02, { color: '#ffffff', blend: 0.005, glow: 0.7 }),
      capsule([0, 0.82, -0.3], [0, 0.82, 0.2], 0.05, 0.05, { color: darkYellow, blend: 0.05 }),
      // 방독 필터
      capsule([0, -0.24, 0.4], [0, -0.26, 0.62], 0.2, 0.17, { color: STEEL, blend: 0.02 }),
      repeat(4, (index) =>
        box((index - 1.5) * 0.08, -0.26, 0.8, 0.02, 0.1, 0.05, 0.01, { ...CARVE, color: DARK, blend: 0.008 }),
      ),
      capsule([0.3, -0.22, 0.38], [0.52, -0.28, 0.66], 0.14, 0.15, { color: IRON, isMirrored: true, blend: 0.02 }),
      capsule([0.51, -0.28, 0.65], [0.56, -0.295, 0.72], 0.12, 0.11, { color: BRASS, isMirrored: true, blend: 0.01 }),
      box(0.3, 0.62, 0.34, 0.12, 0.08, 0.1, 0.02, { ...PAINT, color: darkYellow, blend: 0.05 }),
    ],
    chin: [
      ellipsoid(0, -0.2, 0.06, 0.52, 0.22, 0.42, { color: yellow }),
      torus(0, -0.3, 0.02, 0.48, 0.07, { color: darkYellow, blend: 0.02 }),
    ],
    torso: [
      ellipsoid(0, -0.66, 0, 0.98, 0.88, 0.58, { color: yellow }),
      ellipsoid(0, -1.4, 0.04, 0.96, 0.5, 0.58, { color: yellow, blend: 0.16 }),
      capsule([0.2, 0, 0], [0.96, -0.14, 0], 0.32, 0.34, { color: yellow, isMirrored: true, blend: 0.16 }),
      capsule([0, 0, 0.02], [0, 0.42, 0.08], 0.44, 0.44, { color: yellow, blend: 0.14 }),
      repeat(3, (index) =>
        capsule(
          [0.5 + index * 0.14, -0.3 - index * 0.2, 0.5 - index * 0.05],
          [0.34 + index * 0.1, -0.5 - index * 0.22, 0.56 - index * 0.03],
          0.02,
          0.02,
          { ...CARVE, color: darkYellow, isMirrored: true, blend: 0.05 },
        ),
      ),
      capsule([0, -0.05, 0.5], [0, -1.7, 0.62], 0.03, 0.03, { color: DARK, blend: 0.01 }),
      box(0, -0.3, 0.56, 0.05, 0.07, 0.04, 0.01, { color: STEEL, blend: 0.01 }),
      // 경고 표지와 열쇠 꾸러미
      ellipsoid(-0.42, -0.5, 0.5, 0.2, 0.2, 0.06, { color: lightYellow, blend: 0.01, rotation: [0, -0.3, 0] }),
      repeat(3, (index) =>
        capsule(
          [-0.42, -0.5, 0.57],
          [-0.42 + Math.sin(index * 2.094) * 0.13, -0.5 + Math.cos(index * 2.094) * 0.13, 0.555],
          0.012,
          0.05,
          { ...PAINT, color: DARK, blend: 0.012 },
        ),
      ),
      box(0.42, -0.5, 0.5, 0.18, 0.12, 0.05, 0.02, { color: '#e8e2cc', blend: 0.01, rotation: [0, 0.3, 0] }),
      box(0.42, -0.48, 0.55, 0.13, 0.02, 0.04, 0.005, { ...PAINT, color: DARK, blend: 0.008, rotation: [0, 0.3, 0] }),
      box(0.4, -0.54, 0.55, 0.09, 0.015, 0.04, 0.005, {
        ...PAINT,
        color: '#a83028',
        blend: 0.008,
        rotation: [0, 0.3, 0],
      }),
      capsule([-0.96, -1.3, 0.3], [0.96, -1.3, 0.3], 0.18, 0.18, { color: LEATHER, blend: 0.02 }),
      torus(0.5, -1.32, 0.62, 0.12, 0.02, { color: STEEL, blend: 0.008, rotation: [PI / 2, 0, 0] }),
      repeat(3, (index) =>
        capsule([0.42 + index * 0.08, -1.42, 0.64], [0.38 + index * 0.11, -1.62, 0.66], 0.028, 0.02, {
          color: index % 2 ? BRASS : STEEL,
          blend: 0.008,
        }),
      ),
      // 산소통
      [0.34, -0.34].map((x) => [
        capsule([x, -0.6, -0.62], [x, 0.4, -0.66], 0.24, 0.24, { color: '#a83a2c', blend: 0.02 }),
        capsule([x, 0.6, -0.66], [x, 0.76, -0.66], 0.07, 0.07, { color: STEEL, blend: 0.01 }),
      ]),
      tube(
        [
          [0.34, 0.74, -0.64, 0.05],
          [0.84, 0.6, -0.3, 0.05],
          [0.74, 0.3, 0.3, 0.05],
          [0.56, 0.34, 0.6, 0.05],
        ],
        { color: DARK, blend: 0.01 },
      ),
    ],
    upper: (length) => [
      sculptLimb(length, 0.31, 0.27, yellow),
      repeat(2, (index) =>
        torus(0, -length * (0.5 + index * 0.24), 0, 0.28, 0.03, { ...CARVE, color: darkYellow, blend: 0.04 }),
      ),
    ],
    fore: (length) => [
      sculptLimb(length * 0.8, 0.27, 0.27, yellow),
      torus(0, -length * 0.72, 0, 0.255, 0.06, { color: DARK, blend: 0.02 }),
      sculptLimb(length, 0.18, 0.17, DARK),
    ],
    hand: { skin: '#3a3632', width: 1.34 },
  })
}
/** 모래바람: 눈만 내놓은 유랑자 */
function ambusher() {
  const look: Skin = { skin: '#8f5c3e', shade: '#54301f' }
  const sand = '#c6a064'
  const darkSand = '#957341'
  const lightSand = '#e0c28a'
  const hat = '#a47a42'
  const darkHat = '#6e4d26'
  const red = '#b8322a'
  return buildFigure({
    shoulder: [0.84, -0.18, 0],
    eyes: { white: '#f4ead0', iris: '#6a4a14', irisRadius: 0.05, pupil: 0.022 },
    lid: '#6b4129',
    brow: { color: '#201410', at: [0.18, 0.235, 0.47], width: 0.14, radius: 0.032 },
    headBox: [-1.3, -0.75, -1.1, 1.3, 1.3, 1.15],
    head: [
      sculptFace(look),
      // 얼굴을 감은 천
      repeat(5, (index) =>
        torus(0, -0.06 - index * 0.095, 0.05 + index * 0.008, 0.43 - index * 0.014, 0.085, {
          color: [sand, lightSand, darkSand, sand, lightSand][index]!,
          blend: 0.03,
          rotation: [0.16 - index * 0.06, 0, (index % 2 ? 1 : -1) * 0.07],
          scale: [1, 1, 1.16],
        }),
      ),
      ellipsoid(0, -0.2, 0.2, 0.4, 0.24, 0.36, { color: sand, blend: 0.03 }),
      capsule([-0.42, -0.2, 0.3], [0.4, -0.05, 0.36], 0.018, 0.018, { ...CARVE, color: darkHat, blend: 0.04 }),
      capsule([-0.4, -0.32, 0.32], [0.42, -0.22, 0.32], 0.018, 0.018, { ...CARVE, color: darkHat, blend: 0.04 }),
      // 늘어진 챙
      ellipsoid(0, 0.42, 0, 1.12, 0.07, 0.98, { color: hat, blend: 0.02, rotation: [0.09, 0, 0.05] }),
      torus(0, 0.4, 0, 1.04, 0.045, { color: darkHat, blend: 0.03, rotation: [0.09, 0, 0.05], scale: [1, 1, 0.88] }),
      capsule([0, 0.5, -0.06], [0.02, 0.82, -0.1], 0.5, 0.36, { color: hat, blend: 0.05 }),
      ellipsoid(0, 1.16, -0.06, 0.16, 0.13, 0.34, { ...CARVE, color: darkHat, blend: 0.1 }),
      torus(0, 0.57, -0.06, 0.49, 0.06, { color: red, blend: 0.02, rotation: [0.06, 0, 0.04], scale: [1, 1.4, 1] }),
      tube(
        [
          [0.44, 0.54, -0.2, 0.07],
          [0.74, 0.46, -0.3, 0.09],
          [1.0, 0.24, -0.34, 0.07],
          [1.08, 0.02, -0.3, 0.02],
        ],
        { color: red, blend: 0.03 },
      ),
      repeat(4, (index) =>
        capsule(
          [0.62 + index * 0.07, 0.42, 0.62 - index * 0.12],
          [0.63 + index * 0.07, 0.36, 0.64 - index * 0.12],
          0.03,
          0.01,
          { ...CARVE, color: darkHat, blend: 0.01 },
        ),
      ),
    ],
    chin: [
      ellipsoid(0, -0.12, 0.14, 0.36, 0.17, 0.32, { color: darkSand }),
      capsule([-0.3, -0.1, 0.36], [0.3, -0.18, 0.36], 0.018, 0.018, { ...CARVE, color: darkHat, blend: 0.04 }),
    ],
    torso: [
      ellipsoid(0, -0.72, 0, 0.78, 0.9, 0.48, { color: darkSand }),
      capsule([0, 0, 0], [0, 0.38, 0.04], 0.26, 0.26, { color: sand, blend: 0.06 }),
      // 겹쳐 두른 망토
      [0, 1, 2].map((index) =>
        tube(
          [
            [-0.92 + index * 0.05, -0.1 - index * 0.12, 0.1, 0.22],
            [-0.4, 0.0 - index * 0.24, 0.42 + index * 0.03, 0.17],
            [0.2, -0.18 - index * 0.28, 0.48 + index * 0.03, 0.17],
            [0.9, -0.2 - index * 0.12, 0.12, 0.22],
          ],
          { color: [lightSand, sand, darkSand][index]!, blend: 0.06 },
        ),
      ),
      ellipsoid(0, -1.3, 0.06, 0.88, 0.7, 0.5, { color: sand, blend: 0.1 }),
      repeat(7, (index) =>
        capsule(
          [(index - 3) * 0.2, -0.75, 0.5 - Math.abs(index - 3) * 0.05],
          [(index - 3) * 0.25, -1.7, 0.58 - Math.abs(index - 3) * 0.06],
          0.025,
          0.035,
          { ...CARVE, color: darkSand, blend: 0.07 },
        ),
      ),
      tube(
        [
          [-0.85, -0.42, 0.26, 0.035],
          [-0.2, -0.62, 0.58, 0.035],
          [0.4, -0.76, 0.56, 0.035],
          [0.86, -0.5, 0.28, 0.035],
        ],
        { ...PAINT, color: red, blend: 0.03 },
      ),
      // 뼈 장식과 등에 멘 삽
      repeat(3, (index) =>
        capsule(
          [-0.14 + index * 0.14, -0.1, 0.62],
          [-0.16 + index * 0.16, -0.34 - (index % 2) * 0.06, 0.65],
          0.032,
          0.014,
          { color: '#f0e6cc', blend: 0.008 },
        ),
      ),
      capsule([0.5, -1.2, -0.46], [0.98, 0.72, -0.56], 0.045, 0.045, { color: LEATHER, blend: 0.01 }),
      capsule([0.99, 0.76, -0.56], [1.06, 1.0, -0.57], 0.13, 0.05, { color: STEEL, blend: 0.02 }),
    ],
    upper: (length) => [
      sculptLimb(length, 0.26, 0.23, sand),
      capsule([0.1, -0.1, 0.22], [0.04, -length, 0.22], 0.02, 0.03, { ...CARVE, color: darkSand, blend: 0.05 }),
    ],
    fore: (length) => [
      sculptLimb(length * 0.55, 0.23, 0.26, sand),
      sculptLimb(length, 0.12, 0.09, look.skin),
      repeat(5, (index) =>
        torus(0, -length * (0.56 + index * 0.09), 0, 0.105, 0.04, {
          color: index % 2 ? lightSand : darkSand,
          blend: 0.02,
        }),
      ),
    ],
    hand: { skin: look.skin, width: 1.0, nail: '#c8a888' },
  })
}
/** 세눈이: 가운데 눈이 내일을 보는 돌연변이 */
function fickle() {
  const skin = '#cc7a92'
  const darkSkin = '#8a4560'
  const lightSkin = '#e8a4b4'
  const slime = '#7ac84a'
  const eye = '#d4f06a'
  const sculptBoil = (x: number, y: number, z: number, radius: number) =>
    ellipsoid(x, y, z, radius, radius, radius, { color: slime, blend: 0.03, glow: 0.25 })
  return buildFigure({
    neck: [0, 0.6, 0.12],
    jaw: [0, -0.24, 0.1],
    shoulder: [0.88, -0.16, 0],
    eyeAt: [0.28, 0.06, 0.42],
    eyeRadius: 0.15,
    eyes: [
      { white: eye, iris: '#1a2208', irisRadius: 0.05 },
      { white: eye, iris: '#1a2208', irisRadius: 0.032 },
    ],
    lid: darkSkin,
    head: [
      ellipsoid(0, 0.14, -0.04, 0.6, 0.54, 0.54, { color: skin }),
      ellipsoid(0.3, 0.52, -0.06, 0.34, 0.34, 0.34, { color: skin, blend: 0.14 }),
      ellipsoid(-0.42, -0.16, 0.08, 0.3, 0.3, 0.36, { color: skin, blend: 0.14 }),
      ellipsoid(0.36, -0.2, 0.1, 0.26, 0.26, 0.36, { color: skin, blend: 0.12 }),
      ellipsoid(0, -0.26, 0.24, 0.4, 0.2, 0.32, { color: skin, blend: 0.1 }),
      ellipsoid(0.28, 0.06, 0.46, 0.19, 0.17, 0.12, { ...CARVE, color: darkSkin, isMirrored: true, blend: 0.05 }),
      // 가운데 눈
      ellipsoid(0.02, 0.4, 0.44, 0.22, 0.2, 0.14, { ...CARVE, color: darkSkin, blend: 0.05 }),
      ellipsoid(0.02, 0.4, 0.4, 0.175, 0.175, 0.15, { color: eye, blend: 0.01, glow: 0.3 }),
      ellipsoid(0.02, 0.4, 0.55, 0.035, 0.1, 0.03, { ...PAINT, color: '#1a2208', blend: 0.012 }),
      tube(
        [
          [-0.18, 0.44, 0.48, 0.05],
          [0.02, 0.6, 0.5, 0.055],
          [0.22, 0.44, 0.48, 0.05],
        ],
        { color: skin, blend: 0.03 },
      ),
      ellipsoid(0.045, -0.08, 0.57, 0.022, 0.035, 0.05, { ...CARVE, color: '#4a1c30', isMirrored: true, blend: 0.02 }),
      capsule([-0.34, -0.32, 0.5], [0.34, -0.3, 0.5], 0.05, 0.05, { ...CARVE, color: '#3a0c1a', blend: 0.03 }),
      repeat(5, (index) =>
        box(
          (index - 2) * 0.13 + 0.01,
          -0.36 - (index % 2) * 0.04,
          0.53 - Math.abs(index - 2) * 0.025,
          0.05,
          0.08 + (index % 3) * 0.02,
          0.03,
          0.015,
          { color: index % 2 ? '#e0d49a' : '#f8f0d0', blend: 0.006 },
        ),
      ),
      sculptBoil(-0.5, 0.3, 0.26, 0.08),
      sculptBoil(0.56, 0.26, 0.2, 0.07),
      sculptBoil(-0.36, 0.58, 0.2, 0.05),
      sculptBoil(0.48, -0.26, 0.38, 0.06),
      ellipsoid(0.36, 0.7, 0.14, 0.12, 0.09, 0.12, { ...PAINT, color: lightSkin, blend: 0.07 }),
      ellipsoid(-0.44, -0.1, 0.34, 0.1, 0.13, 0.1, { ...PAINT, color: lightSkin, blend: 0.07 }),
      // 세 가닥 머리카락
      repeat(3, (index) =>
        tube(
          [
            [-0.14 + index * 0.13, 0.62, -0.05, 0.03],
            [-0.2 + index * 0.16, 0.9 + (index % 2) * 0.1, -0.05, 0.025],
            [-0.34 + index * 0.26, 1.06 + (index % 2) * 0.1, 0.04, 0.01],
          ],
          { color: '#4a3020', blend: 0.02 },
        ),
      ),
      capsule([-0.58, 0.1, -0.02], [-0.82, 0.3, -0.06], 0.13, 0.05, { color: skin, blend: 0.05 }),
      ellipsoid(0.66, 0.06, -0.02, 0.09, 0.06, 0.09, { color: darkSkin, blend: 0.05 }),
    ],
    chin: [
      ellipsoid(0, -0.1, 0.2, 0.44, 0.17, 0.32, { color: skin }),
      ellipsoid(0, 0.05, 0.3, 0.33, 0.1, 0.24, { ...CARVE, color: '#3a0c1a', blend: 0.03 }),
      ellipsoid(0.04, 0.0, 0.36, 0.14, 0.05, 0.16, { color: '#e0506a', blend: 0.03 }),
      [-0.2, 0.06, 0.24].map((x) => box(x, 0.03, 0.45, 0.045, 0.07, 0.025, 0.015, { color: '#f0e6bc', blend: 0.006 })),
      sculptBoil(-0.24, -0.16, 0.4, 0.045),
    ],
    torso: [
      ellipsoid(0, -0.6, 0, 0.82, 0.8, 0.54, { color: skin }),
      ellipsoid(0.0, -1.35, 0.06, 0.86, 0.55, 0.6, { color: skin, blend: 0.16 }),
      capsule([0.1, -0.04, 0], [0.82, -0.16, 0], 0.27, 0.28, { color: skin, isMirrored: true, blend: 0.15 }),
      capsule([0, 0, 0], [0, 0.4, 0.06], 0.26, 0.26, { color: darkSkin, blend: 0.1 }),
      // 멜빵바지
      ellipsoid(0, -1.25, 0.1, 0.9, 0.68, 0.6, { color: '#48648a', blend: 0.02 }),
      box(0, -0.72, 0.42, 0.42, 0.3, 0.18, 0.06, { color: '#48648a', blend: 0.02 }),
      tube(
        [
          [-0.36, -0.5, 0.58, 0.07],
          [-0.5, 0.06, 0.34, 0.07],
          [-0.46, 0.12, -0.2, 0.07],
        ],
        { color: '#33496a', blend: 0.02 },
      ),
      tube(
        [
          [0.36, -0.5, 0.58, 0.07],
          [0.62, -0.2, 0.44, 0.05],
        ],
        { color: '#33496a', blend: 0.02 },
      ),
      sculptRivet(-0.35, -0.52, 0.64, 0.055, BRASS),
      sculptRivet(0.35, -0.52, 0.64, 0.055, BRASS),
      box(0.02, -0.78, 0.61, 0.22, 0.15, 0.03, 0.02, { color: '#5a789e', blend: 0.01 }),
      box(-0.3, -1.2, 0.68, 0.14, 0.13, 0.05, 0.02, { color: RUST, blend: 0.01, rotation: [0, 0, 0.2] }),
      box(0.02, -0.6, 0.64, 0.05, 0.1, 0.03, 0.01, { color: '#e8d04a', blend: 0.008, rotation: [0, 0, 0.3] }),
      sculptBoil(-0.62, -0.3, 0.4, 0.09),
      sculptBoil(0.68, -0.44, 0.34, 0.07),
      sculptBoil(0.2, -0.2, 0.52, 0.055),
      sculptBoil(-0.9, 0.08, 0.1, 0.08),
      // 어깨에 난 작은 손
      capsule([0.74, 0.02, -0.1], [0.9, 0.42, -0.06], 0.09, 0.07, { color: skin, blend: 0.06 }),
      repeat(4, (index) =>
        capsule(
          [0.9 + (index - 1.5) * 0.03, 0.46, -0.06],
          [0.9 + (index - 1.5) * 0.1, 0.64 - Math.abs(index - 1.5) * 0.03, -0.02],
          0.035,
          0.025,
          { color: lightSkin, blend: 0.02 },
        ),
      ),
    ],
    upper: (length) => [sculptLimb(length, 0.24, 0.19, skin), sculptBoil(0.06, -0.4, 0.2, 0.055)],
    fore: (length) => [
      sculptLimb(length, 0.2, 0.15, skin),
      ellipsoid(-0.08, -length * 0.4, 0.1, 0.14, 0.18, 0.14, { color: lightSkin, blend: 0.1 }),
      sculptBoil(0.1, -length * 0.65, 0.14, 0.05),
    ],
    hand: { skin, nail: '#5a2c40', width: 1.2 },
  })
}
/** 불티: 용접면을 쓴 용접공 */
function avenger() {
  const mask = '#4c5262'
  const darkMask = '#2c313e'
  const hot = '#ffc24a'
  const apron = '#7a4424'
  const darkApron = '#54301a'
  const shirt = '#5c6a78'
  return buildFigure({
    neck: [0, 0.66, 0.1],
    jaw: [0, -0.36, 0.06],
    shoulder: [0.92, -0.16, 0],
    eyeAt: [0.15, 0.14, 0.42],
    eyeRadius: 0.05,
    eyes: { white: '#fff6c0', glow: 1 },
    headBox: [-1.05, -0.9, -0.95, 1.05, 1.2, 1.05],
    head: [
      ellipsoid(0, 0.18, -0.16, 0.5, 0.52, 0.46, { color: '#3a2a22' }),
      // 용접면
      box(0, 0.06, 0.12, 0.53, 0.56, 0.44, 0.2, { color: mask, blend: 0.02 }),
      capsule([0, 0.5, 0.42], [0, -0.42, 0.6], 0.12, 0.08, { color: mask, blend: 0.14 }),
      box(0, 0.14, 0.55, 0.37, 0.155, 0.1, 0.03, { color: darkMask, blend: 0.015 }),
      box(0, 0.14, 0.66, 0.3, 0.1, 0.06, 0.02, { ...CARVE, color: '#5a2208', blend: 0.012 }),
      box(0, 0.14, 0.56, 0.29, 0.09, 0.04, 0.01, { color: hot, blend: 0.008, glow: 0.75 }),
      box(0, 0.17, 0.6, 0.2, 0.03, 0.02, 0.01, { ...PAINT, color: '#fff4c8', blend: 0.012, glow: 1 }),
      repeat(3, (index) =>
        [1, -1].map((x) =>
          box(x * 0.2, -0.16 - index * 0.09, 0.56 - index * 0.01, 0.1, 0.018, 0.08, 0.008, {
            ...CARVE,
            color: DARK,
            blend: 0.008,
            rotation: [0, x * 0.25, 0],
          }),
        ),
      ),
      [
        [0.42, 0.46, 0.4],
        [0.44, -0.3, 0.44],
      ].map(([x, y, z]) => ellipsoid(x!, y!, z!, 0.04, 0.04, 0.04, { color: STEEL, isMirrored: true, blend: 0.008 })),
      capsule([0.54, 0.14, -0.06], [0.64, 0.14, -0.06], 0.17, 0.13, { color: RUST, isMirrored: true, blend: 0.02 }),
      ellipsoid(0.7, 0.14, -0.06, 0.05, 0.07, 0.07, { color: BRASS, isMirrored: true, blend: 0.01 }),
      tube(
        [
          [-0.58, 0.2, -0.08, 0.06],
          [-0.4, 0.62, -0.06, 0.06],
          [0, 0.76, -0.04, 0.06],
          [0.4, 0.62, -0.06, 0.06],
          [0.58, 0.2, -0.08, 0.06],
        ],
        { color: RUST, blend: 0.02 },
      ),
      box(0.3, 0.42, 0.52, 0.12, 0.09, 0.04, 0.01, { color: '#c0302a', blend: 0.008, rotation: [-0.2, 0.2, -0.1] }),
      box(0.3, 0.42, 0.57, 0.07, 0.018, 0.02, 0.005, { color: '#ffd86a', blend: 0.004, rotation: [-0.2, 0.2, -0.1] }),
      capsule([-0.42, 0.34, 0.5], [-0.24, -0.02, 0.58], 0.012, 0.012, { ...PAINT, color: STEEL, blend: 0.01 }),
      ellipsoid(-0.3, -0.3, 0.54, 0.16, 0.12, 0.1, { ...PAINT, color: RUST, blend: 0.08 }),
      repeat(4, (index) =>
        tube(
          [
            [0.1 - index * 0.07, 0.62, -0.34, 0.1],
            [0.3 - index * 0.2, 0.5, -0.7, 0.1],
            [0.36 - index * 0.24, 0.04, -0.78, 0.03],
          ],
          { color: index % 2 ? '#3a2a22' : '#5a3a28', blend: 0.05 },
        ),
      ),
    ],
    chin: [box(0, -0.16, 0.28, 0.3, 0.1, 0.26, 0.08, { color: darkMask })],
    torso: [
      sculptTrunk(shirt, shirt, 1.06),
      capsule([0, 0, 0], [0, 0.36, 0.04], 0.2, 0.18, { color: '#8a5a40', blend: 0.05 }),
      // 붉은 목수건과 가죽 앞치마
      torus(0, 0.12, 0.04, 0.32, 0.13, { color: '#a8322a', blend: 0.04, rotation: [0.2, 0, 0] }),
      tube(
        [
          [-0.16, 0.0, 0.4, 0.09],
          [-0.24, -0.3, 0.52, 0.11],
          [-0.2, -0.46, 0.52, 0.02],
        ],
        { color: '#c24434', blend: 0.03 },
      ),
      box(0, -1.02, 0.4, 0.52, 0.76, 0.14, 0.08, { color: apron, blend: 0.03 }),
      capsule([0.4, -0.32, 0.46], [0.6, 0.04, 0.16], 0.055, 0.055, { color: darkApron, isMirrored: true, blend: 0.02 }),
      box(0, -1.1, 0.53, 0.3, 0.2, 0.05, 0.03, { color: darkApron, blend: 0.02 }),
      repeat(4, (index) => sculptRivet((index % 2 ? 1 : -1) * 0.44, index < 2 ? -0.36 : -1.1, 0.54, 0.035, BRASS)),
      repeat(5, (index) =>
        ellipsoid(-0.36 + index * 0.19, -0.56 - ((index * 7) % 3) * 0.1, 0.53, 0.04, 0.03, 0.04, {
          ...PAINT,
          color: '#2a1810',
          blend: 0.03,
        }),
      ),
      capsule([-0.12, -0.95, 0.62], [-0.2, -0.62, 0.64], 0.035, 0.035, { color: STEEL, blend: 0.01 }),
      box(-0.21, -0.58, 0.64, 0.075, 0.05, 0.035, 0.01, { color: STEEL, blend: 0.01 }),
      capsule([0.12, -0.95, 0.62], [0.15, -0.68, 0.63], 0.045, 0.045, { color: '#d8b040', blend: 0.01 }),
      // 문짝을 잘라 만든 어깨판과 가스통
      box(0.98, 0.04, 0, 0.36, 0.07, 0.36, 0.03, {
        color: RUST,
        isMirrored: true,
        blend: 0.02,
        rotation: [0, 0, -0.35],
      }),
      box(1.0, 0.1, 0, 0.3, 0.05, 0.12, 0.02, {
        color: DARK_RUST,
        isMirrored: true,
        blend: 0.01,
        rotation: [0, 0, -0.35],
      }),
      capsule([-0.46, -0.6, -0.58], [-0.46, 0.44, -0.62], 0.22, 0.22, { color: '#3f7a6a', blend: 0.02 }),
      capsule([-0.46, 0.62, -0.62], [-0.46, 0.8, -0.62], 0.06, 0.06, { color: BRASS, blend: 0.01 }),
      tube(
        [
          [-0.46, 0.78, -0.6, 0.04],
          [-0.9, 0.66, -0.4, 0.04],
          [-1.06, 0.2, -0.3, 0.04],
        ],
        { color: '#c0302a', blend: 0.01 },
      ),
    ],
    upper: (length) => [sculptLimb(length, 0.23, 0.2, shirt)],
    fore: (length) => [
      sculptLimb(length * 0.6, 0.2, 0.19, shirt),
      capsule([0, -length * 0.42, 0], [0, -length * 0.95, 0], 0.27, 0.17, { color: apron, blend: 0.02 }),
      torus(0, -length * 0.4, 0, 0.26, 0.04, { color: darkApron, blend: 0.02 }),
      capsule([0, -length * 0.5, 0.25], [0, -length * 0.86, 0.19], 0.012, 0.012, {
        ...CARVE,
        color: darkApron,
        blend: 0.02,
      }),
    ],
    hand: { skin: apron, width: 1.24 },
  })
}
/** 거울이: 깨진 거울로 만든 가면 */
function mimic() {
  const hood = '#523e58'
  const darkHood = '#2e2234'
  const glassColors = ['#a8d4e0', '#6ea6b8', '#d8f0f4', '#4e8298', '#8cc0cf', '#bfe2ea', '#5f96aa']
  const shards: Parts[] = [
    [-0.24, 0.42, 0.3],
    [0.04, 0.46, -0.2],
    [0.28, 0.38, 0.5],
    [-0.32, 0.14, -0.4],
    [-0.08, 0.2, 0.7],
    [0.12, 0.2, 0.1],
    [0.33, 0.1, -0.3],
    [-0.24, -0.12, 0.2],
    [0.0, -0.08, -0.6],
    [0.24, -0.14, 0.45],
    [-0.14, -0.34, -0.3],
    [0.14, -0.36, 0.25],
  ].map(([x, y, angle], index) =>
    box(x!, y!, 0.47 - x! * x! * 0.5 - (y! - 0.05) ** 2 * 0.22, 0.135, 0.125, 0.035, 0.01, {
      color: glassColors[index % glassColors.length]!,
      blend: 0.006,
      rotation: [(y! - 0.05) * -0.35 + ((index % 3) - 1) * 0.07, x! * 0.8, angle!],
      glow: 0.12 + (index % 3) * 0.07,
    }),
  )
  return buildFigure({
    neck: [0, 0.68, 0.1],
    jaw: [0, -0.3, 0.08],
    shoulder: [0.86, -0.18, 0],
    eyeAt: [0.17, 0.14, 0.46],
    eyeRadius: 0.055,
    eyes: { white: '#ff4040', glow: 1 },
    headBox: [-1.05, -0.75, -0.95, 1.05, 1.3, 1.0],
    head: [
      // 두건
      ellipsoid(0, 0.2, -0.14, 0.64, 0.72, 0.6, { color: hood }),
      capsule([0, 0.72, -0.1], [0.06, 1.0, -0.36], 0.24, 0.05, { color: hood, blend: 0.1 }),
      ellipsoid(0, 0.08, 0.42, 0.5, 0.58, 0.34, { ...CARVE, color: darkHood, blend: 0.05 }),
      ellipsoid(0, 0.04, 0.12, 0.45, 0.54, 0.34, { color: '#1a141c', blend: 0.02 }),
      shards,
      tube(
        [
          [-0.44, 0.52, 0.34, 0.016],
          [-0.12, 0.28, 0.5, 0.016],
          [0.0, 0.04, 0.52, 0.016],
          [0.4, -0.3, 0.42, 0.016],
        ],
        { ...CARVE, color: '#10141a', blend: 0.012 },
      ),
      capsule([0.0, 0.04, 0.52], [-0.18, -0.36, 0.46], 0.014, 0.014, { ...CARVE, color: '#10141a', blend: 0.012 }),
      ellipsoid(0.17, 0.14, 0.52, 0.1, 0.07, 0.08, { ...CARVE, color: '#140c10', isMirrored: true, blend: 0.02 }),
      // 그려 넣은 웃음
      tube(
        [
          [-0.22, -0.16, 0.5, 0.02],
          [-0.1, -0.26, 0.51, 0.024],
          [0.1, -0.26, 0.51, 0.024],
          [0.22, -0.16, 0.5, 0.02],
        ],
        { color: '#a02028', blend: 0.008 },
      ),
      tube(
        [
          [0.4, 0.5, 0.28, 0.05],
          [0.5, 0.05, 0.32, 0.06],
          [0.4, -0.42, 0.34, 0.06],
        ],
        { color: darkHood, isMirrored: true, blend: 0.03 },
      ),
      repeat(4, (index) =>
        capsule(
          [-0.5 + index * 0.04, 0.4 - index * 0.18, 0.32],
          [-0.38 + index * 0.03, 0.36 - index * 0.18, 0.38],
          0.014,
          0.014,
          { color: '#d8c8a0', blend: 0.005 },
        ),
      ),
    ],
    chin: [ellipsoid(0, -0.1, 0.12, 0.32, 0.14, 0.24, { color: darkHood })],
    torso: [
      sculptTrunk(hood, hood),
      ellipsoid(0, 0.1, 0, 0.48, 0.3, 0.42, { color: hood, blend: 0.1 }),
      repeat(5, (index) =>
        tube(
          [
            [(index - 2) * 0.18, 0.02, 0.4 - Math.abs(index - 2) * 0.06, 0.07],
            [(index - 2) * 0.24, -0.34 - (index % 2) * 0.12, 0.48 - Math.abs(index - 2) * 0.06, 0.09],
            [(index - 2) * 0.27, -0.62 - (index % 2) * 0.16, 0.5 - Math.abs(index - 2) * 0.06, 0.02],
          ],
          { color: index % 2 ? darkHood : '#6a5070', blend: 0.04 },
        ),
      ),
      capsule([-0.72, -0.1, 0.26], [0.56, -1.5, 0.44], 0.06, 0.06, { color: LEATHER, blend: 0.01 }),
      repeat(6, (index) =>
        box(
          -0.56 + index * 0.21,
          -0.27 - index * 0.23,
          0.47 + (index > 0 && index < 5 ? 0.05 : 0),
          0.07,
          0.09,
          0.02,
          0.008,
          { color: glassColors[index]!, blend: 0.006, rotation: [0, 0, index * 0.9], glow: 0.2 },
        ),
      ),
      capsule([-0.7, -1.38, 0.32], [0.7, -1.38, 0.32], 0.13, 0.13, { color: LEATHER, blend: 0.02 }),
      repeat(4, (index) =>
        capsule(
          [-0.72 - index * 0.12, 0.06 - index * 0.02, 0.12 - index * 0.04],
          [-0.76 - index * 0.18, 0.4 - index * 0.07, 0.06 - index * 0.06],
          0.07,
          0.008,
          { color: glassColors[index + 2]!, blend: 0.008, glow: 0.15 },
        ),
      ),
      ellipsoid(0.9, -0.06, 0, 0.28, 0.2, 0.3, { color: IRON, blend: 0.02 }),
    ],
    upper: (length) => [
      sculptLimb(length, 0.22, 0.17, hood),
      torus(0, -length * 0.5, 0, 0.2, 0.035, { color: LEATHER, blend: 0.01 }),
    ],
    fore: (length) => [
      sculptLimb(length, 0.17, 0.11, darkHood),
      sculptWraps(length, 0.15, '#8a7a88', '#5e4a64'),
      repeat(3, (index) =>
        box(0.0, -length * (0.4 + index * 0.16), 0.17, 0.06, 0.07, 0.02, 0.008, {
          color: glassColors[index * 2]!,
          blend: 0.006,
          rotation: [0, 0, index],
          glow: 0.2,
        }),
      ),
    ],
    hand: { skin: '#5e4a64', width: 1.02 },
  })
}
/** 녹슨 여왕: 톱니바퀴 왕관을 쓴 황무지의 지배자 */
function ruler() {
  const look: Skin = {
    skin: '#7a4a34',
    shade: '#452419',
    lips: '#a8283a',
    teeth: '#f4ecdc',
    width: 0.96,
    hasEars: false,
  }
  const hair = '#e4dcd4'
  const darkHair = '#b4a8a4'
  const red = '#c8302c'
  const cloak = '#6a2420'
  const darkCloak = '#451612'
  const sculptBraid = (x: number, z: number, index: number): Parts =>
    repeat(6, (ring) =>
      ellipsoid(
        x * (0.52 + ring * 0.04) + 0.02 * (ring % 2),
        0.2 - ring * 0.15,
        z - ring * 0.01 + (index ? 0.02 : 0),
        0.095 - ring * 0.006,
        0.105,
        0.09,
        { color: ring % 2 ? hair : darkHair, blend: 0.02 },
      ),
    )
  const wheel: Point3 = [0, 0.62, -0.04]
  return buildFigure({
    neck: [0, 0.74, 0.1],
    shoulder: [0.92, -0.16, 0],
    eyes: { white: '#ffdc6a', iris: '#2a120a', irisRadius: 0.05, glow: 0.35 },
    lid: '#5a3020',
    brow: { color: '#1c100c', at: [0.19, 0.24, 0.47], width: 0.13, radius: 0.026 },
    headBox: [-1.05, -0.95, -0.95, 1.05, 1.3, 1.0],
    head: [
      sculptFace(look),
      box(0, 0.05, 0.5, 0.6, 0.075, 0.3, 0.02, { ...PAINT, color: red, blend: 0.02 }),
      ellipsoid(0, 0.34, -0.14, 0.5, 0.42, 0.48, { color: hair, blend: 0.03 }),
      repeat(5, (index) =>
        capsule(
          [(index - 2) * 0.16, 0.6, 0.3],
          [(index - 2) * 0.17, 0.42, 0.42 - Math.abs(index - 2) * 0.04],
          0.07,
          0.05,
          { color: index % 2 ? darkHair : hair, blend: 0.02 },
        ),
      ),
      [1, -1].map((side) => [
        sculptBraid(side, 0.1, 0),
        sculptBraid(side * 1.14, -0.08, 1),
        sculptBraid(side * 1.0, -0.28, 0),
      ]),
      [1, -1].map((side) =>
        [0.1, -0.5].map((y) =>
          torus(side * (y > 0 ? 0.55 : 0.69), y, 0.09, 0.1, 0.028, { color: BRASS, blend: 0.008 }),
        ),
      ),
      torus(0.45, -0.2, 0.2, 0.08, 0.02, { color: BRASS, isMirrored: true, blend: 0.008, rotation: [PI / 2, 0.6, 0] }),
      // 전차의 톱니바퀴
      torus(...wheel, 0.52, 0.1, { color: RUST, blend: 0.02, scale: [1, 1.5, 1], rotation: [-0.1, 0, 0] }),
      torus(0, 0.52, -0.02, 0.53, 0.04, { color: DARK_RUST, blend: 0.01, rotation: [-0.1, 0, 0] }),
      arrangeInRing(10, (x, z, index) =>
        capsule(
          [x * 0.55, 0.72 + z * 0.05, z * 0.55 - 0.05],
          [x * 0.6, (index % 5 === 0 ? 1.12 : 0.96) + z * 0.05, z * 0.6 - 0.07],
          0.1,
          0.085,
          { color: index % 2 ? RUST : '#bc6a34', blend: 0.012 },
        ),
      ),
      arrangeInRing(10, (x, z) => sculptRivet(x * 0.625, 0.62 + z * 0.055, z * 0.625 - 0.04, 0.03, '#d8a070')),
      ellipsoid(0, 0.68, 0.6, 0.13, 0.13, 0.06, { color: BRASS, blend: 0.01 }),
      ellipsoid(0, 0.68, 0.65, 0.07, 0.07, 0.04, { color: '#48b0d8', blend: 0.008, glow: 0.6 }),
      ellipsoid(0.3, 0.6, 0.5, 0.12, 0.07, 0.1, { ...PAINT, color: '#d88a4a', blend: 0.06 }),
    ],
    chin: [
      sculptChin(look),
      capsule([0, -0.08, 0.44], [0, -0.26, 0.46], 0.02, 0.018, { ...PAINT, color: red, blend: 0.015 }),
    ],
    torso: [
      sculptTrunk(cloak, cloak),
      capsule([0, 0, 0], [0, 0.5, 0.04], 0.14, 0.13, { color: look.skin, blend: 0.05 }),
      ellipsoid(0, -0.1, 0.24, 0.3, 0.2, 0.2, { color: look.skin, blend: 0.05 }),
      repeat(3, (index) =>
        torus(0, 0.12 + index * 0.1, 0.03, 0.15, 0.03, { color: index % 2 ? RUST : BRASS, blend: 0.008 }),
      ),
      // 고철 흉갑
      ellipsoid(0.24, -0.5, 0.3, 0.28, 0.27, 0.24, { color: RUST, isMirrored: true, blend: 0.03 }),
      box(0, -0.98, 0.3, 0.42, 0.3, 0.2, 0.08, { color: IRON, blend: 0.03 }),
      repeat(3, (index) =>
        box(0, -0.82 - index * 0.17, 0.5, 0.38 - index * 0.02, 0.06, 0.05, 0.02, {
          color: index % 2 ? DARK_RUST : RUST,
          blend: 0.01,
        }),
      ),
      ellipsoid(0, -0.46, 0.5, 0.07, 0.07, 0.05, { color: '#48b0d8', blend: 0.01, glow: 0.6 }),
      repeat(4, (index) => sculptRivet((index < 2 ? -1 : 1) * 0.33, -0.82 - (index % 2) * 0.34, 0.54, 0.03, '#d8a070')),
      ellipsoid(0, -1.6, 0.1, 0.76, 0.4, 0.5, { color: darkCloak, blend: 0.05 }),
      // 물병 목걸이
      tube(
        [
          [-0.34, 0.02, 0.32, 0.02],
          [0, -0.24, 0.52, 0.02],
          [0.34, 0.02, 0.32, 0.02],
        ],
        { color: BRASS, blend: 0.006 },
      ),
      // 타이어 어깨와 털망토
      [1, -1].map((side) =>
        [0, 1].map((ring) =>
          torus(side * (0.9 + ring * 0.12), 0.04 - ring * 0.16, 0, 0.27 + ring * 0.02, 0.12, {
            color: ring ? '#38383a' : '#28282a',
            blend: 0.015,
            rotation: [0, 0, side * -0.4],
          }),
        ),
      ),
      repeat(5, (index) =>
        capsule(
          [1.0 + (index % 2) * 0.1, 0.14 - index * 0.02, (index - 2) * 0.15],
          [1.24, 0.5 - Math.abs(index - 2) * 0.07, (index - 2) * 0.22],
          0.05,
          0.01,
          { color: '#c0b8a8', isMirrored: true, blend: 0.01 },
        ),
      ),
      ellipsoid(0, -0.6, -0.42, 1.04, 1.1, 0.2, { color: darkCloak, blend: 0.04 }),
      tube(
        [
          [-0.56, 0.24, -0.2, 0.13],
          [-0.36, 0.42, -0.34, 0.13],
          [0.36, 0.42, -0.34, 0.13],
          [0.56, 0.24, -0.2, 0.13],
        ],
        { color: '#8a7460', blend: 0.06 },
      ),
    ],
    upper: (length) => [
      sculptLimb(length, 0.17, 0.14, look.skin),
      repeat(2, (index) =>
        torus(0, -0.42 - index * 0.12, 0, 0.17, 0.035, { color: index % 2 ? RUST : BRASS, blend: 0.01 }),
      ),
    ],
    fore: (length) => [
      sculptLimb(length, 0.14, 0.09, look.skin),
      capsule([0, -length * 0.3, 0], [0, -length * 0.82, 0], 0.18, 0.14, { color: RUST, blend: 0.02 }),
      repeat(3, (index) =>
        torus(0, -length * (0.34 + index * 0.22), 0, 0.17 - index * 0.012, 0.03, {
          color: index % 2 ? IRON : DARK_RUST,
          blend: 0.01,
        }),
      ),
    ],
    hand: { skin: look.skin, nail: red, width: 0.98, ring: BRASS },
  })
}

export const FIGURES: Record<OpponentId, () => Figure> = {
  coward,
  bluffer,
  charger,
  honest,
  rock,
  ambusher,
  fickle,
  avenger,
  mimic,
  ruler,
}
