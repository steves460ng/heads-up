/** charger 역할의 인물 '쿠르그': 부위마다의 조형. */
import { box, capsule, ellipsoid, torus, tube, type Parts } from '../../../../stage/sculpt.ts'
import { assembleFigure } from '../../../common/painted/body.ts'
import type { Eye } from '../../../../stage/types.ts'

const PI = Math.PI
const CARVE = { operation: 'subtract' } as const
const PAINT = { operation: 'paint' } as const

/** 부위마다 관절을 원점으로 따로 빚어 한 인물로 묶는다 */
export function charger() {
  const skin = '#4f7a44'
  const darkSkin = '#365c34'
  const lip = '#6b7f4c'
  const iron = '#6f7480'
  const darkIron = '#444a56'
  const bone = '#e6d9ae'
  const fur = '#5a3b28'
  const lightFur = '#7b5437'
  const red = '#a8281f'
  const gold = '#d6a23a'
  const head = [
    ellipsoid(0, 0.2, -0.08, 0.56, 0.54, 0.55, { color: skin }),
    ellipsoid(0, -0.16, 0.12, 0.6, 0.36, 0.46, { color: skin, blend: 0.16 }),
    ellipsoid(0.4, -0.02, 0.24, 0.2, 0.2, 0.2, { color: skin, isMirrored: true, blend: 0.12 }),
    // 눈두덩
    capsule([0.06, 0.24, 0.5], [0.46, 0.33, 0.34], 0.125, 0.11, { color: darkSkin, isMirrored: true, blend: 0.09 }),
    ellipsoid(0.22, 0.09, 0.5, 0.17, 0.12, 0.15, { ...CARVE, color: '#1c2f1c', isMirrored: true, blend: 0.05 }),
    // 코
    ellipsoid(0, 0.0, 0.56, 0.15, 0.13, 0.17, { color: skin, blend: 0.09 }),
    ellipsoid(0.12, -0.05, 0.57, 0.1, 0.08, 0.1, { color: skin, isMirrored: true, blend: 0.05 }),
    ellipsoid(0.09, -0.08, 0.68, 0.045, 0.035, 0.06, { ...CARVE, color: '#1a2a18', isMirrored: true, blend: 0.03 }),
    torus(0, -0.15, 0.68, 0.085, 0.024, { color: gold, blend: 0.01, rotation: [PI / 2, 0, 0] }),
    // 귀
    capsule([0.5, 0.12, -0.04], [0.92, 0.36, -0.2], 0.15, 0.03, {
      color: skin,
      isMirrored: true,
      blend: 0.08,
      scale: [1, 1, 0.8],
    }),
    capsule([0.6, 0.16, 0.05], [0.84, 0.3, -0.08], 0.07, 0.02, {
      ...CARVE,
      color: '#7d4a38',
      isMirrored: true,
      blend: 0.04,
    }),
    torus(0.66, 0.0, -0.02, 0.09, 0.026, { color: gold, isMirrored: true, blend: 0.01, rotation: [PI / 2, 0.5, 0] }),
    capsule([-0.34, -0.26, 0.5], [0.34, -0.26, 0.5], 0.045, 0.045, { ...CARVE, color: '#2a100e', blend: 0.05 }),
    // 흉터
    capsule([-0.33, 0.52, 0.42], [-0.27, -0.12, 0.52], 0.022, 0.02, { ...CARVE, color: '#b06a55', blend: 0.04 }),
    // 얼굴 칠
    box(0, 0.42, 0.5, 0.05, 0.22, 0.3, 0.02, { ...PAINT, color: red, blend: 0.03 }),
    capsule([0.28, -0.1, 0.55], [0.48, -0.02, 0.4], 0.035, 0.03, {
      ...PAINT,
      color: red,
      blend: 0.03,
      isMirrored: true,
    }),
    capsule([0.26, -0.18, 0.55], [0.46, -0.11, 0.4], 0.03, 0.03, {
      ...PAINT,
      color: red,
      blend: 0.03,
      isMirrored: true,
    }),
    // 상투
    torus(0, 0.76, -0.14, 0.13, 0.065, { color: red, blend: 0.02, rotation: [-0.25, 0, 0] }),
    tube(
      [
        [0, 0.7, -0.12, 0.14],
        [0, 0.95, -0.2, 0.15],
        [0.05, 1.14, -0.34, 0.14],
        [0.1, 1.1, -0.6, 0.09],
        [0.12, 0.86, -0.76, 0.02],
      ],
      { color: '#1d1512', blend: 0.06 },
    ),
  ]
  const jaw = [
    ellipsoid(0, -0.14, 0.24, 0.5, 0.24, 0.4, { color: skin }),
    ellipsoid(0, -0.26, 0.5, 0.24, 0.14, 0.16, { color: skin, blend: 0.1 }),
    capsule([-0.36, -0.0, 0.46], [0.36, -0.0, 0.46], 0.07, 0.07, { color: lip, blend: 0.05 }),
    ellipsoid(0, 0.09, 0.26, 0.34, 0.12, 0.3, { ...CARVE, color: '#3c1310', blend: 0.05 }),
    tube(
      [
        [0.31, -0.03, 0.54, 0.1],
        [0.37, 0.18, 0.62, 0.075],
        [0.36, 0.38, 0.6, 0.015],
      ],
      { color: bone, isMirrored: true, blend: 0.02 },
    ),
    [-0.15, 0, 0.15].map((x) => capsule([x, 0, 0.51], [x, 0.09, 0.53], 0.05, 0.03, { color: bone, blend: 0.01 })),
    torus(0.33, 0.06, 0.57, 0.105, 0.025, { color: gold, blend: 0.01, rotation: [0.2, 0, -0.2] }),
  ]
  const tufts: Parts[] = []
  for (let index = 0; index < 19; index++) {
    const angle = (index / 19) * PI * 2
    const x = Math.sin(angle)
    const z = Math.cos(angle)
    tufts.push(
      capsule([x * 0.62, 0.3, z * 0.42 + 0.02], [x * 1.12, -0.02 - (index % 3) * 0.09, z * 0.74 + 0.1], 0.19, 0.03, {
        color: index % 2 ? fur : lightFur,
        blend: 0.05,
      }),
    )
  }
  const torso = [
    ellipsoid(0, -0.6, -0.02, 1.02, 0.82, 0.6, { color: skin }),
    ellipsoid(0.44, -0.42, 0.34, 0.5, 0.33, 0.32, { color: skin, isMirrored: true, blend: 0.07 }),
    capsule([0, -0.2, 0.62], [0, -0.75, 0.62], 0.02, 0.02, { ...CARVE, color: darkSkin, blend: 0.09 }),
    ellipsoid(0, -1.15, 0.1, 0.8, 0.5, 0.6, { color: skin, blend: 0.12 }),
    capsule([0, 0, 0], [0, 0.45, 0.1], 0.36, 0.34, { color: darkSkin, blend: 0.15 }),
    capsule([0.3, 0.1, -0.05], [1.02, -0.06, 0], 0.32, 0.38, { color: skin, isMirrored: true, blend: 0.15 }),
    // 가죽 멜빵과 고리
    [1, -1].map((side) =>
      tube(
        [
          [side * 0.95, 0.0, 0.42, 0.1],
          [side * 0.5, -0.42, 0.68, 0.1],
          [0, -0.78, 0.66, 0.1],
        ],
        { color: '#432616', blend: 0.02 },
      ),
    ),
    tube(
      [
        [0, -0.78, 0.66, 0.1],
        [0, -1.6, 0.72, 0.1],
      ],
      { color: '#432616', blend: 0.02 },
    ),
    torus(0, -0.78, 0.76, 0.15, 0.045, { color: iron, blend: 0.01, rotation: [PI / 2, 0, 0] }),
    [1, -1].flatMap((side) =>
      [0.3, 0.75].map((ratio) =>
        ellipsoid(side * (0.95 - 0.95 * ratio), -0.78 * ratio, 0.6 + 0.17 * Math.sin(ratio * 2.6), 0.055, 0.055, 0.05, {
          color: gold,
          blend: 0.01,
        }),
      ),
    ),
    capsule([-0.85, -1.32, 0.35], [0.85, -1.32, 0.35], 0.3, 0.3, { color: '#5b3520', blend: 0.02 }),
    // 칠
    [0, 1, 2].map((index) =>
      capsule([0.52, -0.42 - index * 0.12, 0.8], [0.84, -0.34 - index * 0.12, 0.5], 0.04, 0.03, {
        ...PAINT,
        color: red,
        blend: 0.03,
      }),
    ),
    tufts,
    // 이빨 목걸이
    [-3, -2, -1, 0, 1, 2, 3].map((index) =>
      capsule(
        [index * 0.13, -0.12 + index * index * 0.014, 0.86 - index * index * 0.014],
        [index * 0.14, -0.38 + index * index * 0.016, 0.9 - index * index * 0.014],
        0.055,
        0.012,
        { color: bone, blend: 0.01 },
      ),
    ),
    // 어깨 철갑(한쪽)
    ellipsoid(-1.2, 0.1, 0, 0.52, 0.42, 0.54, { color: iron, blend: 0.02 }),
    torus(-1.22, -0.06, 0, 0.51, 0.055, { color: darkIron, blend: 0.02, rotation: [0, 0, 0.35] }),
    (
      [
        [-1.5, 0.34, 0.12],
        [-1.2, 0.48, 0.05],
        [-1.28, 0.26, 0.46],
      ] as const
    ).map((tip) =>
      capsule(tip, [tip[0] * 1.24 + 0.09, tip[1] * 1.8 + 0.06, tip[2] * 1.7], 0.11, 0.012, {
        color: bone,
        blend: 0.015,
      }),
    ),
  ]
  const eye: Eye = { white: '#ffd34a', iris: '#8a1c0c', pupil: 0.04, irisRadius: 0.062 }
  const [upperLength, foreLength] = [0.98, 0.95]
  return assembleFigure(
    {
      neck: [0, 0.68, 0.22],
      jaw: [0, -0.2, 0.02],
      shoulder: [1.18, -0.14, 0.02],
      arm: [0.98, 0.95],
      eyeAt: [0.22, 0.09, 0.43],
      eyeRadius: 0.13,
      eyes: [eye, eye],
      lid: darkSkin,
      brow: { color: '#1b2618', at: [0.27, 0.27, 0.56], width: 0.19, radius: 0.055 },
    },
    {
      head: [head, [-1.05, -0.65, -0.95, 1.05, 1.4, 0.95], 0.038],
      jaw: [jaw, [-0.65, -0.55, -0.3, 0.65, 0.5, 0.85], 0.034],
      torso: [torso, [-2.0, -1.75, -0.85, 1.55, 1.05, 1.1], 0.05],
      upper: [
        [
          capsule([0, 0, 0], [0, -upperLength, 0], 0.32, 0.23, { color: skin }),
          ellipsoid(0, -upperLength * 0.5, 0.1, 0.27, 0.32, 0.25, { color: skin, blend: 0.1 }),
          torus(0, -upperLength * 0.72, 0, 0.29, 0.05, { color: red, blend: 0.02 }),
        ],
        [-0.45, -upperLength - 0.35, -0.45, 0.45, 0.4, 0.45],
        0.048,
      ],
      fore: [
        [
          capsule([0, 0, 0], [0, -foreLength, 0], 0.24, 0.17, { color: skin }),
          capsule([0, -foreLength * 0.38, 0], [0, -foreLength + 0.08, 0], 0.25, 0.215, { color: iron, blend: 0.02 }),
          [0.36, 0.88].map((ratio) => torus(0, -foreLength * ratio, 0, 0.22, 0.045, { color: darkIron, blend: 0.02 })),
          [0.5, 0.72].flatMap((ratio) =>
            [0, 1, 2, 3].map((index) =>
              ellipsoid(
                Math.sin(index * 1.57 + 0.6) * 0.24,
                -foreLength * ratio,
                Math.cos(index * 1.57 + 0.6) * 0.24,
                0.045,
                0.045,
                0.045,
                { color: gold, blend: 0.01 },
              ),
            ),
          ),
        ],
        [-0.4, -foreLength - 0.3, -0.4, 0.4, 0.35, 0.4],
        0.042,
      ],
      hand: { skin, nail: '#2c2a20', width: 1.38, ring: gold },
    },
  )
}
