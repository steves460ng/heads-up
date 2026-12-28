/** fickle 역할의 인물 '헤이즐': 부위마다의 조형. */
import { box, capsule, ellipsoid, torus, tube, type Parts } from '../../../../stage/sculpt.ts'
import { assembleFigure } from '../../../common/painted/body.ts'

const CARVE = { operation: 'subtract' } as const
const PAINT = { operation: 'paint' } as const

/** 부위마다 관절을 원점으로 따로 빚어 한 인물로 묶는다 */
export function fickle() {
  const skin = '#dba078'
  const darkSkin = '#b8764f'
  const hat = '#5b3488'
  const darkHat = '#3d215f'
  const band = '#6fae36'
  const hair = '#e0701e'
  const darkHair = '#b04a12'
  const wart = '#5f8f2c'
  const gold = '#d9a93c'
  const teal = '#2c7a78'
  const darkTeal = '#1d5557'
  const patch = '#c78a2c'
  const sculptLocks = (side: number): Parts =>
    [0, 1, 2, 3].map((index) =>
      tube(
        [
          [side * (0.36 + index * 0.03), 0.36 - index * 0.05, 0.14 - index * 0.14, 0.12],
          [side * (0.6 + index * 0.05), 0.02 - index * 0.06, 0.14 - index * 0.16, 0.13],
          [side * (0.52 + index * 0.09), -0.36 - index * 0.03, 0.18 - index * 0.16, 0.11],
          [side * (0.74 + index * 0.05), -0.6 + index * 0.06, 0.2 - index * 0.16, 0.025],
        ],
        { color: index % 2 ? darkHair : hair, blend: 0.05 },
      ),
    )
  const head = [
    ellipsoid(0, 0.1, -0.04, 0.47, 0.5, 0.48, { color: skin }),
    ellipsoid(0.25, -0.12, 0.24, 0.2, 0.17, 0.18, { color: skin, isMirrored: true, blend: 0.1 }),
    ellipsoid(0, -0.22, 0.14, 0.3, 0.2, 0.26, { color: skin, blend: 0.12 }),
    ellipsoid(0.31, -0.08, 0.38, 0.1, 0.08, 0.09, { ...PAINT, color: '#d9624a', isMirrored: true, blend: 0.09 }),
    ellipsoid(-0.19, 0.12, 0.45, 0.17, 0.17, 0.14, { ...CARVE, color: '#6a3f3a', blend: 0.05 }),
    ellipsoid(0.19, 0.1, 0.45, 0.13, 0.11, 0.13, { ...CARVE, color: '#6a3f3a', blend: 0.05 }),
    // 크고 굽은 코와 사마귀
    tube(
      [
        [0, 0.12, 0.44, 0.09],
        [0.0, 0.05, 0.68, 0.13],
        [0.02, -0.08, 0.86, 0.12],
        [0.03, -0.2, 0.92, 0.065],
      ],
      { color: skin, blend: 0.08 },
    ),
    ellipsoid(0.09, -0.06, 0.62, 0.085, 0.07, 0.09, { color: skin, isMirrored: true, blend: 0.05 }),
    ellipsoid(0.055, -0.13, 0.72, 0.03, 0.025, 0.05, { ...CARVE, color: '#5a2a1c', isMirrored: true, blend: 0.02 }),
    ellipsoid(0.1, 0.07, 0.74, 0.055, 0.05, 0.05, { color: wart, blend: 0.02 }),
    ellipsoid(-0.3, -0.18, 0.42, 0.04, 0.04, 0.035, { color: wart, blend: 0.02 }),
    capsule([-0.24, -0.29, 0.38], [0.26, -0.23, 0.38], 0.036, 0.036, { ...CARVE, color: '#3a120e', blend: 0.03 }),
    sculptLocks(1),
    sculptLocks(-1),
    [-2, -1, 0, 1, 2].map((index) =>
      tube(
        [
          [index * 0.12, 0.5, 0.34 - index * index * 0.02, 0.1],
          [index * 0.15 + 0.03, 0.34 - (index % 2) * 0.05, 0.47 - index * index * 0.03, 0.04],
        ],
        { color: index % 2 ? darkHair : hair, blend: 0.04 },
      ),
    ),
    // 구겨진 고깔모자
    ellipsoid(0, 0.5, -0.04, 1.02, 0.085, 0.86, { color: darkHat, blend: 0.04, rotation: [0.12, 0, -0.1] }),
    torus(0, 0.5, -0.04, 0.93, 0.05, { color: hat, blend: 0.05, rotation: [0.12, 0, -0.1] }),
    tube(
      [
        [0, 0.5, -0.08, 0.5],
        [0.02, 0.86, -0.12, 0.37],
        [0.12, 1.16, -0.16, 0.25],
        [0.42, 1.4, -0.14, 0.16],
        [0.74, 1.34, -0.04, 0.08],
        [0.9, 1.14, 0.02, 0.02],
      ],
      { color: hat, blend: 0.08 },
    ),
    torus(0.0, 0.66, -0.09, 0.465, 0.075, { color: band, blend: 0.02, rotation: [0.08, 0, -0.06], scale: [1, 1.5, 1] }),
    box(0.06, 0.65, 0.42, 0.12, 0.11, 0.05, 0.02, { color: gold, blend: 0.01, rotation: [0, 0.1, -0.06] }),
    box(0.06, 0.65, 0.46, 0.065, 0.055, 0.05, 0.01, {
      ...CARVE,
      color: darkHat,
      blend: 0.01,
      rotation: [0, 0.1, -0.06],
    }),
    box(-0.26, 0.96, 0.2, 0.12, 0.1, 0.05, 0.02, { color: patch, blend: 0.015, rotation: [-0.3, -0.7, 0.3] }),
    ellipsoid(0.9, 1.08, 0.02, 0.075, 0.075, 0.075, { color: gold, blend: 0.01, glow: 0.2 }),
  ]
  const jaw = [
    ellipsoid(0, -0.1, 0.18, 0.28, 0.14, 0.25, { color: skin }),
    capsule([0, -0.14, 0.34], [0.02, -0.26, 0.5], 0.09, 0.055, { color: skin, blend: 0.1 }),
    ellipsoid(0, 0.02, 0.24, 0.2, 0.08, 0.18, { ...CARVE, color: '#4a1614', blend: 0.03 }),
    capsule([-0.17, -0.03, 0.39], [0.17, -0.02, 0.39], 0.034, 0.034, { color: '#a8483a', blend: 0.02 }),
    box(-0.07, 0.02, 0.38, 0.036, 0.05, 0.025, 0.01, { color: '#efe2ae', blend: 0.01 }),
    ellipsoid(0.05, -0.24, 0.5, 0.03, 0.03, 0.03, { color: wart, blend: 0.02 }),
  ]
  const sculptVial = (x: number, y: number, z: number, color: string): Parts => [
    capsule([x, y, z], [x, y - 0.13, z + 0.02], 0.05, 0.095, { color, blend: 0.02, glow: 0.5 }),
    capsule([x, y + 0.03, z], [x, y + 0.1, z], 0.045, 0.04, { color: '#c9a36a', blend: 0.01 }),
  ]
  const torso = [
    ellipsoid(0, -0.72, 0, 0.66, 0.8, 0.46, { color: darkHat }),
    capsule([0.1, -0.08, 0], [0.7, -0.2, 0], 0.24, 0.25, { color: darkHat, isMirrored: true, blend: 0.15 }),
    capsule([0, 0, 0], [0, 0.42, 0.04], 0.16, 0.15, { color: darkSkin, blend: 0.05 }),
    // 조각보 숄
    [-1, 1].map((side) =>
      tube(
        [
          [side * 0.86, -0.22, 0.16, 0.2],
          [side * 0.5, -0.08, 0.36, 0.19],
          [side * 0.16, -0.36, 0.5, 0.17],
          [side * -0.04, -0.74, 0.5, 0.1],
        ],
        { color: side > 0 ? teal : darkTeal, blend: 0.08 },
      ),
    ),
    tube(
      [
        [-0.86, -0.12, -0.12, 0.22],
        [0, 0.08, -0.26, 0.22],
        [0.86, -0.12, -0.12, 0.22],
      ],
      { color: teal, blend: 0.1 },
    ),
    box(0.56, -0.12, 0.5, 0.12, 0.12, 0.1, 0.02, { ...PAINT, color: patch, blend: 0.02, rotation: [0, 0.3, 0.3] }),
    box(-0.6, -0.14, 0.44, 0.13, 0.11, 0.14, 0.02, {
      ...PAINT,
      color: '#8a3a5c',
      blend: 0.02,
      rotation: [0, -0.3, -0.2],
    }),
    box(0.24, -0.34, 0.62, 0.1, 0.11, 0.12, 0.02, { ...PAINT, color: band, blend: 0.02, rotation: [0, 0, 0.8] }),
    [...Array(9).keys()].map((index) => {
      const angle = -1.15 + index * 0.29
      return capsule(
        [Math.sin(angle) * 0.84, -0.36 - Math.cos(angle) * 0.16, 0.18 + Math.cos(angle) * 0.38],
        [Math.sin(angle) * 0.87, -0.56 - Math.cos(angle) * 0.18, 0.2 + Math.cos(angle) * 0.38],
        0.035,
        0.018,
        { color: patch, blend: 0.02 },
      )
    }),
    ellipsoid(0, -0.46, 0.66, 0.1, 0.12, 0.06, { color: gold, blend: 0.02 }),
    ellipsoid(0, -0.46, 0.71, 0.06, 0.08, 0.05, { color: '#7af05a', blend: 0.01, glow: 0.7 }),
    capsule([-0.6, -1.02, 0.34], [0.6, -1.12, 0.34], 0.12, 0.12, { color: '#4a2c18', blend: 0.03 }),
    sculptVial(-0.3, -1.0, 0.54, '#e8452c'),
    sculptVial(-0.05, -1.04, 0.56, '#49c8e8'),
    sculptVial(0.22, -1.06, 0.55, '#e8c83a'),
  ]
  const [upperLength, foreLength] = [0.86, 0.86]
  return assembleFigure(
    {
      neck: [0, 0.62, 0.12],
      jaw: [0, -0.25, 0.06],
      shoulder: [0.78, -0.16, 0],
      arm: [0.86, 0.86],
      eyeAt: [0.19, 0.11, 0.35],
      eyeRadius: 0.14,
      eyes: [
        { white: '#fff6d8', iris: '#3f9e3a', pupil: 0.05, irisRadius: 0.1 },
        { white: '#fff6d8', iris: '#c8641c', pupil: 0.02, irisRadius: 0.045 },
      ],
      lid: darkSkin,
      brow: { color: darkHair, at: [0.2, 0.31, 0.45], width: 0.14, radius: 0.04 },
    },
    {
      head: [head, [-1.2, -0.75, -1.05, 1.2, 1.7, 1.05], 0.037],
      jaw: [jaw, [-0.45, -0.4, -0.15, 0.45, 0.2, 0.7], 0.028],
      torso: [torso, [-1.15, -1.6, -0.65, 1.15, 0.6, 0.85], 0.042],
      upper: [
        [
          capsule([0, 0, 0], [0, -upperLength, 0], 0.24, 0.18, { color: darkHat }),
          ellipsoid(0, 0, 0, 0.29, 0.26, 0.29, { color: teal, blend: 0.04 }),
        ],
        [-0.4, -upperLength - 0.28, -0.4, 0.4, 0.35, 0.4],
        0.042,
      ],
      fore: [
        [
          capsule([0, 0, 0], [0, -foreLength, 0], 0.1, 0.08, { color: skin }),
          capsule([0, 0, 0], [0, -foreLength * 0.66, 0], 0.17, 0.27, { color: hat, blend: 0.03 }),
          ellipsoid(0, -foreLength * 0.84, 0, 0.23, 0.16, 0.23, { ...CARVE, color: darkHat, blend: 0.03 }),
          capsule([0, -foreLength * 0.6, 0], [0, -foreLength, 0], 0.1, 0.085, { color: skin, blend: 0.02 }),
          torus(0, -foreLength * 0.72, 0, 0.265, 0.04, { color: band, blend: 0.02 }),
          ellipsoid(0, -foreLength * 0.92, 0, 0.12, 0.035, 0.12, { color: gold, blend: 0.01 }),
        ],
        [-0.42, -foreLength - 0.2, -0.42, 0.42, 0.3, 0.42],
        0.034,
      ],
      hand: { skin, nail: '#5a2f7a', width: 0.94 },
    },
  )
}
