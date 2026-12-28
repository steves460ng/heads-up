/** ruler 역할의 인물 '에즈라드': 부위마다의 조형. */
import { box, capsule, ellipsoid, torus, tube, type Parts } from '../../../../stage/sculpt.ts'
import { assembleFigure } from '../../../common/painted/body.ts'

const PI = Math.PI
const CARVE = { operation: 'subtract' } as const

/** 부위마다 관절을 원점으로 따로 빚어 한 인물로 묶는다 */
export function ruler() {
  const bone = '#b9c4a4'
  const darkBone = '#7f8d76'
  const gold = '#d9a93c'
  const darkGold = '#93651f'
  const purple = '#4c2a63'
  const darkPurple = '#2c1840'
  const ghostLight = '#58f08a'
  const ruby = '#d4283c'
  const head = [
    ellipsoid(0, 0.2, -0.06, 0.52, 0.52, 0.56, { color: bone }),
    ellipsoid(0.3, -0.04, 0.24, 0.17, 0.13, 0.2, { color: bone, isMirrored: true, blend: 0.08 }),
    ellipsoid(0, -0.12, 0.26, 0.27, 0.24, 0.24, { color: bone, blend: 0.1 }),
    capsule([0.08, 0.22, 0.46], [0.38, 0.27, 0.36], 0.08, 0.08, { color: bone, isMirrored: true, blend: 0.08 }),
    ellipsoid(0.2, 0.09, 0.48, 0.145, 0.135, 0.24, { ...CARVE, color: '#0c1f18', isMirrored: true, blend: 0.05 }),
    capsule([0.0, 0.03, 0.56], [0.045, -0.09, 0.54], 0.03, 0.05, {
      ...CARVE,
      color: '#131a14',
      isMirrored: true,
      blend: 0.03,
    }),
    ellipsoid(0.34, -0.2, 0.3, 0.1, 0.13, 0.17, { ...CARVE, color: darkBone, isMirrored: true, blend: 0.1 }),
    // 윗니
    [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((index) =>
      box(index * 0.075, -0.33, 0.45 - index * index * 0.012, 0.034, 0.075, 0.04, 0.02, {
        color: '#e4dfc2',
        blend: 0.01,
      }),
    ),
    // 금 간 자국
    capsule([0.12, 0.5, 0.42], [0.2, 0.34, 0.47], 0.014, 0.014, { ...CARVE, color: '#2b332b', blend: 0.02 }),
    capsule([0.2, 0.34, 0.47], [0.3, 0.32, 0.43], 0.014, 0.01, { ...CARVE, color: '#2b332b', blend: 0.02 }),
    // 왕관
    sculptCrown(),
  ]
  function sculptCrown() {
    const parts: Parts[] = [
      torus(0, 0.5, -0.05, 0.53, 0.07, { color: gold, blend: 0.02, rotation: [-0.08, 0, 0], scale: [1, 1.3, 1.04] }),
      torus(0, 0.42, -0.04, 0.55, 0.03, { color: darkGold, blend: 0.02, rotation: [-0.08, 0, 0] }),
    ]
    for (let index = 0; index < 9; index++) {
      const angle = (index / 9) * PI * 2
      const isBig = index % 2 === 0
      const x = Math.sin(angle)
      const z = Math.cos(angle)
      const sideHeight = isBig ? 1.08 : 0.86
      const tipHeight = index === 0 ? 1.28 : sideHeight
      parts.push(
        capsule([x * 0.53, 0.52 + z * 0.04, z * 0.55 - 0.05], [x * 0.64, tipHeight, z * 0.64 - 0.1], 0.11, 0.018, {
          color: gold,
          blend: 0.03,
        }),
      )
      parts.push(
        ellipsoid(x * 0.6, 0.53 + z * 0.04, z * 0.62 - 0.05, 0.06, 0.07, 0.06, {
          color: isBig ? ruby : ghostLight,
          blend: 0.01,
          glow: isBig ? 0.15 : 0.5,
        }),
      )
    }
    return parts
  }
  const jaw = [
    tube(
      [
        [0.36, 0.1, -0.04, 0.07],
        [0.33, -0.12, 0.08, 0.08],
        [0.16, -0.2, 0.34, 0.09],
        [0, -0.21, 0.4, 0.1],
      ],
      { color: bone, isMirrored: true, blend: 0.05 },
    ),
    ellipsoid(0, -0.26, 0.4, 0.13, 0.09, 0.1, { color: bone, blend: 0.06 }),
    [-2, -1, 0, 1, 2].map((index) =>
      box(index * 0.075, -0.085, 0.42 - index * index * 0.014, 0.032, 0.06, 0.035, 0.018, {
        color: '#d6d2b4',
        blend: 0.01,
      }),
    ),
  ]
  const folds: Parts[] = []
  for (let index = -5; index <= 5; index++)
    folds.push(
      capsule(
        [index * 0.14, 0.05, 0.3 - Math.abs(index) * 0.03],
        [index * 0.21, -1.6, 0.62 - Math.abs(index) * 0.05],
        0.05,
        0.12,
        { color: index % 2 ? purple : '#5d3678', blend: 0.07 },
      ),
    )
  const torso = [
    ellipsoid(0, -0.8, 0, 0.92, 1.0, 0.52, { color: purple }),
    capsule([0.1, 0.0, -0.05], [0.88, -0.16, -0.02], 0.27, 0.3, { color: purple, isMirrored: true, blend: 0.18 }),
    folds,
    // 높은 깃
    tube(
      [
        [0.12, 0.08, -0.42, 0.13],
        [0.5, 0.45, -0.38, 0.11],
        [0.78, 0.95, -0.26, 0.05],
      ],
      { color: darkPurple, isMirrored: true, blend: 0.12 },
    ),
    tube(
      [
        [0.45, 0.02, -0.2, 0.14],
        [0.7, 0.42, -0.2, 0.09],
        [0.96, 0.7, -0.14, 0.03],
      ],
      { color: darkPurple, isMirrored: true, blend: 0.14 },
    ),
    ellipsoid(0, 0.35, -0.42, 0.5, 0.45, 0.1, { color: darkPurple, blend: 0.12 }),
    capsule([0, 0, 0], [0, 0.5, 0.0], 0.11, 0.1, { color: darkBone, blend: 0.03 }),
    [0.1, 0.24, 0.38].map((y) => torus(0, y, 0, 0.09, 0.05, { color: bone, blend: 0.02 })),
    // 금 어깨장식과 목걸이
    ellipsoid(0.92, -0.02, 0, 0.34, 0.2, 0.36, { color: gold, isMirrored: true, blend: 0.02 }),
    ellipsoid(0.94, 0.08, 0, 0.22, 0.17, 0.24, { color: darkGold, isMirrored: true, blend: 0.02 }),
    capsule([0.96, 0.18, 0], [1.16, 0.52, -0.05], 0.09, 0.012, { color: gold, isMirrored: true, blend: 0.03 }),
    torus(0, -0.12, 0.12, 0.42, 0.055, { color: gold, blend: 0.02, rotation: [0.75, 0, 0] }),
    ellipsoid(0, -0.46, 0.55, 0.15, 0.18, 0.08, { color: gold, blend: 0.03 }),
    ellipsoid(0, -0.46, 0.61, 0.085, 0.11, 0.06, { color: ghostLight, blend: 0.01, glow: 0.75 }),
  ]
  const sculptSleeve = (length: number) => [capsule([0, 0, 0], [0, -length, 0], 0.27, 0.24, { color: purple })]
  const eye = { white: ghostLight, glow: 1 }
  const [upperLength, foreLength] = [0.92, 0.9]
  return assembleFigure(
    {
      neck: [0, 0.74, 0.1],
      jaw: [0, -0.24, 0.04],
      shoulder: [0.92, -0.16, 0],
      arm: [0.92, 0.9],
      eyeAt: [0.2, 0.09, 0.36],
      eyeRadius: 0.075,
      eyes: [eye, eye],
    },
    {
      head: [head, [-0.85, -0.5, -0.85, 0.85, 1.4, 0.8], 0.034],
      jaw: [jaw, [-0.55, -0.45, -0.2, 0.55, 0.25, 0.6], 0.028],
      torso: [torso, [-1.45, -1.75, -0.7, 1.45, 1.1, 0.95], 0.048],
      upper: [sculptSleeve(upperLength), [-0.45, -upperLength - 0.35, -0.45, 0.45, 0.4, 0.45], 0.05],
      fore: [
        [
          capsule([0, 0, 0], [0, -foreLength * 0.6, 0], 0.24, 0.31, { color: purple }),
          ellipsoid(0, -foreLength * 0.78, 0, 0.27, 0.16, 0.27, { ...CARVE, color: darkPurple, blend: 0.04 }),
          torus(0, -foreLength * 0.8, 0, 0.29, 0.045, { color: gold, blend: 0.03 }),
          capsule([0.05, -foreLength * 0.5, 0], [0.04, -foreLength, 0], 0.045, 0.05, { color: bone, blend: 0.02 }),
          capsule([-0.05, -foreLength * 0.5, 0], [-0.04, -foreLength, 0], 0.045, 0.045, { color: bone, blend: 0.02 }),
        ],
        [-0.45, -foreLength - 0.2, -0.45, 0.45, 0.35, 0.45],
        0.036,
      ],
      hand: { skin: bone, nail: darkBone, width: 1.08, isBony: true, ring: gold },
    },
  )
}
