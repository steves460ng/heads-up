/** bluffer 역할의 인물 '방울': 부위마다의 조형. */
import { box, capsule, ellipsoid, torus, tube, type Parts } from '../../../../stage/sculpt.ts'
import { assembleFigure } from '../../../common/painted/body.ts'
import type { Eye } from '../../../../stage/types.ts'

const PI = Math.PI
const CARVE = { operation: 'subtract' } as const
const PAINT = { operation: 'paint' } as const

/** 부위마다 관절을 원점으로 따로 빚어 한 인물로 묶는다 */
export function bluffer() {
  const skin = '#ece0cf'
  const shade = '#cdb8a8'
  const red = '#b8262c'
  const purple = '#56307c'
  const gold = '#e0a83a'
  const darkGold = '#96661f'
  const lip = '#a3151c'
  const sculptBell = (x: number, y: number, z: number, radius = 0.13): Parts => [
    ellipsoid(x, y, z, radius, radius, radius, { color: gold, blend: 0.01 }),
    torus(x, y, z, radius, 0.018, { color: darkGold, blend: 0.01 }),
    capsule([x, y - radius * 0.5, z + radius * 0.75], [x, y - radius * 1.1, z + radius * 0.4], 0.022, 0.022, {
      ...CARVE,
      color: '#2a1608',
      blend: 0.01,
    }),
  ]
  const head = [
    ellipsoid(0, 0.1, -0.02, 0.48, 0.54, 0.48, { color: skin }),
    ellipsoid(0.27, -0.1, 0.26, 0.18, 0.16, 0.17, { color: skin, blend: 0.1, isMirrored: true }),
    ellipsoid(0, -0.2, 0.18, 0.3, 0.2, 0.27, { color: skin, blend: 0.12 }),
    ellipsoid(0.19, 0.1, 0.45, 0.15, 0.15, 0.12, { ...CARVE, color: '#3a2340', isMirrored: true, blend: 0.06 }),
    ellipsoid(0.3, -0.09, 0.4, 0.09, 0.08, 0.1, { ...PAINT, color: '#e88a80', isMirrored: true, blend: 0.08 }),
    // 눈 위아래의 칠
    capsule([0.19, 0.3, 0.42], [0.19, 0.42, 0.36], 0.05, 0.012, {
      ...PAINT,
      color: purple,
      isMirrored: true,
      blend: 0.03,
    }),
    capsule([0.2, -0.06, 0.48], [0.22, -0.2, 0.44], 0.05, 0.01, {
      ...PAINT,
      color: '#2b1a40',
      isMirrored: true,
      blend: 0.02,
    }),
    // 빨간 코
    ellipsoid(0, 0.0, 0.58, 0.13, 0.13, 0.13, { color: '#d6281f', blend: 0.02, glow: 0.1 }),
    // 귀에 걸린 입꼬리
    tube(
      [
        [0, -0.29, 0.5, 0.05],
        [0.2, -0.26, 0.45, 0.055],
        [0.35, -0.13, 0.35, 0.03],
      ],
      { ...CARVE, color: '#2a0c10', isMirrored: true, blend: 0.03 },
    ),
    tube(
      [
        [0, -0.235, 0.5, 0.032],
        [0.2, -0.205, 0.46, 0.032],
        [0.37, -0.08, 0.35, 0.022],
      ],
      { color: lip, isMirrored: true, blend: 0.02 },
    ),
    // 모자
    ellipsoid(0.24, 0.4, -0.08, 0.36, 0.33, 0.5, { color: red, blend: 0.03 }),
    ellipsoid(-0.24, 0.4, -0.08, 0.36, 0.33, 0.5, { color: purple, blend: 0.02 }),
    tube(
      [
        [0.25, 0.5, -0.05, 0.3],
        [0.62, 0.86, -0.06, 0.23],
        [1.02, 0.86, 0, 0.15],
        [1.2, 0.5, 0.05, 0.06],
      ],
      { color: red, blend: 0.1 },
    ),
    tube(
      [
        [-0.25, 0.5, -0.05, 0.3],
        [-0.62, 0.9, -0.06, 0.23],
        [-1.0, 0.98, 0, 0.15],
        [-1.24, 0.68, 0.05, 0.06],
      ],
      { color: purple, blend: 0.1 },
    ),
    tube(
      [
        [0, 0.6, -0.1, 0.28],
        [0.02, 1.02, -0.16, 0.2],
        [0.18, 1.3, -0.1, 0.11],
        [0.36, 1.32, 0.02, 0.05],
      ],
      { color: gold, blend: 0.08 },
    ),
    torus(0, 0.36, -0.03, 0.5, 0.055, { color: gold, blend: 0.02, rotation: [0.16, 0, 0] }),
    [-3, -2, -1, 0, 1, 2, 3].map((index) =>
      capsule(
        [index * 0.14, 0.32 + index * index * 0.004, 0.47 - index * index * 0.028],
        [index * 0.15, 0.2 + index * index * 0.006, 0.5 - index * index * 0.028],
        0.07,
        0.012,
        { color: index % 2 ? red : purple, blend: 0.02 },
      ),
    ),
    sculptBell(1.24, 0.38, 0.06),
    sculptBell(-1.28, 0.56, 0.06),
    sculptBell(0.44, 1.28, 0.06, 0.12),
  ]
  const jaw = [
    ellipsoid(0, -0.12, 0.22, 0.3, 0.16, 0.27, { color: skin }),
    capsule([0, -0.18, 0.4], [0, -0.3, 0.5], 0.09, 0.05, { color: skin, blend: 0.1 }),
    ellipsoid(0, 0.02, 0.3, 0.23, 0.09, 0.22, { ...CARVE, color: '#4a0f16', blend: 0.03 }),
    tube(
      [
        [0, -0.05, 0.5, 0.04],
        [0.17, -0.02, 0.45, 0.04],
        [0.29, 0.06, 0.34, 0.025],
      ],
      { color: lip, isMirrored: true, blend: 0.02 },
    ),
    [-2, -1, 0, 1, 2].map((index) =>
      box(index * 0.07, 0.0, 0.45 - index * index * 0.012, 0.03, 0.045, 0.03, 0.012, { color: '#fff6dd', blend: 0.01 }),
    ),
  ]
  const ruff: Parts[] = []
  for (let layer = 0; layer < 2; layer++)
    for (let index = 0; index < 13; index++) {
      const angle = ((index + layer * 0.5) / 13) * PI * 2
      const x = Math.sin(angle)
      const z = Math.cos(angle)
      const reach = layer ? 0.66 : 0.86
      const outerColor = index % 2 ? red : gold
      ruff.push(
        capsule(
          [x * 0.25, 0.13 + layer * 0.05, z * 0.22],
          [x * reach, 0.0 + layer * 0.14 - (layer ? 0 : 0.1), z * reach * 0.78 + 0.05],
          0.09,
          0.03,
          { color: layer ? '#f1dca6' : outerColor, blend: 0.04 },
        ),
      )
      if (!layer)
        ruff.push(
          ellipsoid(x * (reach + 0.05), -0.13, z * (reach + 0.05) * 0.78 + 0.05, 0.055, 0.055, 0.055, {
            color: gold,
            blend: 0.01,
          }),
        )
    }
  const torso = [
    ellipsoid(0.2, -0.7, 0, 0.44, 0.78, 0.4, { color: red }),
    ellipsoid(-0.2, -0.7, 0, 0.44, 0.78, 0.4, { color: purple, blend: 0.02 }),
    capsule([0.1, -0.1, 0], [0.66, -0.18, 0], 0.22, 0.24, { color: purple, blend: 0.05 }),
    capsule([-0.1, -0.1, 0], [-0.66, -0.18, 0], 0.22, 0.24, { color: red, blend: 0.05 }),
    [0, 1, 2, 3].flatMap((index) => [
      box(0.3, -0.3 - index * 0.32, 0.35, 0.1, 0.1, 0.25, 0.01, {
        ...PAINT,
        color: purple,
        blend: 0.02,
        rotation: [0, 0, PI / 4],
        scale: [1, 1.35, 1],
      }),
      box(-0.3, -0.3 - index * 0.32, 0.35, 0.1, 0.1, 0.25, 0.01, {
        ...PAINT,
        color: red,
        blend: 0.02,
        rotation: [0, 0, PI / 4],
        scale: [1, 1.35, 1],
      }),
    ]),
    [0, 1, 2].map((index) =>
      ellipsoid(0, -0.42 - index * 0.26, 0.42, 0.075, 0.075, 0.075, { color: gold, blend: 0.01 }),
    ),
    capsule([0, 0, 0], [0, 0.45, 0.03], 0.17, 0.16, { color: shade, blend: 0.05 }),
    ruff,
  ]
  const eye: Eye = { white: '#fffaf0', iris: '#3d8a4a', pupil: 0.045, irisRadius: 0.075 }
  const [upperLength, foreLength] = [0.88, 0.86]
  const sculptPuff = (color: string, stripeColor: string, x: number) => [
    ellipsoid(x, -0.12, 0, 0.27, 0.3, 0.27, { color, blend: 0.06 }),
    [-1, 0, 1].map((index) =>
      capsule([x + index * 0.13, 0.05, 0.24], [x + index * 0.15, -0.32, 0.22], 0.04, 0.03, {
        ...PAINT,
        color: stripeColor,
        blend: 0.03,
      }),
    ),
  ]
  return assembleFigure(
    {
      neck: [0, 0.66, 0.1],
      jaw: [0, -0.24, 0.06],
      shoulder: [0.74, -0.16, 0],
      arm: [0.88, 0.86],
      eyeAt: [0.19, 0.1, 0.36],
      eyeRadius: 0.13,
      eyes: [eye, eye],
      lid: '#8a6fb0',
      brow: { color: '#3a1f4c', at: [0.2, 0.31, 0.47], width: 0.12, radius: 0.028 },
    },
    {
      head: [head, [-1.5, -0.55, -0.75, 1.45, 1.55, 0.8], 0.036],
      jaw: [jaw, [-0.5, -0.45, -0.2, 0.5, 0.2, 0.65], 0.028],
      torso: [torso, [-1.05, -1.6, -0.85, 1.05, 0.65, 0.9], 0.042],
      upper: [
        [capsule([0, 0, 0], [0, -upperLength, 0], 0.18, 0.14, { color: purple }), sculptPuff(gold, red, 0)],
        [-0.4, -upperLength - 0.25, -0.4, 0.4, 0.35, 0.4],
        0.04,
      ],
      fore: [
        [
          capsule([0, 0, 0], [0, -foreLength, 0], 0.14, 0.12, { color: red }),
          [0.3, 0.55].map((ratio) => torus(0, -foreLength * ratio, 0, 0.13, 0.03, { color: purple, blend: 0.02 })),
          torus(0, -foreLength + 0.1, 0, 0.17, 0.07, { color: '#f1dca6', blend: 0.03 }),
          [0, 1, 2, 3, 4].map((index) =>
            ellipsoid(
              Math.sin(index * 1.257) * 0.23,
              -foreLength + 0.1,
              Math.cos(index * 1.257) * 0.23,
              0.045,
              0.045,
              0.045,
              { color: gold, blend: 0.01 },
            ),
          ),
        ],
        [-0.35, -foreLength - 0.2, -0.35, 0.35, 0.25, 0.35],
        0.034,
      ],
      hand: { skin: '#f4ece0', width: 0.92 },
    },
  )
}
