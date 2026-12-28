/** coward 역할의 인물 '삐끗': 부위마다의 조형. */
import { box, capsule, ellipsoid, torus, tube } from '../../../../stage/sculpt.ts'
import { assembleFigure } from '../../../common/painted/body.ts'
import type { Eye } from '../../../../stage/types.ts'

const PI = Math.PI
const CARVE = { operation: 'subtract' } as const

/** 부위마다 관절을 원점으로 따로 빚어 한 인물로 묶는다 */
export function coward() {
  const skin = '#7f9a35'
  const darkSkin = '#5c7426'
  const nose = '#a8a03c'
  const leather = '#6b3f22'
  const darkLeather = '#4a2917'
  const brass = '#d09a3a'
  const cloth = '#8d7b5a'
  const red = '#9c3524'
  const head = [
    ellipsoid(0, 0.12, -0.05, 0.6, 0.56, 0.56, { color: skin }),
    ellipsoid(0.27, -0.12, 0.2, 0.27, 0.22, 0.25, { color: skin, blend: 0.14, isMirrored: true }),
    ellipsoid(0, -0.28, 0.12, 0.33, 0.2, 0.3, { color: skin, blend: 0.14 }),
    capsule([-0.42, 0.24, 0.42], [0.42, 0.24, 0.42], 0.1, 0.1, { color: darkSkin, blend: 0.12 }),
    // 코
    tube(
      [
        [0, 0.14, 0.46, 0.1],
        [0, 0.03, 0.74, 0.14],
        [0, -0.13, 0.98, 0.12],
        [0, -0.24, 1.06, 0.06],
      ],
      { color: nose, blend: 0.1 },
    ),
    ellipsoid(0.1, -0.07, 0.7, 0.09, 0.07, 0.1, { color: nose, isMirrored: true, blend: 0.05 }),
    ellipsoid(0.06, -0.12, 0.78, 0.03, 0.025, 0.05, { ...CARVE, color: '#38380f', isMirrored: true, blend: 0.03 }),
    // 귀
    ellipsoid(0.98, 0.26, -0.08, 0.56, 0.23, 0.09, {
      color: skin,
      blend: 0.1,
      isMirrored: true,
      rotation: [0, 0.25, 0.3],
    }),
    capsule([1.2, 0.36, -0.14], [1.62, 0.52, -0.26], 0.09, 0.015, { color: skin, blend: 0.12, isMirrored: true }),
    ellipsoid(0.98, 0.25, 0.03, 0.43, 0.13, 0.075, {
      ...CARVE,
      color: '#b5654a',
      isMirrored: true,
      blend: 0.05,
      rotation: [0, 0.25, 0.3],
    }),
    capsule([1.22, 0.14, -0.1], [1.32, 0.05, -0.06], 0.07, 0.05, {
      ...CARVE,
      color: darkSkin,
      isMirrored: true,
      blend: 0.03,
    }),
    torus(0.92, 0.02, 0.02, 0.085, 0.024, { color: brass, blend: 0.01, rotation: [PI / 2, 0, 0] }),
    // 눈구멍
    ellipsoid(0.235, 0.09, 0.47, 0.21, 0.19, 0.18, { ...CARVE, color: '#3b4517', isMirrored: true, blend: 0.06 }),
    // 입
    capsule([-0.3, -0.26, 0.42], [0.3, -0.23, 0.42], 0.04, 0.05, { ...CARVE, color: '#321611', blend: 0.04 }),
    // 모자
    ellipsoid(0, 0.6, -0.08, 0.62, 0.34, 0.6, { color: leather, blend: 0.03 }),
    torus(0, 0.46, -0.05, 0.58, 0.075, { color: darkLeather, blend: 0.03, rotation: [0.1, 0, 0] }),
    capsule([0, 0.9, -0.08], [0.1, 1.02, -0.24], 0.09, 0.05, { color: darkLeather, blend: 0.05 }),
    box(0.24, 0.5, 0.52, 0.11, 0.1, 0.05, 0.02, { color: brass, blend: 0.01, rotation: [-0.1, 0.35, 0] }),
    box(0.24, 0.5, 0.56, 0.055, 0.045, 0.05, 0.01, {
      ...CARVE,
      color: darkLeather,
      blend: 0.01,
      rotation: [-0.1, 0.35, 0],
    }),
    [-1, 0, 1].map((index) =>
      capsule(
        [-0.32 + index * 0.05, 0.62 + index * 0.05, 0.44],
        [-0.22 + index * 0.05, 0.58 + index * 0.05, 0.5],
        0.018,
        0.018,
        { color: cloth, blend: 0.01 },
      ),
    ),
  ]
  const jaw = [
    ellipsoid(0, -0.1, 0.24, 0.35, 0.15, 0.3, { color: skin }),
    capsule([0, -0.16, 0.44], [0, -0.28, 0.58], 0.1, 0.04, { color: skin, blend: 0.1 }),
    ellipsoid(0, 0.03, 0.26, 0.26, 0.1, 0.24, { ...CARVE, color: '#4a1a18', blend: 0.04 }),
    capsule([0.19, -0.03, 0.44], [0.21, 0.13, 0.48], 0.045, 0.012, { color: '#efe6c4', blend: 0.01, isMirrored: true }),
    capsule([0.07, -0.03, 0.5], [0.07, 0.06, 0.53], 0.035, 0.012, { color: '#efe6c4', blend: 0.01 }),
  ]
  const torso = [
    ellipsoid(0, -0.7, 0, 0.62, 0.75, 0.42, { color: cloth }),
    capsule([0.1, -0.08, 0], [0.68, -0.2, 0], 0.24, 0.24, { color: cloth, isMirrored: true, blend: 0.15 }),
    capsule([0, -0.1, 0], [0, 0.32, 0.06], 0.2, 0.17, { color: darkSkin, blend: 0.08 }),
    ellipsoid(0.38, -0.7, 0.06, 0.38, 0.66, 0.44, { color: leather, isMirrored: true, blend: 0.02 }),
    tube(
      [
        [-0.5, -0.12, 0.3, 0.06],
        [-0.24, -0.4, 0.5, 0.06],
        [0.14, -0.78, 0.52, 0.06],
        [0.5, -1.15, 0.42, 0.06],
      ],
      { color: darkLeather, blend: 0.02 },
    ),
    box(0.0, -0.64, 0.56, 0.1, 0.1, 0.04, 0.02, { color: brass, blend: 0.01, rotation: [0, 0, 0.7] }),
    // 목도리
    torus(0, 0.0, 0.04, 0.33, 0.15, { color: red, blend: 0.04, rotation: [0.15, 0, 0.06] }),
    torus(0.02, 0.12, 0.04, 0.28, 0.11, { color: '#b5432c', blend: 0.04, rotation: [0.05, 0, -0.1] }),
    tube(
      [
        [-0.2, -0.06, 0.4, 0.12],
        [-0.3, -0.34, 0.5, 0.13],
        [-0.25, -0.6, 0.5, 0.05],
      ],
      { color: red, blend: 0.06 },
    ),
  ]
  const eye: Eye = { white: '#f3cf45', iris: '#7d3c0c', pupil: 0.075, irisRadius: 0.12 }
  const [upperLength, foreLength] = [0.82, 0.82]
  return assembleFigure(
    {
      neck: [0, 0.62, 0.12],
      jaw: [0, -0.27, 0.12],
      shoulder: [0.78, -0.12, 0.02],
      arm: [0.82, 0.82],
      eyeAt: [0.235, 0.1, 0.36],
      eyeRadius: 0.2,
      eyes: [eye, eye],
      lid: darkSkin,
      brow: { color: '#3d4a18', at: [0.25, 0.3, 0.55], width: 0.17, radius: 0.045 },
    },
    {
      head: [head, [-1.75, -0.65, -0.75, 1.75, 1.1, 1.2], 0.036],
      jaw: [jaw, [-0.5, -0.45, -0.2, 0.5, 0.25, 0.75], 0.03],
      torso: [torso, [-1.1, -1.6, -0.6, 1.1, 0.6, 0.75], 0.042],
      upper: [
        [
          capsule([0, 0, 0], [0, -upperLength, 0], 0.2, 0.14, { color: cloth }),
          torus(0, -upperLength + 0.1, 0, 0.14, 0.05, { color: '#75654a', blend: 0.03 }),
        ],
        [-0.3, -upperLength - 0.25, -0.3, 0.3, 0.3, 0.3],
        0.04,
      ],
      fore: [
        [
          capsule([0, 0, 0], [0, -foreLength, 0], 0.13, 0.095, { color: skin }),
          capsule([0, -foreLength * 0.45, 0], [0, -foreLength + 0.06, 0], 0.13, 0.12, { color: leather, blend: 0.02 }),
          [0.5, 0.68, 0.86].map((ratio) =>
            torus(0, -foreLength * ratio, 0, 0.125, 0.022, { color: darkLeather, blend: 0.02 }),
          ),
        ],
        [-0.25, -foreLength - 0.2, -0.25, 0.25, 0.25, 0.25],
        0.032,
      ],
      hand: { skin, nail: '#3c3a22', width: 0.92 },
    },
  )
}
