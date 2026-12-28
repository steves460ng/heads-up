/** avenger 역할의 인물 '덜컥': 부위마다의 조형. */
import { box, capsule, ellipsoid, torus, tube } from '../../../../stage/sculpt.ts'
import { assembleFigure } from '../../../common/painted/body.ts'
import type { Eye } from '../../../../stage/types.ts'

const PI = Math.PI
const CARVE = { operation: 'subtract' } as const
const PAINT = { operation: 'paint' } as const

/** 부위마다 관절을 원점으로 따로 빚어 한 인물로 묶는다 */
export function avenger() {
  const bone = '#d9cba8'
  const darkBone = '#a08f6c'
  const dark = '#241a16'
  const iron = '#66696f'
  const darkIron = '#41444b'
  const rust = '#8a4a26'
  const gold = '#cf9a38'
  const red = '#9a2420'
  const darkRed = '#6c1618'
  const leather = '#5a3820'
  const darkLeather = '#3a2214'
  const head = [
    ellipsoid(0, 0.18, -0.04, 0.49, 0.5, 0.52, { color: bone }),
    ellipsoid(0.29, -0.05, 0.26, 0.17, 0.13, 0.18, { color: bone, isMirrored: true, blend: 0.07 }),
    ellipsoid(0, -0.12, 0.26, 0.26, 0.22, 0.24, { color: bone, blend: 0.1 }),
    ellipsoid(0.2, 0.08, 0.46, 0.155, 0.145, 0.24, { ...CARVE, color: '#1c0c0a', isMirrored: true, blend: 0.04 }),
    capsule([0, 0.03, 0.55], [0.05, -0.09, 0.54], 0.03, 0.05, {
      ...CARVE,
      color: '#1c1210',
      isMirrored: true,
      blend: 0.02,
    }),
    ellipsoid(0.33, -0.2, 0.3, 0.1, 0.12, 0.16, { ...CARVE, color: darkBone, isMirrored: true, blend: 0.09 }),
    [-2.5, -1.5, -0.5, 0.5, 2.5].map((index) =>
      box(index * 0.078, -0.325, 0.45 - index * index * 0.012, 0.036, 0.075, 0.04, 0.018, {
        color: '#efe6c6',
        blend: 0.01,
      }),
    ),
    box(1.5 * 0.078, -0.325, 0.43, 0.036, 0.075, 0.04, 0.018, { color: gold, blend: 0.01 }),
    // 쇠 투구: 테가 넓고 금 띠를 둘렀다
    ellipsoid(0, 0.42, -0.05, 0.57, 0.46, 0.6, { color: iron, blend: 0.02 }),
    ellipsoid(0, 0.13, 0.22, 0.44, 0.24, 0.5, { ...CARVE, color: darkIron, blend: 0.02 }),
    torus(0, 0.36, -0.04, 0.6, 0.075, { color: gold, blend: 0.02, rotation: [-0.06, 0, 0] }),
    ellipsoid(0, 0.3, -0.04, 0.78, 0.05, 0.78, { color: darkIron, blend: 0.04, rotation: [-0.1, 0, 0] }),
    tube(
      [
        [0, 0.38, 0.6, 0.055],
        [0, 0.72, 0.4, 0.055],
        [0, 0.9, -0.05, 0.06],
        [0, 0.72, -0.5, 0.055],
      ],
      { color: gold, blend: 0.02 },
    ),
    capsule([0, 0.86, -0.05], [0, 1.16, -0.07], 0.085, 0.012, { color: iron, blend: 0.03 }),
    capsule([0, 0.32, 0.62], [0, 0.04, 0.64], 0.05, 0.035, { color: iron, blend: 0.02 }),
    [0, 1, 2, 3, 4, 5, 6, 7].map((index) =>
      ellipsoid(
        Math.sin(index * 0.785 + 0.39) * 0.66,
        0.36,
        Math.cos(index * 0.785 + 0.39) * 0.65 - 0.04,
        0.035,
        0.035,
        0.035,
        { color: darkIron, blend: 0.01 },
      ),
    ),
    capsule([0.3, 0.76, 0.3], [0.42, 0.5, 0.36], 0.03, 0.022, { ...CARVE, color: '#1a1a1e', blend: 0.02 }),
    ellipsoid(-0.34, 0.62, 0.32, 0.13, 0.1, 0.12, { ...PAINT, color: rust, blend: 0.09 }),
    ellipsoid(0.4, 0.5, -0.1, 0.12, 0.16, 0.2, { ...PAINT, color: rust, blend: 0.1 }),
    capsule([0.47, 0.22, 0.12], [0.46, -0.18, 0.1], 0.05, 0.035, { color: leather, isMirrored: true, blend: 0.02 }),
  ]
  const jaw = [
    tube(
      [
        [0.36, 0.1, -0.04, 0.075],
        [0.33, -0.12, 0.08, 0.085],
        [0.17, -0.2, 0.33, 0.095],
        [0, -0.21, 0.4, 0.105],
      ],
      { color: bone, isMirrored: true, blend: 0.05 },
    ),
    ellipsoid(0, -0.27, 0.4, 0.15, 0.09, 0.1, { color: bone, blend: 0.06 }),
    [-2, -1, 1, 2].map((index) =>
      box(index * 0.078, -0.085, 0.42 - index * index * 0.014, 0.034, 0.06, 0.035, 0.016, {
        color: '#e6dcb8',
        blend: 0.01,
      }),
    ),
  ]
  const ribs = [0, 1, 2, 3].map((index) =>
    tube(
      [
        [0.05, -0.36 - index * 0.2, 0.44, 0.055],
        [0.34, -0.3 - index * 0.2, 0.38, 0.058],
        [0.56 - index * 0.03, -0.26 - index * 0.18, 0.08, 0.055],
        [0.4, -0.2 - index * 0.18, -0.24, 0.05],
      ],
      { color: bone, isMirrored: true, blend: 0.03 },
    ),
  )
  const torso = [
    ellipsoid(0, -0.72, -0.06, 0.4, 0.74, 0.3, { color: dark }),
    ribs,
    capsule([0, -0.24, 0.46], [0, -0.98, 0.46], 0.07, 0.05, { color: bone, blend: 0.03 }),
    capsule([0.08, -0.12, 0.3], [0.74, -0.06, 0.06], 0.06, 0.07, { color: bone, isMirrored: true, blend: 0.03 }),
    capsule([0, -0.1, 0], [0, 0.5, 0.02], 0.1, 0.1, { color: darkBone, blend: 0.03 }),
    [0.18, 0.32, 0.46].map((y) => torus(0, y, 0.01, 0.09, 0.05, { color: bone, blend: 0.02 })),
    // 어깨 철갑과 해진 가죽
    [0, 1].map((index) =>
      ellipsoid(0.88 + index * 0.12, 0.02 - index * 0.18, 0, 0.36 - index * 0.03, 0.24, 0.4 - index * 0.03, {
        color: index ? darkIron : iron,
        isMirrored: true,
        blend: 0.015,
      }),
    ),
    ellipsoid(0.92, 0.06, 0.3, 0.12, 0.09, 0.09, { ...PAINT, color: rust, isMirrored: true, blend: 0.08 }),
    ellipsoid(0.88, 0.22, 0.1, 0.08, 0.07, 0.08, { color: gold, isMirrored: true, blend: 0.02 }),
    ellipsoid(0, -1.38, 0.02, 0.62, 0.44, 0.46, { color: leather, blend: 0.03 }),
    capsule([-0.6, -1.12, 0.18], [0.6, -1.12, 0.18], 0.13, 0.13, { color: darkLeather, blend: 0.02 }),
    box(0, -1.12, 0.36, 0.14, 0.12, 0.05, 0.03, { color: gold, blend: 0.01 }),
    tube(
      [
        [-0.72, 0.12, 0.24, 0.085],
        [-0.3, -0.34, 0.54, 0.085],
        [0.2, -0.84, 0.54, 0.085],
        [0.56, -1.2, 0.36, 0.085],
      ],
      { color: leather, blend: 0.02 },
    ),
    [0.2, 0.42, 0.64, 0.86].map((ratio) =>
      ellipsoid(-0.66 + ratio * 1.14, 0.02 - ratio * 1.14, 0.42 + Math.sin(ratio * PI) * 0.24, 0.055, 0.055, 0.05, {
        color: gold,
        blend: 0.01,
      }),
    ),
    // 못 받은 품삯 주머니
    ellipsoid(0.46, -1.22, 0.5, 0.17, 0.2, 0.15, { color: '#7a5630', blend: 0.03 }),
    torus(0.46, -1.05, 0.5, 0.08, 0.03, { color: darkLeather, blend: 0.01 }),
    // 해진 목도리
    torus(0, 0.1, 0.04, 0.3, 0.13, { color: red, blend: 0.03, rotation: [0.18, 0, 0.05] }),
    torus(0, 0.22, 0.03, 0.24, 0.09, { color: darkRed, blend: 0.03, rotation: [0.1, 0, -0.08] }),
    tube(
      [
        [0.2, 0.02, 0.36, 0.12],
        [0.36, -0.3, 0.52, 0.13],
        [0.34, -0.62, 0.54, 0.1],
        [0.4, -0.78, 0.5, 0.02],
      ],
      { color: red, blend: 0.05 },
    ),
    tube(
      [
        [0.24, 0.02, 0.32, 0.1],
        [0.52, -0.24, 0.42, 0.1],
        [0.6, -0.5, 0.42, 0.02],
      ],
      { color: darkRed, blend: 0.05 },
    ),
  ]
  const eye: Eye = { white: '#ff3a1c', iris: '#ffd08a', irisRadius: 0.032, glow: 1 }
  const [upperLength, foreLength] = [0.92, 0.9]
  return assembleFigure(
    {
      neck: [0, 0.72, 0.1],
      jaw: [0, -0.24, 0.04],
      shoulder: [0.9, -0.14, 0],
      arm: [0.92, 0.9],
      eyeAt: [0.2, 0.08, 0.35],
      eyeRadius: 0.075,
      eyes: [eye, eye],
    },
    {
      head: [head, [-0.95, -0.5, -0.95, 0.95, 1.28, 0.85], 0.034],
      jaw: [jaw, [-0.55, -0.45, -0.2, 0.55, 0.25, 0.6], 0.028],
      torso: [torso, [-1.45, -1.8, -0.55, 1.45, 0.65, 0.8], 0.04],
      upper: [
        [
          capsule([0, 0, 0], [0, -upperLength, 0], 0.075, 0.07, { color: bone }),
          ellipsoid(0, -0.02, 0, 0.13, 0.13, 0.13, { color: bone, blend: 0.05 }),
          ellipsoid(0, -upperLength, 0, 0.13, 0.11, 0.12, { color: bone, blend: 0.05 }),
          capsule([0, -0.05, 0], [0, -upperLength * 0.5, 0], 0.19, 0.16, { color: darkLeather, blend: 0.02 }),
          torus(0, -upperLength * 0.52, 0, 0.16, 0.03, { color: gold, blend: 0.02 }),
        ],
        [-0.32, -upperLength - 0.25, -0.32, 0.32, 0.28, 0.32],
        0.034,
      ],
      fore: [
        [
          capsule([0.055, 0, 0], [0.05, -foreLength, 0], 0.05, 0.05, { color: bone }),
          capsule([-0.055, 0, 0], [-0.05, -foreLength, 0], 0.045, 0.045, { color: darkBone, blend: 0.01 }),
          capsule([0, -foreLength * 0.36, 0], [0, -foreLength * 0.84, 0], 0.17, 0.14, { color: iron, blend: 0.02 }),
          [0.36, 0.84].map((ratio) => torus(0, -foreLength * ratio, 0, 0.165, 0.032, { color: gold, blend: 0.02 })),
          ellipsoid(0.06, -foreLength * 0.6, 0.14, 0.08, 0.14, 0.07, { ...PAINT, color: rust, blend: 0.07 }),
        ],
        [-0.3, -foreLength - 0.18, -0.3, 0.3, 0.2, 0.3],
        0.032,
      ],
      hand: { skin: bone, nail: darkBone, width: 1.06, isBony: true },
    },
  )
}
