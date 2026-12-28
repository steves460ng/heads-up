/** 안개 낀 항구에 모인 열 명 */
import type { OpponentId } from '../../../core/config.ts'
import { box, capsule, ellipsoid, torus, tube, type Parts } from '../../../stage/sculpt.ts'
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

const DARK = '#171a20'
const BRASS = '#c4943e'
const DARK_BRASS = '#7a5422'
const GOLD = '#e0b04a'
const LEATHER = '#54341e'
const ROPE = '#b89a62'

/** 몸에 붙어 자란 따개비 */
const sculptBarnacle = (x: number, y: number, z: number, radius = 0.06) => [
  ellipsoid(x, y, z, radius, radius, radius, { color: '#cfc6ae', blend: 0.015 }),
  ellipsoid(x * 1.06, y * 1.03, z + (z >= 0 ? radius * 0.8 : 0), radius * 0.4, radius * 0.4, radius * 0.5, {
    ...CARVE,
    color: '#3c3a34',
    blend: 0.008,
  }),
]

/** 뻐끔이: 물과 뭍 사이의 어인 */
function coward() {
  const scale = '#3f9490'
  const darkScale = '#21585c'
  const lightScale = '#a8d8bc'
  const fin = '#e07a3a'
  const darkFin = '#a84a22'
  return buildFigure({
    neck: [0, 0.58, 0.14],
    jaw: [0, -0.2, 0.12],
    shoulder: [0.76, -0.12, 0.02],
    arm: [0.84, 0.82],
    eyeAt: [0.4, 0.28, 0.24],
    eyeRadius: 0.24,
    eyes: { white: '#f4ecc0', iris: '#141c20', irisRadius: 0.1 },
    lid: darkScale,
    head: [
      ellipsoid(0, 0.08, 0, 0.56, 0.5, 0.52, { color: scale }),
      ellipsoid(0, -0.1, 0.3, 0.44, 0.24, 0.3, { color: scale, blend: 0.14 }),
      ellipsoid(0.4, 0.28, 0.14, 0.27, 0.28, 0.25, { color: scale, isMirrored: true, blend: 0.07 }),
      // 두꺼운 입술
      tube(
        [
          [-0.36, -0.2, 0.4, 0.06],
          [0, -0.13, 0.62, 0.075],
          [0.36, -0.2, 0.4, 0.06],
        ],
        { color: '#d89a80', blend: 0.03 },
      ),
      ellipsoid(0.07, 0.05, 0.56, 0.02, 0.03, 0.05, { ...CARVE, color: darkScale, isMirrored: true, blend: 0.02 }),
      // 등지느러미와 귀지느러미
      repeat(7, (index) =>
        capsule(
          [0, 0.5 - Math.max(0, index - 3) * 0.08, 0.18 - index * 0.12],
          [0, 0.98 - Math.abs(index - 2) * 0.07, 0.08 - index * 0.16],
          0.045,
          0.016,
          { color: index % 2 ? fin : darkFin, blend: 0.05 },
        ),
      ),
      box(0, 0.64, -0.16, 0.022, 0.22, 0.32, 0.02, { color: fin, blend: 0.05 }),
      repeat(4, (index) =>
        capsule([0.52, 0.06 - index * 0.08, 0.02], [0.96 - index * 0.05, 0.3 - index * 0.2, -0.1], 0.05, 0.016, {
          color: index % 2 ? darkFin : fin,
          isMirrored: true,
          blend: 0.05,
        }),
      ),
      repeat(3, (index) =>
        tube(
          [
            [0.46, -0.06 - index * 0.02, 0.28 - index * 0.1, 0.02],
            [0.5, -0.22, 0.24 - index * 0.1, 0.02],
            [0.42, -0.36, 0.22 - index * 0.1, 0.02],
          ],
          { ...CARVE, color: '#8a2f30', isMirrored: true, blend: 0.02 },
        ),
      ),
      repeat(7, (index) =>
        ellipsoid(Math.sin(index * 2.3) * 0.3, 0.32 + Math.cos(index * 1.7) * 0.1, 0.4, 0.05, 0.04, 0.08, {
          ...PAINT,
          color: darkScale,
          blend: 0.03,
        }),
      ),
      tube(
        [
          [0.3, -0.2, 0.46, 0.03],
          [0.48, -0.36, 0.52, 0.02],
          [0.5, -0.54, 0.5, 0.008],
        ],
        { color: '#d89a80', isMirrored: true, blend: 0.02 },
      ),
    ],
    chin: [
      ellipsoid(0, -0.08, 0.18, 0.4, 0.16, 0.34, { color: lightScale }),
      tube(
        [
          [-0.32, 0.0, 0.3, 0.05],
          [0, -0.03, 0.5, 0.07],
          [0.32, 0.0, 0.3, 0.05],
        ],
        { color: '#c8866e', blend: 0.03 },
      ),
      ellipsoid(0, 0.08, 0.24, 0.26, 0.08, 0.2, { ...CARVE, color: '#4a1420', blend: 0.03 }),
    ],
    torso: [
      ellipsoid(0, -0.68, 0.02, 0.62, 0.82, 0.48, { color: scale }),
      ellipsoid(0, -0.7, 0.24, 0.44, 0.8, 0.34, { color: lightScale, blend: 0.05 }),
      repeat(7, (index) =>
        capsule([-0.3, -0.28 - index * 0.18, 0.56], [0.3, -0.28 - index * 0.18, 0.56], 0.014, 0.014, {
          ...CARVE,
          color: '#6ab09c',
          blend: 0.03,
        }),
      ),
      capsule([0.1, -0.06, 0], [0.7, -0.14, 0.02], 0.2, 0.21, { color: scale, isMirrored: true, blend: 0.13 }),
      capsule([0, 0, 0], [0, 0.4, 0.08], 0.24, 0.26, { color: scale, blend: 0.08 }),
      // 그물 조각과 목줄에 꿴 조개
      repeat(5, (index) =>
        tube(
          [
            [-0.78 + index * 0.06, 0.04 - index * 0.16, 0.22, 0.02],
            [-0.3, -0.28 - index * 0.2, 0.56, 0.02],
            [0.2 - index * 0.08, -0.72 - index * 0.16, 0.6, 0.02],
          ],
          { color: ROPE, blend: 0.008 },
        ),
      ),
      repeat(5, (index) =>
        tube(
          [
            [-0.7 + index * 0.18, -0.02 - index * 0.12, 0.34 + index * 0.05, 0.02],
            [-0.66 + index * 0.16, -0.7 - index * 0.12, 0.5 + index * 0.02, 0.02],
          ],
          { color: ROPE, blend: 0.008 },
        ),
      ),
      tube(
        [
          [-0.36, 0.1, 0.24, 0.022],
          [0, -0.14, 0.48, 0.022],
          [0.36, 0.1, 0.24, 0.022],
        ],
        { color: LEATHER, blend: 0.01 },
      ),
      ellipsoid(0, -0.22, 0.53, 0.11, 0.12, 0.05, { color: '#f0dcc4', blend: 0.01 }),
      repeat(3, (index) =>
        capsule([0, -0.32, 0.56], [(index - 1) * 0.07, -0.14, 0.57], 0.01, 0.012, {
          ...CARVE,
          color: '#b08a70',
          blend: 0.01,
        }),
      ),
      repeat(5, (index) =>
        capsule(
          [(index - 2) * 0.1, 0.0, -0.4],
          [(index - 2) * 0.2, 0.5 - Math.abs(index - 2) * 0.08, -0.62],
          0.05,
          0.018,
          { color: index % 2 ? fin : darkFin, blend: 0.06 },
        ),
      ),
    ],
    upper: (length) => [
      sculptLimb(length, 0.18, 0.13, scale),
      ellipsoid(0, -0.3, -0.12, 0.08, 0.14, 0.1, { ...PAINT, color: darkScale, blend: 0.08 }),
    ],
    fore: (length) => [
      sculptLimb(length, 0.14, 0.1, scale),
      repeat(3, (index) =>
        capsule(
          [-0.08, -length * (0.25 + index * 0.16), -0.04],
          [-0.32 + index * 0.05, -length * (0.12 + index * 0.16), -0.12],
          0.04,
          0.012,
          { color: index % 2 ? darkFin : fin, blend: 0.04 },
        ),
      ),
      ellipsoid(0.05, -length * 0.5, 0.08, 0.07, 0.24, 0.07, { ...PAINT, color: lightScale, blend: 0.08 }),
    ],
    hand: { skin: scale, nail: lightScale, width: 1.04 },
  })
}
/** 마담 제나: 틀린 적이 없다는 점성술사 */
function bluffer() {
  const look: Skin = {
    skin: '#cc9268',
    shade: '#855034',
    lips: '#b02a4a',
    teeth: '#fff4e0',
    width: 0.94,
    hasEars: false,
  }
  const purple = '#6a3a94'
  const darkPurple = '#432060'
  const lightPurple = '#9a62c0'
  const teal = '#2a8a84'
  return buildFigure({
    neck: [0, 0.72, 0.1],
    shoulder: [0.76, -0.18, 0],
    eyes: { white: '#f6eede', iris: '#4a8a5a', irisRadius: 0.055, pupil: 0.025 },
    lid: '#5a3a80',
    brow: { color: '#241014', at: [0.19, 0.25, 0.46], width: 0.13, radius: 0.022 },
    headBox: [-1.05, -0.8, -0.95, 1.05, 1.35, 1.0],
    head: [
      sculptFace(look),
      ellipsoid(0.29, -0.06, 0.38, 0.1, 0.07, 0.09, { ...PAINT, color: '#d0705a', isMirrored: true, blend: 0.07 }),
      ellipsoid(-0.2, -0.17, 0.5, 0.022, 0.022, 0.03, { ...PAINT, color: '#2a1210', blend: 0.01 }),
      // 터번
      ellipsoid(0, 0.56, -0.08, 0.6, 0.38, 0.56, { color: purple, blend: 0.03 }),
      repeat(5, (index) =>
        tube(
          [
            [-0.52, 0.42 + index * 0.09, 0.08 - index * 0.05, 0.1],
            [0.0, 0.42 + index * 0.12, 0.46 - index * 0.07, 0.11],
            [0.52, 0.42 + index * 0.09, 0.08 - index * 0.05, 0.1],
          ],
          { color: [lightPurple, purple, darkPurple, purple, lightPurple][index]!, blend: 0.04 },
        ),
      ),
      ellipsoid(0.05, 1.0, -0.12, 0.26, 0.16, 0.24, { color: lightPurple, blend: 0.08 }),
      ellipsoid(0, 0.58, 0.55, 0.12, 0.15, 0.06, { color: GOLD, blend: 0.01 }),
      ellipsoid(0, 0.58, 0.6, 0.08, 0.11, 0.05, { color: '#3ae08a', blend: 0.008, glow: 0.55 }),
      tube(
        [
          [0, 0.72, 0.54, 0.03],
          [0.05, 1.02, 0.44, 0.05],
          [0.14, 1.22, 0.36, 0.06],
          [0.24, 1.26, 0.34, 0.015],
        ],
        { color: teal, blend: 0.02 },
      ),
      tube(
        [
          [-0.44, 0.3, 0.34, 0.018],
          [0, 0.26, 0.56, 0.018],
          [0.44, 0.3, 0.34, 0.018],
        ],
        { color: GOLD, blend: 0.006 },
      ),
      repeat(5, (index) =>
        ellipsoid(
          (index - 2) * 0.17,
          0.215 + Math.abs(index - 2) * 0.012,
          0.565 - Math.abs(index - 2) * 0.05,
          0.026,
          0.034,
          0.018,
          { color: GOLD, blend: 0.006 },
        ),
      ),
      // 머리카락과 큰 귀걸이
      tube(
        [
          [0.46, 0.28, -0.04, 0.12],
          [0.52, -0.12, 0, 0.12],
          [0.46, -0.44, 0.08, 0.1],
          [0.54, -0.68, 0.14, 0.03],
        ],
        { color: '#2c1420', isMirrored: true, blend: 0.03 },
      ),
      torus(0.55, -0.26, 0.16, 0.13, 0.028, {
        color: GOLD,
        isMirrored: true,
        blend: 0.006,
        rotation: [PI / 2, 0.3, 0],
      }),
      ellipsoid(0.55, -0.02, 0.13, 0.05, 0.05, 0.04, { color: '#3ae08a', isMirrored: true, blend: 0.008, glow: 0.3 }),
    ],
    chin: sculptChin(look),
    torso: [
      ellipsoid(0, -0.7, 0, 0.62, 0.86, 0.42, { color: teal }),
      capsule([0.1, -0.12, 0], [0.7, -0.2, 0], 0.18, 0.22, { color: look.skin, isMirrored: true, blend: 0.12 }),
      capsule([0, 0, 0], [0, 0.48, 0.05], 0.14, 0.13, { color: look.skin, blend: 0.06 }),
      ellipsoid(0, -0.16, 0.2, 0.34, 0.24, 0.2, { color: look.skin, blend: 0.06 }),
      ellipsoid(0.22, -0.52, 0.26, 0.26, 0.24, 0.22, { color: teal, isMirrored: true, blend: 0.05 }),
      // 술 달린 숄
      [0, 1].map((index) =>
        tube(
          [
            [-0.84, -0.2 - index * 0.14, 0.12, 0.19],
            [-0.52, -0.42 - index * 0.16, 0.42, 0.14],
            [0.0, -0.82 - index * 0.16, 0.54, 0.12],
            [0.52, -0.42 - index * 0.16, 0.42, 0.14],
            [0.84, -0.2 - index * 0.14, 0.12, 0.19],
          ],
          { color: index ? darkPurple : purple, blend: 0.05 },
        ),
      ),
      repeat(11, (index) => {
        const ratio = (index - 5) / 5
        return capsule(
          [ratio * 0.74, -1.02 + Math.abs(ratio) * 0.48, 0.56 - ratio * ratio * 0.34],
          [ratio * 0.8, -1.28 + Math.abs(ratio) * 0.46, 0.58 - ratio * ratio * 0.32],
          0.035,
          0.018,
          { color: GOLD, blend: 0.01 },
        )
      }),
      ellipsoid(0, -1.5, 0.05, 0.66, 0.42, 0.46, { color: darkPurple, blend: 0.05 }),
      // 달과 별이 달린 목걸이
      repeat(9, (index) => {
        const ratio = (index - 4) / 4
        return ellipsoid(ratio * 0.3, -0.26 + ratio * ratio * 0.28, 0.43 - ratio * ratio * 0.16, 0.036, 0.036, 0.03, {
          color: GOLD,
          blend: 0.008,
        })
      }),
      torus(0, -0.4, 0.45, 0.08, 0.026, { color: GOLD, blend: 0.006, rotation: [PI / 2, 0, 0] }),
      ellipsoid(0, -0.4, 0.45, 0.06, 0.06, 0.04, { color: '#ff5ac0', blend: 0.006, glow: 0.6 }),
      repeat(4, (index) =>
        ellipsoid(-0.4 + index * 0.28, -1.4 - (index % 2) * 0.18, 0.5, 0.045, 0.045, 0.04, {
          ...PAINT,
          color: GOLD,
          blend: 0.02,
          glow: 0.2,
        }),
      ),
    ],
    upper: (length) => [
      sculptLimb(length, 0.18, 0.15, purple),
      torus(0, -0.34, 0, 0.17, 0.03, { color: GOLD, blend: 0.01 }),
    ],
    fore: (length) => [
      capsule([0, 0, 0], [0, -length * 0.4, 0], 0.16, 0.22, { color: purple }),
      torus(0, -length * 0.46, 0, 0.18, 0.06, { color: darkPurple, blend: 0.03 }),
      sculptLimb(length, 0.11, 0.08, look.skin),
      repeat(3, (index) =>
        torus(0, -length * (0.68 + index * 0.08), 0, 0.105, 0.024, {
          color: index % 2 ? '#3ae08a' : GOLD,
          blend: 0.005,
        }),
      ),
    ],
    hand: { skin: look.skin, nail: '#b02a4a', width: 0.98, ring: GOLD },
  })
}
/** 작살 벤: 바다에 한쪽 눈을 준 늙은 선장 */
function charger() {
  const look: Skin = { skin: '#b87652', shade: '#7a4430', lips: '#8a4a3c', teeth: '#e8d8b0', width: 1.1, nose: 1.45 }
  const yellow = '#d8a62a'
  const darkYellow = '#96681a'
  const beard = '#ece8de'
  const darkBeard = '#bcb8b0'
  return buildFigure({
    neck: [0, 0.66, 0.16],
    shoulder: [1.08, -0.14, 0.02],
    arm: [0.96, 0.94],
    eyeAt: [0.2, 0.11, 0.38],
    eyeRadius: 0.11,
    eyes: [{ white: '#f4ecd8', iris: '#2a5a80', irisRadius: 0.045, pupil: 0.024 }, { white: DARK }],
    lid: '#8a5238',
    brow: { color: beard, at: [0.21, 0.28, 0.5], width: 0.15, radius: 0.055 },
    headBox: [-1.15, -0.75, -1.1, 1.15, 1.25, 1.15],
    head: [
      sculptFace(look),
      ellipsoid(0.2, 0.1, 0.44, 0.17, 0.14, 0.11, { color: DARK, blend: 0.02 }),
      capsule([0.3, 0.2, 0.42], [-0.44, 0.44, 0.28], 0.03, 0.03, { color: DARK, blend: 0.01 }),
      capsule([0.3, 0.02, 0.42], [0.5, -0.12, 0.14], 0.03, 0.03, { color: DARK, blend: 0.01 }),
      ellipsoid(0.08, -0.0, 0.62, 0.1, 0.08, 0.06, { ...PAINT, color: '#c8604a', blend: 0.05 }),
      capsule([0.18, 0.36, 0.48], [0.28, -0.12, 0.48], 0.018, 0.016, { ...CARVE, color: '#8a3a30', blend: 0.025 }),
      // 수염
      capsule([0.48, 0.16, 0.06], [0.4, -0.24, 0.24], 0.11, 0.17, { color: beard, isMirrored: true, blend: 0.05 }),
      tube(
        [
          [0, -0.13, 0.6, 0.09],
          [0.22, -0.2, 0.54, 0.12],
          [0.44, -0.3, 0.4, 0.05],
        ],
        { color: beard, isMirrored: true, blend: 0.04 },
      ),
      // 방수모
      ellipsoid(0, 0.5, -0.02, 0.62, 0.42, 0.62, { color: yellow, blend: 0.02 }),
      ellipsoid(0, 0.4, 0.06, 0.88, 0.07, 0.84, { color: yellow, blend: 0.05, rotation: [0.16, 0, 0] }),
      ellipsoid(0, 0.12, -0.62, 0.6, 0.34, 0.12, { color: yellow, blend: 0.1, rotation: [0.4, 0, 0] }),
      torus(0, 0.46, 0, 0.62, 0.035, { color: darkYellow, blend: 0.02, rotation: [0.1, 0, 0] }),
      [0, 1, 2].map((index) =>
        capsule([(index - 1) * 0.02, 0.9, 0], [(index - 1) * 0.44, 0.52, 0.42], 0.012, 0.014, {
          ...CARVE,
          color: darkYellow,
          blend: 0.03,
        }),
      ),
      ellipsoid(-0.2, 0.74, 0.36, 0.14, 0.05, 0.1, { ...PAINT, color: '#f8dc7a', blend: 0.05 }),
    ],
    chin: [
      sculptChin(look),
      ellipsoid(0, -0.26, 0.24, 0.42, 0.26, 0.32, { color: beard, blend: 0.03 }),
      repeat(7, (index) =>
        tube(
          [
            [(index - 3) * 0.11, -0.24, 0.42 - Math.abs(index - 3) * 0.04, 0.1],
            [(index - 3) * 0.14, -0.48, 0.48 - Math.abs(index - 3) * 0.05, 0.09],
            [(index - 3) * 0.12 + 0.04, -0.68 + Math.abs(index - 3) * 0.06, 0.5 - Math.abs(index - 3) * 0.05, 0.02],
          ],
          { color: index % 2 ? darkBeard : beard, blend: 0.04 },
        ),
      ),
      // 파이프
      capsule([-0.14, 0.02, 0.42], [-0.32, -0.02, 0.72], 0.032, 0.035, { color: '#2a1a12', blend: 0.01 }),
      capsule([-0.33, -0.04, 0.74], [-0.34, 0.08, 0.77], 0.085, 0.095, { color: '#7a3a1e', blend: 0.01 }),
      ellipsoid(-0.34, 0.17, 0.78, 0.065, 0.04, 0.065, { color: '#c83a4a', blend: 0.006, glow: 0.7 }),
    ],
    torso: [
      sculptTrunk(yellow, yellow, 1.26),
      ellipsoid(0, -1.35, 0.08, 0.9, 0.55, 0.56, { color: yellow, blend: 0.12 }),
      capsule([0, 0, 0], [0, 0.4, 0.08], 0.3, 0.28, { color: '#2c4460', blend: 0.05 }),
      repeat(2, (index) =>
        torus(0, 0.16 + index * 0.13, 0.06, 0.28, 0.07, { color: index ? '#3a587a' : '#2c4460', blend: 0.02 }),
      ),
      capsule([0.0, -0.1, 0.46], [0.02, -1.7, 0.62], 0.07, 0.08, { color: darkYellow, blend: 0.03 }),
      repeat(4, (index) => [
        capsule(
          [-0.16, -0.36 - index * 0.32, 0.55 + index * 0.015],
          [0.16, -0.36 - index * 0.32, 0.55 + index * 0.015],
          0.028,
          0.028,
          { color: ROPE, blend: 0.008 },
        ),
        capsule(
          [-0.2, -0.3 - index * 0.32, 0.55 + index * 0.015],
          [-0.2, -0.42 - index * 0.32, 0.55 + index * 0.015],
          0.04,
          0.04,
          { color: '#6a4a2a', blend: 0.008 },
        ),
      ]),
      tube(
        [
          [0.12, 0.06, 0.34, 0.11],
          [0.42, 0.02, 0.32, 0.1],
          [0.5, 0.16, 0.02, 0.11],
        ],
        { color: darkYellow, isMirrored: true, blend: 0.05 },
      ),
      box(0.52, -0.9, 0.5, 0.2, 0.15, 0.06, 0.04, { color: darkYellow, isMirrored: true, blend: 0.03 }),
      // 등에 멘 작살과 밧줄
      capsule([0.42, -1.3, -0.5], [0.92, 0.86, -0.56], 0.055, 0.055, { color: '#8a6a40', blend: 0.01 }),
      capsule([0.93, 0.88, -0.56], [1.0, 1.2, -0.58], 0.09, 0.012, { color: '#b8c2c8', blend: 0.01 }),
      [1, -1].map((side) =>
        capsule([0.98, 1.06, -0.57], [0.94 + side * 0.13, 0.84, -0.56], 0.035, 0.012, {
          color: '#b8c2c8',
          blend: 0.01,
        }),
      ),
      repeat(3, (index) =>
        tube(
          [
            [-0.98, 0.1 - index * 0.03, 0.1 - index * 0.07, 0.055],
            [-0.36, -0.52 - index * 0.09, 0.56, 0.055],
            [0.3, -1.26 - index * 0.09, 0.62, 0.055],
            [0.6, -1.7, 0.44, 0.055],
          ],
          { color: index % 2 ? '#957a48' : ROPE, blend: 0.01 },
        ),
      ),
    ],
    upper: (length) => [
      sculptLimb(length, 0.29, 0.24, yellow),
      capsule([0.12, -0.1, 0.25], [0.02, -length * 0.8, 0.24], 0.016, 0.02, {
        ...CARVE,
        color: darkYellow,
        blend: 0.04,
      }),
    ],
    fore: (length) => [
      capsule([0, 0, 0], [0, -length * 0.68, 0], 0.24, 0.27, { color: yellow }),
      torus(0, -length * 0.7, 0, 0.23, 0.05, { color: darkYellow, blend: 0.03 }),
      sculptLimb(length, 0.15, 0.13, '#2c4460'),
      repeat(2, (index) => torus(0, -length * (0.84 + index * 0.08), 0, 0.14, 0.03, { color: '#3a587a', blend: 0.01 })),
    ],
    hand: { skin: look.skin, width: 1.3 },
  })
}
/** 리드 탐정: 사라진 사람들을 아직도 찾는다 */
function honest() {
  const look: Skin = { skin: '#dab08c', shade: '#96684c', lips: '#a06a58', teeth: '#f4ecdc' }
  const coat = '#96703e'
  const darkCoat = '#6a4a26'
  const hat = '#6a4a2c'
  const darkHat = '#33241a'
  const hair = '#4a3020'
  return buildFigure({
    shoulder: [0.88, -0.16, 0],
    eyes: { white: '#f4eee2', iris: '#4a6a7a', irisRadius: 0.052, pupil: 0.026 },
    lid: '#b08464',
    brow: { color: hair, at: [0.19, 0.25, 0.48], width: 0.13, radius: 0.03 },
    head: [
      sculptFace(look),
      ellipsoid(0, -0.2, 0.18, 0.37, 0.2, 0.32, { ...PAINT, color: '#a88870', blend: 0.09 }),
      ellipsoid(0.19, 0.0, 0.47, 0.1, 0.035, 0.05, { ...PAINT, color: '#9a7078', isMirrored: true, blend: 0.04 }),
      capsule([0.46, 0.3, 0.02], [0.45, -0.02, 0.08], 0.08, 0.05, { color: hair, isMirrored: true, blend: 0.03 }),
      ellipsoid(0, 0.24, -0.34, 0.46, 0.34, 0.26, { color: hair, blend: 0.04 }),
      // 중절모
      ellipsoid(0, 0.46, 0.03, 0.8, 0.05, 0.74, { color: hat, blend: 0.02, rotation: [0.09, 0, -0.05] }),
      torus(0, 0.46, 0.03, 0.75, 0.035, {
        color: darkHat,
        blend: 0.02,
        rotation: [0.09, 0, -0.05],
        scale: [1, 1, 0.93],
      }),
      capsule([0, 0.56, -0.06], [0, 0.82, -0.08], 0.48, 0.38, { color: hat, blend: 0.04 }),
      ellipsoid(0, 1.2, -0.04, 0.13, 0.13, 0.36, { ...CARVE, color: darkHat, blend: 0.12 }),
      ellipsoid(0.32, 0.98, 0.26, 0.13, 0.16, 0.13, { ...CARVE, color: darkHat, isMirrored: true, blend: 0.1 }),
      torus(0, 0.6, -0.05, 0.475, 0.055, {
        color: darkHat,
        blend: 0.015,
        rotation: [0.06, 0, -0.04],
        scale: [1, 1.5, 1],
      }),
      capsule([-0.46, 0.62, 0.12], [-0.58, 0.92, 0.04], 0.045, 0.012, { color: '#5a7a8a', blend: 0.01 }),
    ],
    chin: [sculptChin(look), ellipsoid(0, -0.16, 0.24, 0.31, 0.15, 0.27, { ...PAINT, color: '#a88870', blend: 0.08 })],
    torso: [
      sculptTrunk(coat, coat, 1.02),
      capsule([0, 0, 0], [0, 0.42, 0.04], 0.16, 0.15, { color: look.skin, blend: 0.04 }),
      ellipsoid(0, -0.6, 0.18, 0.26, 0.7, 0.32, { color: '#ece6d6', blend: 0.02 }),
      ellipsoid(0, -1.1, 0.18, 0.3, 0.6, 0.34, { color: '#4a4450', blend: 0.02 }),
      torus(0, 0.12, 0.03, 0.2, 0.06, { color: '#ece6d6', blend: 0.02 }),
      capsule([0.04, 0.06, 0.24], [0.16, -0.1, 0.4], 0.05, 0.05, { color: '#ece6d6', isMirrored: true, blend: 0.02 }),
      tube(
        [
          [0, -0.04, 0.32, 0.07],
          [0.0, -0.14, 0.42, 0.06],
          [0.02, -0.5, 0.52, 0.1],
          [0.02, -0.76, 0.54, 0.07],
        ],
        { color: '#b02c30', blend: 0.02 },
      ),
      repeat(3, (index) =>
        capsule([-0.08, -0.34 - index * 0.14, 0.57], [0.1, -0.28 - index * 0.14, 0.57], 0.018, 0.018, {
          ...PAINT,
          color: '#e8c070',
          blend: 0.01,
        }),
      ),
      // 세운 깃과 접은 깃
      tube(
        [
          [0.14, 0.02, 0.36, 0.07],
          [0.42, 0.18, 0.2, 0.12],
          [0.44, 0.34, -0.12, 0.1],
        ],
        { color: darkCoat, isMirrored: true, blend: 0.06 },
      ),
      tube(
        [
          [0.24, -0.04, 0.36, 0.09],
          [0.4, -0.4, 0.46, 0.14],
          [0.26, -0.86, 0.52, 0.06],
        ],
        { color: darkCoat, isMirrored: true, blend: 0.03 },
      ),
      capsule([-0.76, -1.32, 0.34], [0.76, -1.32, 0.34], 0.12, 0.12, { color: darkCoat, blend: 0.02 }),
      box(0.04, -1.32, 0.52, 0.12, 0.11, 0.05, 0.02, { color: BRASS, blend: 0.01 }),
      repeat(2, (index) =>
        ellipsoid(0.38, -1.02 + index * -0.62, 0.52, 0.05, 0.05, 0.03, {
          color: darkHat,
          isMirrored: true,
          blend: 0.01,
        }),
      ),
      box(0.86, 0.04, 0, 0.24, 0.05, 0.12, 0.03, {
        color: darkCoat,
        isMirrored: true,
        blend: 0.02,
        rotation: [0, 0, -0.15],
      }),
      // 시계줄과 주머니에 꽂은 사진
      tube(
        [
          [-0.06, -0.98, 0.54, 0.015],
          [-0.18, -1.12, 0.54, 0.015],
          [-0.28, -1.0, 0.5, 0.015],
        ],
        { color: GOLD, blend: 0.006 },
      ),
      box(0.58, -0.52, 0.42, 0.1, 0.13, 0.03, 0.01, { color: '#e8dcc0', blend: 0.008, rotation: [0, 0.35, -0.15] }),
      box(0.58, -0.49, 0.45, 0.065, 0.07, 0.02, 0.005, {
        ...PAINT,
        color: '#6a5a4a',
        blend: 0.008,
        rotation: [0, 0.35, -0.15],
      }),
      box(0.58, -0.66, 0.44, 0.15, 0.08, 0.05, 0.02, { color: darkCoat, blend: 0.01, rotation: [0, 0.3, 0] }),
    ],
    upper: (length) => [
      sculptLimb(length, 0.23, 0.19, coat),
      capsule([0.1, -0.12, 0.2], [0.02, -length * 0.9, 0.19], 0.014, 0.018, { ...CARVE, color: darkCoat, blend: 0.04 }),
    ],
    fore: (length) => [
      sculptLimb(length * 0.82, 0.19, 0.18, coat),
      torus(0, -length * 0.7, 0, 0.18, 0.03, { color: darkCoat, blend: 0.02 }),
      torus(0, -length * 0.88, 0, 0.12, 0.045, { color: '#ece6d6', blend: 0.02 }),
      sculptLimb(length, 0.1, 0.09, look.skin),
    ],
    hand: { skin: look.skin, width: 1.04 },
  })
}
/** 늙은 종: 물이 가득 찬 잠수복 */
function rock() {
  const suit = '#7c6a4c'
  const darkSuit = '#54462f'
  const teal = '#4af0dc'
  return buildFigure({
    neck: [0, 0.62, 0.12],
    jaw: [0, -0.4, 0.04],
    shoulder: [1.08, -0.16, 0.02],
    arm: [0.94, 0.92],
    eyeAt: [0.15, 0.14, 0.52],
    eyeRadius: 0.065,
    eyes: { white: teal, glow: 1 },
    headBox: [-1.05, -0.9, -1.0, 1.05, 1.3, 1.05],
    head: [
      ellipsoid(0, 0.14, 0, 0.72, 0.7, 0.68, { color: BRASS }),
      torus(0, -0.42, 0, 0.6, 0.11, { color: DARK_BRASS, blend: 0.03 }),
      torus(0, 0.12, 0.58, 0.36, 0.085, { color: GOLD, blend: 0.015, rotation: [PI / 2, 0, 0] }),
      ellipsoid(0, 0.12, 0.64, 0.33, 0.33, 0.12, { ...CARVE, color: '#0c3438', blend: 0.015 }),
      ellipsoid(0, 0.1, 0.46, 0.33, 0.33, 0.07, { color: '#0e464a', blend: 0.01, glow: 0.2 }),
      ellipsoid(0, -0.02, 0.5, 0.26, 0.05, 0.05, { ...PAINT, color: '#1d8a86', blend: 0.05, glow: 0.4 }),
      // 창살
      [1, -1].map((side) =>
        capsule([side * 0.13, 0.42, 0.64], [side * 0.13, -0.18, 0.64], 0.022, 0.022, { color: GOLD, blend: 0.008 }),
      ),
      arrangeInRing(8, (x, y) =>
        ellipsoid(x * 0.37, 0.12 + y * 0.37, 0.66, 0.035, 0.035, 0.03, { color: '#f0cc7a', blend: 0.006 }),
      ),
      // 옆 창과 꼭대기 밸브
      torus(0.66, 0.18, 0.1, 0.19, 0.055, { color: GOLD, isMirrored: true, blend: 0.015, rotation: [0, 0, PI / 2] }),
      ellipsoid(0.68, 0.18, 0.1, 0.05, 0.15, 0.15, { color: '#0e464a', isMirrored: true, blend: 0.01, glow: 0.25 }),
      capsule([0, 0.8, -0.04], [0, 0.98, -0.06], 0.14, 0.1, { color: DARK_BRASS, blend: 0.02 }),
      torus(0, 1.02, -0.06, 0.18, 0.04, { color: GOLD, blend: 0.01 }),
      torus(0, 0.72, -0.02, 0.32, 0.04, { color: DARK_BRASS, blend: 0.02 }),
      tube(
        [
          [-0.4, 0.5, -0.4, 0.09],
          [-0.66, 0.74, -0.52, 0.09],
          [-0.92, 0.5, -0.6, 0.09],
          [-0.96, 0.0, -0.6, 0.09],
        ],
        { color: '#3a342c', blend: 0.02 },
      ),
      ellipsoid(0.42, 0.52, 0.36, 0.18, 0.12, 0.14, { ...PAINT, color: '#4f9a82', blend: 0.09 }),
      ellipsoid(-0.5, -0.12, 0.38, 0.13, 0.2, 0.13, { ...PAINT, color: '#4f9a82', blend: 0.09 }),
      sculptBarnacle(-0.46, 0.52, 0.38, 0.075),
      sculptBarnacle(-0.36, 0.62, 0.3, 0.055),
      sculptBarnacle(-0.56, 0.4, 0.3, 0.05),
      sculptBarnacle(0.52, -0.24, 0.4, 0.06),
      sculptBarnacle(0.6, -0.14, 0.32, 0.045),
    ],
    chin: [torus(0, -0.12, 0.02, 0.56, 0.08, { color: BRASS })],
    torso: [
      ellipsoid(0, -0.68, 0, 0.98, 0.9, 0.56, { color: suit }),
      ellipsoid(0, -1.4, 0.04, 0.94, 0.5, 0.56, { color: suit, blend: 0.14 }),
      capsule([0.2, -0.04, 0], [0.98, -0.16, 0], 0.3, 0.33, { color: suit, isMirrored: true, blend: 0.15 }),
      repeat(3, (index) =>
        capsule([0.6, -0.7 - index * 0.3, 0.48], [0.4, -0.84 - index * 0.3, 0.55], 0.018, 0.018, {
          ...CARVE,
          color: darkSuit,
          isMirrored: true,
          blend: 0.05,
        }),
      ),
      // 어깨 덮개와 볼트
      ellipsoid(0, 0.0, 0.02, 0.84, 0.34, 0.62, { color: BRASS, blend: 0.02 }),
      torus(0, -0.13, 0.03, 0.8, 0.055, { color: DARK_BRASS, blend: 0.02, scale: [1, 1, 0.76] }),
      torus(0, 0.22, 0.02, 0.54, 0.09, { color: GOLD, blend: 0.02 }),
      arrangeInRing(12, (x, z) =>
        ellipsoid(x * 0.7, 0.04, 0.03 + z * 0.54, 0.05, 0.05, 0.05, { color: '#f0cc7a', blend: 0.008 }),
      ),
      // 납추와 허리띠
      box(0, -0.62, 0.55, 0.24, 0.2, 0.08, 0.06, { color: '#5a6068', blend: 0.015 }),
      tube(
        [
          [-0.36, -0.12, 0.52, 0.03],
          [-0.2, -0.46, 0.6, 0.03],
        ],
        { color: ROPE, blend: 0.01 },
      ),
      tube(
        [
          [0.36, -0.12, 0.52, 0.03],
          [0.2, -0.46, 0.6, 0.03],
        ],
        { color: ROPE, blend: 0.01 },
      ),
      torus(0, -0.62, 0.62, 0.09, 0.025, { color: '#8a929c', blend: 0.008, rotation: [PI / 2, 0, 0] }),
      capsule([-0.92, -1.24, 0.3], [0.92, -1.24, 0.3], 0.17, 0.17, { color: LEATHER, blend: 0.02 }),
      repeat(4, (index) =>
        box(-0.6 + index * 0.4, -1.24, 0.5, 0.11, 0.13, 0.06, 0.03, { color: '#5a6068', blend: 0.01 }),
      ),
      sculptBarnacle(0.56, -0.42, 0.46, 0.07),
      sculptBarnacle(0.66, -0.5, 0.4, 0.05),
      sculptBarnacle(-0.5, -0.98, 0.52, 0.06),
      repeat(3, (index) =>
        tube(
          [
            [-0.9 + index * 0.12, 0.12, 0.2 + index * 0.1, 0.05],
            [-0.86 + index * 0.14, -0.3, 0.44 + index * 0.05, 0.05],
            [-0.92 + index * 0.16, -0.7 - index * 0.12, 0.44 + index * 0.06, 0.015],
          ],
          { color: index % 2 ? '#3f7a5a' : '#2f5f48', blend: 0.02 },
        ),
      ),
    ],
    upper: (length) => [
      sculptLimb(length, 0.31, 0.26, suit),
      repeat(2, (index) =>
        torus(0, -length * (0.5 + index * 0.22), 0, 0.275, 0.025, { ...CARVE, color: darkSuit, blend: 0.05 }),
      ),
    ],
    fore: (length) => [
      sculptLimb(length * 0.8, 0.26, 0.24, suit),
      capsule([0, -length * 0.66, 0], [0, -length * 0.86, 0], 0.235, 0.22, { color: BRASS, blend: 0.015 }),
      arrangeInRing(6, (x, z) =>
        ellipsoid(x * 0.24, -length * 0.76, z * 0.24, 0.035, 0.035, 0.035, { color: '#f0cc7a', blend: 0.006 }),
      ),
      sculptLimb(length, 0.15, 0.15, LEATHER),
    ],
    hand: { skin: LEATHER, width: 1.36 },
  })
}
/** 초롱: 등불로 꾀는 심해 아귀 */
function ambusher() {
  const skin = '#5c3a7a'
  const darkSkin = '#33204c'
  const lightSkin = '#8a5aa6'
  const tooth = '#f0eacc'
  const glow = '#ffe86a'
  return buildFigure({
    neck: [0, 0.56, 0.14],
    jaw: [0, -0.18, 0.02],
    shoulder: [0.84, -0.12, 0.02],
    arm: [0.92, 0.92],
    eyeAt: [0.4, 0.27, 0.42],
    eyeRadius: 0.13,
    eyes: { white: '#c8f4e8', glow: 0.45, iris: '#141020', irisRadius: 0.036 },
    lid: darkSkin,
    headBox: [-1.05, -0.75, -0.95, 1.05, 1.45, 1.25],
    head: [
      ellipsoid(0, 0.14, -0.04, 0.72, 0.52, 0.6, { color: skin }),
      ellipsoid(0, -0.04, 0.24, 0.6, 0.28, 0.42, { color: skin, blend: 0.14 }),
      ellipsoid(0.4, 0.3, 0.26, 0.18, 0.18, 0.16, { color: skin, isMirrored: true, blend: 0.07 }),
      ellipsoid(0, -0.32, 0.36, 0.52, 0.18, 0.42, { ...CARVE, color: '#3c0e28', blend: 0.04 }),
      // 윗니
      repeat(9, (index) => {
        const ratio = (index - 4) / 4
        return capsule(
          [ratio * 0.52, -0.16, 0.62 - ratio * ratio * 0.3],
          [ratio * 0.5, -0.36 - (index % 2 ? 0.02 : 0.13), 0.66 - ratio * ratio * 0.3],
          0.042,
          0.006,
          { color: tooth, blend: 0.01 },
        )
      }),
      tube(
        [
          [-0.58, -0.14, 0.32, 0.05],
          [0, -0.1, 0.66, 0.06],
          [0.58, -0.14, 0.32, 0.05],
        ],
        { color: lightSkin, blend: 0.04 },
      ),
      // 등불
      tube(
        [
          [0, 0.58, 0.02, 0.07],
          [0.02, 1.02, -0.02, 0.05],
          [0.08, 1.24, 0.28, 0.038],
          [0.08, 1.12, 0.62, 0.03],
          [0.06, 0.92, 0.74, 0.03],
        ],
        { color: lightSkin, blend: 0.05 },
      ),
      ellipsoid(0.05, 0.8, 0.76, 0.14, 0.16, 0.14, { color: glow, blend: 0.012, glow: 1 }),
      repeat(4, (index) =>
        capsule([0.05, 0.66, 0.76], [0.05 + (index - 1.5) * 0.09, 0.5 + (index % 2) * 0.05, 0.78], 0.022, 0.006, {
          color: glow,
          blend: 0.01,
          glow: 0.7,
        }),
      ),
      repeat(6, (index) =>
        capsule(
          [(index - 2.5) * 0.17, 0.56 - Math.abs(index - 2.5) * 0.05, -0.14],
          [(index - 2.5) * 0.26, 0.86 - Math.abs(index - 2.5) * 0.09, -0.34],
          0.045,
          0.01,
          { color: darkSkin, blend: 0.05 },
        ),
      ),
      repeat(4, (index) =>
        capsule([0.62, 0.1 - index * 0.09, -0.06], [0.98 - index * 0.04, 0.24 - index * 0.18, -0.24], 0.05, 0.012, {
          color: index % 2 ? darkSkin : lightSkin,
          isMirrored: true,
          blend: 0.05,
        }),
      ),
      repeat(6, (index) =>
        ellipsoid(Math.sin(index * 2.1) * 0.42, 0.42 + Math.cos(index * 1.3) * 0.08, 0.34, 0.035, 0.035, 0.05, {
          color: lightSkin,
          blend: 0.03,
        }),
      ),
      repeat(5, (index) =>
        ellipsoid(-0.3 + index * 0.15, 0.1 - (index % 2) * 0.06, 0.56, 0.02, 0.02, 0.03, {
          ...PAINT,
          color: '#6af0e0',
          blend: 0.015,
          glow: 0.7,
        }),
      ),
    ],
    chin: [
      ellipsoid(0, -0.16, 0.26, 0.6, 0.2, 0.42, { color: skin }),
      ellipsoid(0, 0.02, 0.28, 0.48, 0.15, 0.36, { ...CARVE, color: '#3c0e28', blend: 0.03 }),
      tube(
        [
          [-0.56, -0.04, 0.3, 0.05],
          [0, -0.06, 0.66, 0.06],
          [0.56, -0.04, 0.3, 0.05],
        ],
        { color: lightSkin, blend: 0.03 },
      ),
      repeat(8, (index) => {
        const ratio = (index - 3.5) / 3.8
        return capsule(
          [ratio * 0.52, -0.03, 0.63 - ratio * ratio * 0.3],
          [ratio * 0.5, 0.16 + (index % 2) * 0.1, 0.68 - ratio * ratio * 0.3],
          0.042,
          0.006,
          { color: tooth, blend: 0.01 },
        )
      }),
      ellipsoid(0, -0.04, 0.38, 0.2, 0.06, 0.2, { color: '#c8506a', blend: 0.03 }),
    ],
    torso: [
      ellipsoid(0, -0.66, 0, 0.72, 0.85, 0.5, { color: skin }),
      ellipsoid(0, -0.8, 0.22, 0.46, 0.8, 0.36, { color: '#a890b0', blend: 0.08 }),
      repeat(6, (index) =>
        capsule([-0.32, -0.4 - index * 0.2, 0.55], [0.32, -0.4 - index * 0.2, 0.55], 0.014, 0.014, {
          ...CARVE,
          color: '#6a5080',
          blend: 0.04,
        }),
      ),
      capsule([0.1, -0.04, 0], [0.78, -0.14, 0.02], 0.24, 0.25, { color: skin, isMirrored: true, blend: 0.14 }),
      capsule([0, 0, 0], [0, 0.4, 0.08], 0.3, 0.32, { color: skin, blend: 0.1 }),
      repeat(4, (index) =>
        ellipsoid(0.46, -0.3 - index * 0.26, 0.44, 0.04, 0.04, 0.04, {
          color: '#6af0e0',
          isMirrored: true,
          blend: 0.015,
          glow: 0.8,
        }),
      ),
      repeat(5, (index) =>
        capsule(
          [(index - 2) * 0.16, 0.0, -0.4],
          [(index - 2) * 0.36, 0.68 - Math.abs(index - 2) * 0.12, -0.62],
          0.055,
          0.012,
          { color: index % 2 ? darkSkin : lightSkin, blend: 0.07 },
        ),
      ),
      repeat(3, (index) =>
        capsule(
          [0.84 + index * 0.06, 0.02 - index * 0.06, -0.02],
          [1.06 + index * 0.12, 0.38 - index * 0.18, -0.14],
          0.05,
          0.01,
          { color: darkSkin, isMirrored: true, blend: 0.05 },
        ),
      ),
      tube(
        [
          [-0.6, -0.06, 0.3, 0.035],
          [-0.1, -0.4, 0.58, 0.035],
          [0.5, -1.0, 0.52, 0.035],
        ],
        { color: ROPE, blend: 0.01 },
      ),
      capsule([0.06, -0.62, 0.62], [0.06, -0.86, 0.62], 0.09, 0.09, { color: glow, blend: 0.01, glow: 0.7 }),
      torus(0.06, -0.56, 0.62, 0.09, 0.03, { color: BRASS, blend: 0.008 }),
      torus(0.06, -0.94, 0.62, 0.09, 0.03, { color: BRASS, blend: 0.008 }),
    ],
    upper: (length) => [sculptLimb(length, 0.21, 0.15, skin)],
    fore: (length) => [
      sculptLimb(length, 0.16, 0.11, skin),
      repeat(4, (index) =>
        capsule(
          [-0.08, -length * (0.2 + index * 0.15), -0.06],
          [-0.32 + index * 0.04, -length * (0.06 + index * 0.15), -0.18],
          0.045,
          0.01,
          { color: index % 2 ? lightSkin : darkSkin, blend: 0.05 },
        ),
      ),
      repeat(3, (index) =>
        ellipsoid(0.05, -length * (0.3 + index * 0.2), 0.12, 0.028, 0.028, 0.028, {
          color: '#6af0e0',
          blend: 0.01,
          glow: 0.8,
        }),
      ),
    ],
    hand: { skin, nail: tooth, width: 1.06 },
  })
}
/** 웅얼이: 눈이 많은 덩어리 */
function fickle() {
  const skin = '#6c9a48'
  const darkSkin = '#3a5c30'
  const lightSkin = '#a2c468'
  const eye = '#f0dc5a'
  const sculptEyeball = (x: number, y: number, z: number, radius: number, lookX = 0, lookY = 0): Parts[] => [
    ellipsoid(x, y, z - radius * 0.2, radius * 1.34, radius * 1.28, radius, { color: darkSkin, blend: 0.04 }),
    ellipsoid(x, y, z, radius, radius, radius, { color: eye, blend: 0.008, glow: 0.3 }),
    ellipsoid(x + lookX * radius, y + lookY * radius, z + radius * 0.9, radius * 0.3, radius * 0.62, radius * 0.3, {
      ...PAINT,
      color: '#151c0c',
      blend: 0.01,
    }),
  ]
  const sculptMouth = (x: number, y: number, z: number, width: number): Parts[] => [
    ellipsoid(x, y, z, width * 1.3, width * 0.75, 0.09, { color: '#a85a5a', blend: 0.03 }),
    ellipsoid(x, y, z + 0.07, width, width * 0.45, 0.1, { ...CARVE, color: '#3c0c14', blend: 0.015 }),
    repeat(4, (index) =>
      capsule(
        [x + (index - 1.5) * width * 0.45, y + width * 0.4, z + 0.04],
        [x + (index - 1.5) * width * 0.45, y + width * 0.05, z + 0.06],
        width * 0.16,
        width * 0.06,
        { color: '#f4ecc8', blend: 0.005 },
      ),
    ),
  ]
  return buildFigure({
    neck: [0, 0.5, 0.12],
    jaw: [0, -0.2, 0.12],
    shoulder: [0.86, -0.14, 0.02],
    eyeAt: [0.24, 0.15, 0.51],
    eyeRadius: 0.15,
    eyes: [
      { white: eye, iris: '#151c0c', irisRadius: 0.05, glow: 0.3 },
      { white: eye, iris: '#151c0c', irisRadius: 0.07, glow: 0.3 },
    ],
    lid: darkSkin,
    headBox: [-1.05, -0.8, -0.95, 1.05, 1.35, 1.0],
    head: [
      ellipsoid(0, 0.1, -0.02, 0.62, 0.56, 0.54, { color: skin }),
      ellipsoid(-0.3, 0.5, -0.04, 0.32, 0.32, 0.32, { color: skin, blend: 0.14 }),
      ellipsoid(0.32, 0.56, 0, 0.26, 0.26, 0.28, { color: skin, blend: 0.12 }),
      ellipsoid(0.52, -0.06, 0.02, 0.28, 0.3, 0.34, { color: skin, blend: 0.12 }),
      ellipsoid(-0.52, -0.12, 0.04, 0.28, 0.28, 0.34, { color: skin, blend: 0.12 }),
      ellipsoid(0, -0.26, 0.2, 0.46, 0.22, 0.34, { color: skin, blend: 0.12 }),
      ellipsoid(0.24, 0.14, 0.44, 0.19, 0.18, 0.12, { color: darkSkin, isMirrored: true, blend: 0.05 }),
      sculptEyeball(-0.32, 0.6, 0.24, 0.13, 0.3),
      sculptEyeball(0.32, 0.62, 0.24, 0.1, -0.3),
      sculptEyeball(0.0, 0.44, 0.46, 0.09),
      sculptEyeball(0.62, 0.02, 0.32, 0.09, 0.2, -0.2),
      sculptEyeball(-0.62, -0.1, 0.32, 0.075, -0.2),
      tube(
        [
          [-0.36, -0.2, 0.44, 0.05],
          [0, -0.14, 0.58, 0.06],
          [0.36, -0.2, 0.44, 0.05],
        ],
        { color: '#a85a5a', blend: 0.03 },
      ),
      repeat(6, (index) =>
        capsule(
          [(index - 2.5) * 0.12, -0.2, 0.53 - Math.abs(index - 2.5) * 0.03],
          [(index - 2.5) * 0.12, -0.31, 0.55 - Math.abs(index - 2.5) * 0.03],
          0.04,
          0.018,
          { color: '#f4ecc8', blend: 0.006 },
        ),
      ),
      sculptMouth(0.44, 0.34, 0.36, 0.1),
      // 머리 위 촉수
      repeat(5, (index) =>
        tube(
          [
            [(index - 2) * 0.16, 0.66 + (index % 2) * 0.06, -0.12, 0.08],
            [(index - 2) * 0.24, 0.94, -0.12 + (index % 2) * 0.12, 0.055],
            [(index - 2) * 0.34 + 0.05, 1.12 + (index % 2) * 0.08, 0.02, 0.018],
          ],
          { color: index % 2 ? darkSkin : lightSkin, blend: 0.06 },
        ),
      ),
      ellipsoid(-0.2, 0.32, 0.5, 0.08, 0.06, 0.08, { ...PAINT, color: lightSkin, blend: 0.05 }),
      ellipsoid(0.44, -0.24, 0.42, 0.1, 0.08, 0.1, { ...PAINT, color: lightSkin, blend: 0.06 }),
    ],
    chin: [
      ellipsoid(0, -0.12, 0.18, 0.44, 0.18, 0.32, { color: skin }),
      ellipsoid(0, 0.05, 0.26, 0.32, 0.1, 0.24, { ...CARVE, color: '#3c0c14', blend: 0.03 }),
      ellipsoid(0, 0.0, 0.34, 0.15, 0.05, 0.18, { color: '#d0586a', blend: 0.03 }),
      tube(
        [
          [-0.32, 0.02, 0.32, 0.045],
          [0, -0.0, 0.5, 0.055],
          [0.32, 0.02, 0.32, 0.045],
        ],
        { color: '#a85a5a', blend: 0.03 },
      ),
    ],
    torso: [
      ellipsoid(0, -0.6, 0, 0.86, 0.8, 0.56, { color: skin }),
      ellipsoid(0, -1.35, 0.04, 0.96, 0.55, 0.6, { color: skin, blend: 0.18 }),
      ellipsoid(-0.5, -0.2, 0.1, 0.4, 0.36, 0.42, { color: skin, blend: 0.14 }),
      ellipsoid(0.5, -0.14, 0.06, 0.4, 0.34, 0.4, { color: skin, blend: 0.14 }),
      capsule([0, 0, 0], [0, 0.3, 0.06], 0.42, 0.4, { color: skin, blend: 0.14 }),
      sculptEyeball(-0.42, -0.36, 0.52, 0.13, 0.1, 0.2),
      sculptEyeball(0.4, -0.52, 0.52, 0.1, -0.2),
      sculptEyeball(0.08, -0.24, 0.54, 0.085),
      sculptEyeball(-0.62, -0.95, 0.5, 0.1, 0.3),
      sculptEyeball(0.6, -1.02, 0.5, 0.13, 0, 0.2),
      sculptEyeball(0.02, -1.24, 0.66, 0.09),
      sculptMouth(-0.06, -0.78, 0.6, 0.17),
      sculptMouth(0.66, -0.3, 0.38, 0.1),
      repeat(6, (index) =>
        ellipsoid(Math.sin(index * 2.6) * 0.6, -0.5 - index * 0.14, 0.5, 0.09, 0.06, 0.12, {
          ...PAINT,
          color: index % 2 ? lightSkin : darkSkin,
          blend: 0.06,
        }),
      ),
      repeat(4, (index) =>
        tube(
          [
            [(index < 2 ? -1 : 1) * (0.5 + (index % 2) * 0.24), 0.1, -0.2, 0.1],
            [(index < 2 ? -1 : 1) * (0.72 + (index % 2) * 0.26), 0.5 - (index % 2) * 0.12, -0.26, 0.07],
            [(index < 2 ? -1 : 1) * (0.62 + (index % 2) * 0.46), 0.8 - (index % 2) * 0.2, -0.14, 0.02],
          ],
          { color: index % 2 ? darkSkin : skin, blend: 0.07 },
        ),
      ),
    ],
    upper: (length) => [
      sculptLimb(length, 0.26, 0.2, skin),
      ellipsoid(0.05, -length * 0.45, 0.14, 0.13, 0.13, 0.12, { color: lightSkin, blend: 0.08 }),
    ],
    fore: (length) => [
      sculptLimb(length, 0.21, 0.15, skin),
      sculptEyeball(0.02, -length * 0.42, 0.17, 0.07),
      repeat(3, (index) =>
        ellipsoid((index - 1) * 0.12, -length * (0.62 + (index % 2) * 0.12), 0.1, 0.05, 0.05, 0.05, {
          color: lightSkin,
          blend: 0.03,
        }),
      ),
    ],
    hand: { skin, nail: darkSkin, width: 1.22 },
  })
}
/** 검은 베일: 돌아오지 않은 배를 기다린다 */
function avenger() {
  const look: Skin = {
    skin: '#ccd2e0',
    shade: '#8088a8',
    lips: '#7a2a4a',
    width: 0.92,
    nose: 0.85,
    teeth: '#eef0f8',
    hasEars: false,
  }
  const black = '#22202e'
  const darkBlack = '#121018'
  const gray = '#3e3a52'
  const tear = '#6ad8ff'
  const rose = '#c02a44'
  const sculptFlower = (x: number, y: number, z: number, radius: number): Parts[] => [
    ellipsoid(x, y, z, radius, radius, radius * 0.7, { color: rose, blend: 0.02 }),
    arrangeInRing(5, (offsetX, offsetY) =>
      ellipsoid(x + offsetX * radius * 0.8, y + offsetY * radius * 0.8, z, radius * 0.56, radius * 0.56, radius * 0.5, {
        color: '#8a1a32',
        blend: 0.02,
      }),
    ),
    torus(x, y, z + radius * 0.62, radius * 0.4, radius * 0.13, {
      color: '#ea5a70',
      blend: 0.01,
      rotation: [PI / 2, 0, 0],
    }),
  ]
  return buildFigure({
    neck: [0, 0.74, 0.1],
    shoulder: [0.8, -0.18, 0],
    eyes: { white: '#e8f0fc', iris: '#5ab4ea', irisRadius: 0.055, pupil: 0.02 },
    lid: '#8a88ac',
    brow: { color: '#1a1622', at: [0.18, 0.23, 0.46], width: 0.12, radius: 0.02 },
    headBox: [-1.05, -0.95, -0.95, 1.05, 1.3, 1.0],
    head: [
      sculptFace(look),
      ellipsoid(0.18, 0.1, 0.47, 0.15, 0.11, 0.06, { ...PAINT, color: '#7a80a4', isMirrored: true, blend: 0.05 }),
      tube(
        [
          [0.2, 0.0, 0.46, 0.022],
          [0.23, -0.14, 0.44, 0.018],
          [0.21, -0.3, 0.4, 0.024],
        ],
        { color: tear, isMirrored: true, blend: 0.008, glow: 0.75 },
      ),
      // 머리와 검은 베일
      ellipsoid(0, 0.34, -0.12, 0.5, 0.44, 0.48, { color: '#1a1622', blend: 0.02 }),
      ellipsoid(0, 0.42, -0.14, 0.58, 0.5, 0.54, { color: black, blend: 0.02 }),
      ellipsoid(0, 0.0, 0.34, 0.41, 0.58, 0.44, { ...CARVE, color: darkBlack, blend: 0.05 }),
      ellipsoid(0, 0.14, 0.02, 0.4, 0.5, 0.44, { color: look.skin, blend: 0.02 }),
      repeat(7, (index) => {
        const offset = index - 3
        return tube(
          [
            [offset * 0.13, 0.82 - Math.abs(offset) * 0.05, 0.06, 0.07],
            [offset * 0.215, 0.36, 0.02 - Math.abs(offset) * 0.02, 0.08],
            [offset * 0.25, -0.3, 0.0, 0.09],
            [offset * 0.3, -0.86, 0.04, 0.06],
          ],
          Math.abs(offset) < 2
            ? { color: black, blend: 0.05, operation: 'paint' }
            : { color: offset % 2 ? black : gray, blend: 0.05 },
        )
      }),
      tube(
        [
          [-0.44, 0.32, 0.3, 0.035],
          [-0.2, 0.54, 0.4, 0.035],
          [0, 0.44, 0.47, 0.035],
          [0.2, 0.54, 0.4, 0.035],
          [0.44, 0.32, 0.3, 0.035],
        ],
        { color: gray, blend: 0.02 },
      ),
      ellipsoid(0, 0.42, 0.51, 0.045, 0.07, 0.03, { color: tear, blend: 0.008, glow: 0.5 }),
      sculptFlower(0.38, 0.72, 0.24, 0.16),
      sculptFlower(0.58, 0.52, 0.16, 0.1),
      sculptFlower(0.14, 0.88, 0.22, 0.09),
      repeat(3, (index) =>
        capsule([0.44, 0.7, 0.2], [0.62 + index * 0.06, 0.94 - index * 0.18, 0.14], 0.05, 0.012, {
          color: '#3a6a4a',
          blend: 0.01,
        }),
      ),
      ellipsoid(0, 0.0, -0.4, 0.5, 0.7, 0.24, { color: darkBlack, blend: 0.06 }),
    ],
    chin: sculptChin(look),
    torso: [
      ellipsoid(0, -0.7, 0, 0.62, 0.86, 0.42, { color: black }),
      capsule([0.1, -0.12, 0], [0.74, -0.2, 0], 0.19, 0.22, { color: black, isMirrored: true, blend: 0.12 }),
      ellipsoid(0, -1.45, 0.02, 0.7, 0.5, 0.48, { color: darkBlack, blend: 0.12 }),
      capsule([0, 0, 0], [0, 0.5, 0.05], 0.14, 0.13, { color: darkBlack, blend: 0.06 }),
      torus(0, 0.32, 0.04, 0.17, 0.045, { color: gray, blend: 0.02 }),
      repeat(11, (index) => {
        const ratio = (index - 5) / 5
        return ellipsoid(
          ratio * 0.36,
          0.06 - (1 - ratio * ratio) * 0.16,
          0.3 + (1 - ratio * ratio) * 0.12,
          0.05,
          0.06,
          0.04,
          { color: index % 2 ? gray : '#54506c', blend: 0.015 },
        )
      }),
      ellipsoid(0.22, -0.5, 0.24, 0.25, 0.23, 0.2, { color: black, isMirrored: true, blend: 0.05 }),
      repeat(6, (index) =>
        ellipsoid(0, -0.26 - index * 0.2, 0.45 + (index === 1 ? 0.02 : 0), 0.03, 0.03, 0.025, {
          color: '#8a86a8',
          blend: 0.006,
        }),
      ),
      ellipsoid(0, -0.12, 0.46, 0.09, 0.11, 0.04, { color: '#b8c0d0', blend: 0.01 }),
      ellipsoid(0, -0.12, 0.49, 0.06, 0.08, 0.03, { color: tear, blend: 0.006, glow: 0.4 }),
      repeat(5, (index) =>
        capsule([(index - 2) * 0.12, -1.0, 0.44], [(index - 2) * 0.26, -1.7, 0.52], 0.02, 0.03, {
          ...CARVE,
          color: '#08070c',
          blend: 0.06,
        }),
      ),
      sculptFlower(-0.42, -0.4, 0.4, 0.1),
      // 어깨에 드리운 베일
      repeat(4, (index) =>
        tube(
          [
            [0.26 + index * 0.14, 0.36 - index * 0.08, -0.14, 0.1],
            [0.56 + index * 0.12, -0.06 - index * 0.02, -0.06 - index * 0.06, 0.13],
            [0.64 + index * 0.12, -0.7, -0.26, 0.13],
            [0.72 + index * 0.1, -1.6, -0.3, 0.1],
          ],
          { color: index % 2 ? gray : black, isMirrored: true, blend: 0.06 },
        ),
      ),
    ],
    upper: (length) => [
      sculptLimb(length, 0.19, 0.14, black),
      ellipsoid(0, -0.12, 0, 0.24, 0.22, 0.24, { color: black, blend: 0.08 }),
    ],
    fore: (length) => [
      sculptLimb(length, 0.14, 0.09, black),
      repeat(3, (index) =>
        torus(0, -length * (0.74 + index * 0.07), 0, 0.11 + index * 0.02, 0.03, {
          color: index % 2 ? '#54506c' : gray,
          blend: 0.015,
        }),
      ),
      repeat(3, (index) =>
        ellipsoid(0, -length * (0.3 + index * 0.13), 0.14, 0.022, 0.022, 0.02, { color: '#8a86a8', blend: 0.006 }),
      ),
    ],
    hand: { skin: look.skin, nail: '#22202e', width: 0.96 },
  })
}
/** 빈 얼굴: 표정이 없는 가면 */
function mimic() {
  const hood = '#3e5c46'
  const darkHood = '#22382c'
  const lightHood = '#5e8262'
  const mask = '#eae6d8'
  const darkMask = '#b8b4a4'
  const glowColor = '#6af09a'
  return buildFigure({
    neck: [0, 0.68, 0.1],
    jaw: [0, -0.34, 0.08],
    shoulder: [0.86, -0.18, 0],
    eyeAt: [0.17, 0.12, 0.39],
    eyeRadius: 0.07,
    eyes: { white: '#0c120e', glow: 0.1, iris: glowColor, irisRadius: 0.022 },
    headBox: [-1.05, -0.8, -0.95, 1.05, 1.35, 1.0],
    head: [
      ellipsoid(0, 0.2, -0.14, 0.66, 0.74, 0.6, { color: hood }),
      capsule([0, 0.76, -0.12], [0.02, 1.08, -0.34], 0.24, 0.05, { color: hood, blend: 0.12 }),
      ellipsoid(0, 0.08, 0.44, 0.5, 0.6, 0.36, { ...CARVE, color: darkHood, blend: 0.05 }),
      // 매끈한 가면
      ellipsoid(0, 0.06, 0.14, 0.43, 0.56, 0.4, { color: mask, blend: 0.01 }),
      ellipsoid(0, -0.02, 0.53, 0.05, 0.16, 0.05, { color: mask, blend: 0.08 }),
      ellipsoid(0.17, 0.12, 0.53, 0.105, 0.05, 0.14, {
        ...CARVE,
        color: '#0c120e',
        isMirrored: true,
        blend: 0.02,
        rotation: [0, 0, 0.12],
      }),
      capsule([0.17, 0.3, 0.46], [0.17, -0.18, 0.5], 0.012, 0.01, {
        ...PAINT,
        color: '#7a9a80',
        isMirrored: true,
        blend: 0.01,
      }),
      tube(
        [
          [-0.36, 0.42, 0.34, 0.012],
          [-0.24, 0.26, 0.44, 0.012],
          [-0.28, 0.08, 0.44, 0.01],
        ],
        { ...CARVE, color: '#8a8678', blend: 0.012 },
      ),
      ellipsoid(0, 0.4, 0.46, 0.08, 0.05, 0.05, { ...PAINT, color: '#5a8a68', blend: 0.015 }),
      ellipsoid(0, 0.4, 0.5, 0.025, 0.025, 0.03, { ...PAINT, color: glowColor, blend: 0.01, glow: 0.7 }),
      ellipsoid(0, -0.44, 0.34, 0.24, 0.14, 0.12, { ...PAINT, color: darkMask, blend: 0.1 }),
      tube(
        [
          [0.0, 0.76, 0.28, 0.06],
          [0.42, 0.5, 0.3, 0.07],
          [0.52, 0.05, 0.3, 0.07],
          [0.42, -0.42, 0.3, 0.08],
        ],
        { color: lightHood, isMirrored: true, blend: 0.04 },
      ),
      repeat(3, (index) =>
        torus(0.54 - index * 0.02, 0.2 - index * 0.22, 0.34, 0.05, 0.015, {
          color: GOLD,
          isMirrored: true,
          blend: 0.005,
          rotation: [PI / 2, 0.5, 0],
        }),
      ),
    ],
    chin: [ellipsoid(0, -0.1, 0.1, 0.34, 0.16, 0.24, { color: darkHood })],
    torso: [
      sculptTrunk(hood, hood),
      ellipsoid(0, 0.08, 0.02, 0.5, 0.28, 0.44, { color: lightHood, blend: 0.1 }),
      capsule([0, 0, 0], [0, 0.4, 0.04], 0.24, 0.24, { color: darkHood, blend: 0.05 }),
      repeat(7, (index) =>
        capsule(
          [(index - 3) * 0.15, -0.6, 0.46 - Math.abs(index - 3) * 0.03],
          [(index - 3) * 0.22, -1.7, 0.5 - Math.abs(index - 3) * 0.04],
          0.022,
          0.035,
          { ...CARVE, color: darkHood, blend: 0.07 },
        ),
      ),
      tube(
        [
          [0.22, 0.0, 0.42, 0.06],
          [0.2, -0.7, 0.5, 0.07],
          [0.24, -1.7, 0.48, 0.08],
        ],
        { color: darkHood, isMirrored: true, blend: 0.02 },
      ),
      repeat(5, (index) =>
        ellipsoid(0.21, -0.3 - index * 0.28, 0.575, 0.03, 0.045, 0.02, { color: GOLD, isMirrored: true, blend: 0.006 }),
      ),
      // 눈 모양 부적
      tube(
        [
          [-0.34, 0.1, 0.36, 0.022],
          [0, -0.32, 0.56, 0.022],
          [0.34, 0.1, 0.36, 0.022],
        ],
        { color: GOLD, blend: 0.008 },
      ),
      ellipsoid(0, -0.5, 0.55, 0.2, 0.13, 0.05, { color: GOLD, blend: 0.01 }),
      ellipsoid(0, -0.5, 0.58, 0.15, 0.085, 0.045, { color: mask, blend: 0.008 }),
      ellipsoid(0, -0.5, 0.61, 0.06, 0.07, 0.04, { color: glowColor, blend: 0.006, glow: 0.8 }),
      ellipsoid(0, -0.5, 0.645, 0.018, 0.05, 0.015, { ...PAINT, color: '#0c120e', blend: 0.006 }),
      repeat(3, (index) =>
        capsule([(index - 1) * 0.1, -0.62, 0.56], [(index - 1) * 0.12, -0.78, 0.57], 0.022, 0.012, {
          color: GOLD,
          blend: 0.008,
        }),
      ),
      capsule([-0.72, -1.3, 0.32], [0.72, -1.3, 0.32], 0.09, 0.09, { color: ROPE, blend: 0.02 }),
      tube(
        [
          [-0.3, -1.3, 0.52, 0.05],
          [-0.34, -1.7, 0.56, 0.05],
        ],
        { color: ROPE, blend: 0.02 },
      ),
    ],
    upper: (length) => [sculptLimb(length, 0.23, 0.21, hood)],
    fore: (length) => [
      capsule([0, 0, 0], [0, -length * 0.62, 0], 0.21, 0.29, { color: hood }),
      torus(0, -length * 0.74, 0, 0.24, 0.05, { color: GOLD, blend: 0.015 }),
      sculptLimb(length, 0.1, 0.08, darkMask),
    ],
    hand: { skin: mask, width: 0.98, isBony: true },
  })
}
/** 크툴루: 깨어난 옛것 */
function ruler() {
  const skin = '#3a7c56'
  const darkSkin = '#1e4a38'
  const lightSkin = '#76b67a'
  const shell = '#c8b88a'
  const eye = '#ffd43a'
  const sculptTentacle = (x: number, length: number, bend: number, index: number): Parts[] => [
    tube(
      [
        [x, -0.1, 0.44 - Math.abs(x) * 0.4, 0.105],
        [x * 1.4, -0.3, 0.56 - Math.abs(x) * 0.4, 0.085],
        [x * 1.7 + bend * 0.04, -0.3 - length * 0.6, 0.54 - Math.abs(x) * 0.4, 0.06],
        [x * 1.9 + bend * 0.16, -0.3 - length, 0.62 - Math.abs(x) * 0.4, 0.022],
      ],
      { color: index % 2 ? skin : lightSkin, blend: 0.035 },
    ),
    repeat(3, (ring) =>
      ellipsoid(
        x * (1.42 + ring * 0.13),
        -0.28 - ring * length * 0.24,
        0.645 - Math.abs(x) * 0.4 - ring * 0.02,
        0.028,
        0.028,
        0.02,
        { color: shell, blend: 0.008 },
      ),
    ),
  ]
  return buildFigure({
    neck: [0, 0.72, 0.16],
    jaw: [0, -0.12, 0.1],
    shoulder: [1.06, -0.12, 0.02],
    arm: [0.96, 0.94],
    eyeAt: [0.27, 0.12, 0.4],
    eyeRadius: 0.12,
    eyes: { white: eye, glow: 0.85, iris: '#5a1408', irisRadius: 0.034 },
    lid: darkSkin,
    brow: { color: darkSkin, at: [0.27, 0.27, 0.46], width: 0.17, radius: 0.06 },
    headBox: [-1.05, -0.75, -1.05, 1.05, 1.35, 1.0],
    torsoBox: [-1.85, -1.8, -1.05, 1.85, 1.35, 1.05],
    head: [
      ellipsoid(0, 0.42, -0.18, 0.62, 0.64, 0.66, { color: skin }),
      ellipsoid(0, 0.06, 0.1, 0.5, 0.38, 0.42, { color: skin, blend: 0.16 }),
      ellipsoid(0.27, 0.12, 0.42, 0.17, 0.12, 0.12, {
        ...CARVE,
        color: darkSkin,
        isMirrored: true,
        blend: 0.06,
        rotation: [0, 0, 0.25],
      }),
      capsule([0, 0.96, 0.02], [0, 0.34, 0.44], 0.03, 0.05, { ...CARVE, color: darkSkin, blend: 0.12 }),
      repeat(4, (index) =>
        tube(
          [
            [0.06 + index * 0.13, 0.98 - index * 0.09, -0.1, 0.03],
            [0.1 + index * 0.14, 0.7 - index * 0.07, 0.36 - index * 0.07, 0.03],
            [0.12 + index * 0.11, 0.4 - index * 0.03, 0.46 - index * 0.07, 0.02],
          ],
          { color: skin, isMirrored: true, blend: 0.06 },
        ),
      ),
      repeat(9, (index) =>
        ellipsoid(
          Math.sin(index * 2.4) * 0.4,
          0.62 + Math.cos(index * 1.9) * 0.2,
          0.3 - Math.abs(Math.sin(index * 2.4)) * 0.14,
          0.06,
          0.05,
          0.12,
          { ...PAINT, color: index % 2 ? lightSkin : darkSkin, blend: 0.05 },
        ),
      ),
      repeat(3, (index) =>
        capsule(
          [0.5 - index * 0.02, 0.1 - index * 0.12, 0.02],
          [0.86 - index * 0.08, 0.26 - index * 0.24, -0.16],
          0.06,
          0.014,
          { color: index % 2 ? skin : darkSkin, isMirrored: true, blend: 0.06 },
        ),
      ),
      // 황금 띠와 보석
      tube(
        [
          [-0.6, 0.6, 0.02, 0.05],
          [-0.34, 0.48, 0.42, 0.05],
          [0, 0.42, 0.54, 0.055],
          [0.34, 0.48, 0.42, 0.05],
          [0.6, 0.6, 0.02, 0.05],
        ],
        { color: GOLD, blend: 0.012 },
      ),
      ellipsoid(0, 0.46, 0.58, 0.1, 0.13, 0.06, { color: GOLD, blend: 0.012 }),
      ellipsoid(0, 0.46, 0.63, 0.06, 0.09, 0.04, { color: '#e83a4a', blend: 0.008, glow: 0.6 }),
      repeat(3, (index) =>
        capsule(
          [(index - 1) * 0.3, 0.52 + Math.abs(index - 1) * -0.0, 0.5 - Math.abs(index - 1) * 0.08],
          [(index - 1) * 0.38, 0.9 - Math.abs(index - 1) * 0.1, 0.48 - Math.abs(index - 1) * 0.1],
          0.055,
          0.01,
          { color: GOLD, blend: 0.012 },
        ),
      ),
      sculptTentacle(0.3, 0.42, 1, 0),
      sculptTentacle(-0.3, 0.42, -1, 1),
      sculptTentacle(0.42, 0.26, 1.4, 1),
      sculptTentacle(-0.42, 0.26, -1.4, 0),
    ],
    chin: [
      ellipsoid(0, -0.04, 0.16, 0.28, 0.12, 0.26, { color: darkSkin }),
      [-0.17, -0.06, 0.06, 0.17]
        .map((x, index) => sculptTentacle(x, 0.36 - Math.abs(x) * 0.4, index % 2 ? 1 : -1, index))
        .map((position) => position),
    ],
    torso: [
      ellipsoid(0, -0.6, 0, 0.94, 0.82, 0.54, { color: skin }),
      ellipsoid(0, -1.3, 0.04, 0.8, 0.55, 0.52, { color: skin, blend: 0.14 }),
      ellipsoid(0, -0.8, 0.26, 0.46, 0.8, 0.36, { color: lightSkin, blend: 0.08 }),
      repeat(6, (index) =>
        capsule([-0.34, -0.5 - index * 0.2, 0.6], [0.34, -0.5 - index * 0.2, 0.6], 0.018, 0.018, {
          ...CARVE,
          color: '#4f8c5c',
          blend: 0.05,
        }),
      ),
      ellipsoid(0.36, -0.36, 0.34, 0.36, 0.24, 0.24, { color: skin, isMirrored: true, blend: 0.08 }),
      capsule([0.2, 0.02, 0], [0.96, -0.1, 0.02], 0.3, 0.34, { color: skin, isMirrored: true, blend: 0.14 }),
      capsule([0, 0, 0], [0, 0.46, 0.1], 0.3, 0.28, { color: darkSkin, blend: 0.1 }),
      // 날개
      [1, -1].map((side) => [
        tube(
          [
            [side * 0.5, -0.2, -0.46, 0.13],
            [side * 0.98, 0.56, -0.66, 0.1],
            [side * 1.24, 1.16, -0.7, 0.05],
          ],
          { color: darkSkin, blend: 0.04 },
        ),
        repeat(4, (index) =>
          tube(
            [
              [side * 1.08, 0.78, -0.68, 0.05],
              [side * (1.5 - index * 0.12), 0.36 - index * 0.24, -0.7, 0.04],
              [side * (1.74 - index * 0.24), 0.1 - index * 0.4, -0.72, 0.02],
            ],
            { color: darkSkin, blend: 0.04 },
          ),
        ),
        box(side * 1.1, -0.12, -0.72, 0.42, 0.68, 0.025, 0.02, {
          color: '#2c6248',
          blend: 0.05,
          rotation: [0, 0, side * -0.42],
        }),
        capsule([side * 1.24, 1.14, -0.7], [side * 1.3, 1.3, -0.62], 0.05, 0.01, { color: shell, blend: 0.02 }),
      ]),
      repeat(3, (index) =>
        capsule(
          [0.86 + index * 0.12, 0.16 - index * 0.06, 0.02],
          [0.98 + index * 0.2, 0.44 - index * 0.12, -0.04],
          0.07,
          0.012,
          { color: shell, isMirrored: true, blend: 0.03 },
        ),
      ),
      repeat(8, (index) =>
        ellipsoid(Math.sin(index * 2.7) * 0.72, -0.2 - index * 0.14, 0.4, 0.08, 0.06, 0.14, {
          ...PAINT,
          color: darkSkin,
          blend: 0.06,
        }),
      ),
      // 황금 목걸이
      repeat(9, (index) => {
        const ratio = (index - 4) / 4
        return box(
          ratio * 0.58,
          -0.12 - (1 - ratio * ratio) * 0.2,
          0.44 + (1 - ratio * ratio) * 0.14,
          0.065,
          0.075,
          0.04,
          0.02,
          { color: index % 2 ? DARK_BRASS : GOLD, blend: 0.01, rotation: [0, ratio * 0.5, ratio * 0.5] },
        )
      }),
      ellipsoid(0, -0.5, 0.6, 0.13, 0.13, 0.05, { color: GOLD, blend: 0.01 }),
      ellipsoid(0, -0.5, 0.64, 0.05, 0.1, 0.03, { color: '#e83a4a', blend: 0.008, glow: 0.6 }),
    ],
    upper: (length) => [
      sculptLimb(length, 0.29, 0.21, skin),
      ellipsoid(0, -length * 0.45, 0.06, 0.26, 0.28, 0.24, { color: skin, blend: 0.1 }),
      ellipsoid(0.02, -0.3, 0.24, 0.1, 0.07, 0.08, { ...PAINT, color: lightSkin, blend: 0.06 }),
      torus(0, -length * 0.7, 0, 0.23, 0.04, { color: GOLD, blend: 0.012 }),
    ],
    fore: (length) => [
      sculptLimb(length, 0.23, 0.16, skin),
      repeat(3, (index) =>
        capsule(
          [-0.14, -length * (0.22 + index * 0.16), -0.06],
          [-0.36 + index * 0.04, -length * (0.1 + index * 0.16), -0.14],
          0.06,
          0.012,
          { color: darkSkin, blend: 0.05 },
        ),
      ),
      capsule([0, -length * 0.66, 0], [0, -length * 0.84, 0], 0.2, 0.18, { color: GOLD, blend: 0.012 }),
      ellipsoid(0, -length * 0.75, 0.2, 0.06, 0.06, 0.04, { color: '#e83a4a', blend: 0.008, glow: 0.5 }),
    ],
    hand: { skin, nail: shell, width: 1.3 },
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
