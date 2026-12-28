/** ambusher 역할의 인물 '모르텐 백작': 부위마다의 조형. */
import { capsule, ellipsoid, tube } from '../../../../stage/sculpt.ts'
import { assembleFigure } from '../../../common/painted/body.ts'
import type { Eye } from '../../../../stage/types.ts'

const CARVE = { operation: 'subtract' } as const

/** 부위마다 관절을 원점으로 따로 빚어 한 인물로 묶는다 */
export function ambusher() {
  const skin = '#d3c6dc'
  const shade = '#a491b8'
  const hair = '#17121c'
  const hairLight = '#2c2436'
  const red = '#a01622'
  const darkRed = '#6a0c18'
  const black = '#1d1724'
  const charcoal = '#342a3e'
  const gold = '#d6a540'
  const linen = '#efe6e0'
  const head = [
    ellipsoid(0, 0.16, -0.05, 0.45, 0.56, 0.5, { color: skin }),
    ellipsoid(0, -0.16, 0.12, 0.32, 0.3, 0.32, { color: skin, blend: 0.12 }),
    ellipsoid(0.27, -0.02, 0.26, 0.13, 0.12, 0.14, { color: skin, isMirrored: true, blend: 0.08 }),
    ellipsoid(0.3, -0.2, 0.26, 0.1, 0.14, 0.12, { ...CARVE, color: shade, isMirrored: true, blend: 0.1 }),
    capsule([0.07, 0.21, 0.44], [0.34, 0.28, 0.32], 0.07, 0.06, { color: skin, isMirrored: true, blend: 0.07 }),
    ellipsoid(0.18, 0.1, 0.46, 0.14, 0.1, 0.13, { ...CARVE, color: '#5a3a5e', isMirrored: true, blend: 0.05 }),
    // 길고 곧은 코
    tube(
      [
        [0, 0.18, 0.44, 0.055],
        [0, 0.02, 0.57, 0.065],
        [0, -0.07, 0.6, 0.06],
      ],
      { color: skin, blend: 0.06 },
    ),
    ellipsoid(0.06, -0.07, 0.54, 0.05, 0.04, 0.06, { color: skin, isMirrored: true, blend: 0.03 }),
    capsule([-0.17, -0.235, 0.43], [0.17, -0.235, 0.43], 0.028, 0.028, { ...CARVE, color: '#3a0c18', blend: 0.02 }),
    capsule([-0.15, -0.205, 0.455], [0.15, -0.205, 0.455], 0.026, 0.026, { color: '#8c3a50', blend: 0.02 }),
    capsule([0.1, -0.21, 0.445], [0.105, -0.34, 0.455], 0.03, 0.006, {
      color: '#fffbee',
      isMirrored: true,
      blend: 0.008,
    }),
    // 뾰족한 귀
    capsule([0.42, 0.06, -0.04], [0.68, 0.4, -0.16], 0.1, 0.015, { color: skin, isMirrored: true, blend: 0.05 }),
    capsule([0.47, 0.12, 0.02], [0.62, 0.34, -0.08], 0.045, 0.01, {
      ...CARVE,
      color: shade,
      isMirrored: true,
      blend: 0.02,
    }),
    // 뒤로 넘긴 머리
    ellipsoid(0, 0.42, -0.16, 0.5, 0.42, 0.5, { color: hair, blend: 0.03 }),
    capsule([0, 0.62, 0.22], [0, 0.4, 0.42], 0.12, 0.03, { color: hair, blend: 0.04 }),
    [-3, -2, -1, 0, 1, 2, 3].map((index) =>
      tube(
        [
          [index * 0.1, 0.6 - Math.abs(index) * 0.05, 0.28 - Math.abs(index) * 0.03, 0.045],
          [index * 0.13, 0.84 - Math.abs(index) * 0.05, -0.1, 0.06],
          [index * 0.13, 0.6, -0.55, 0.05],
        ],
        { color: index % 2 ? hair : hairLight, blend: 0.03 },
      ),
    ),
    capsule([0.43, 0.3, 0.1], [0.42, -0.02, 0.14], 0.07, 0.02, { color: hair, isMirrored: true, blend: 0.03 }),
  ]
  const jaw = [
    ellipsoid(0, -0.12, 0.2, 0.25, 0.14, 0.24, { color: skin }),
    capsule([0, -0.16, 0.32], [0, -0.27, 0.42], 0.09, 0.06, { color: skin, blend: 0.08 }),
    ellipsoid(0, 0.02, 0.24, 0.17, 0.08, 0.17, { ...CARVE, color: '#3a0c18', blend: 0.03 }),
    capsule([-0.12, -0.03, 0.42], [0.12, -0.03, 0.42], 0.03, 0.03, { color: '#8c3a50', blend: 0.02 }),
    capsule([0, -0.29, 0.44], [0, -0.4, 0.45], 0.05, 0.01, { color: hair, blend: 0.02 }),
  ]
  const collar = [1, -1].map((side) => [
    tube(
      [
        [side * 0.2, -0.06, 0.12, 0.1],
        [side * 0.5, 0.3, 0.02, 0.09],
        [side * 0.82, 0.82, -0.16, 0.04],
      ],
      { color: black, blend: 0.14 },
    ),
    tube(
      [
        [side * 0.36, 0.0, -0.2, 0.12],
        [side * 0.64, 0.42, -0.26, 0.09],
        [side * 0.76, 0.92, -0.3, 0.04],
      ],
      { color: black, blend: 0.16 },
    ),
    tube(
      [
        [side * 0.22, 0.0, 0.16, 0.06],
        [side * 0.46, 0.32, 0.08, 0.07],
        [side * 0.72, 0.72, -0.08, 0.03],
      ],
      { color: red, blend: 0.1 },
    ),
  ])
  const torso = [
    ellipsoid(0, -0.72, 0, 0.66, 0.85, 0.42, { color: black }),
    capsule([0.1, -0.1, 0], [0.74, -0.18, 0], 0.22, 0.24, { color: charcoal, isMirrored: true, blend: 0.12 }),
    capsule([0, 0, 0], [0, 0.45, 0.04], 0.16, 0.15, { color: shade, blend: 0.05 }),
    // 붉은 조끼와 단추
    ellipsoid(0, -0.8, 0.14, 0.4, 0.8, 0.36, { color: darkRed, blend: 0.02 }),
    [0, 1, 2, 3].map((index) =>
      ellipsoid(0.1, -0.62 - index * 0.22, 0.48, 0.04, 0.04, 0.04, { color: gold, isMirrored: true, blend: 0.01 }),
    ),
    capsule([0, -0.4, 0.5], [0, -1.6, 0.48], 0.012, 0.012, { ...CARVE, color: '#2c040a', blend: 0.02 }),
    tube(
      [
        [0.2, -0.05, 0.36, 0.09],
        [0.34, -0.5, 0.42, 0.1],
        [0.3, -1.1, 0.42, 0.08],
        [0.36, -1.6, 0.4, 0.1],
      ],
      { color: black, isMirrored: true, blend: 0.03 },
    ),
    // 겹겹의 목장식
    [0, 1, 2, 3].map((index) =>
      ellipsoid(0, 0.06 - index * 0.14, 0.32 + index * 0.05, 0.13 + index * 0.03, 0.1, 0.1, {
        color: linen,
        blend: 0.03,
      }),
    ),
    ellipsoid(0, 0.08, 0.42, 0.085, 0.1, 0.06, { color: gold, blend: 0.02 }),
    ellipsoid(0, 0.08, 0.46, 0.055, 0.07, 0.05, { color: '#e01c30', blend: 0.01, glow: 0.35 }),
    // 망토
    ellipsoid(0, -0.7, -0.36, 1.0, 1.1, 0.2, { color: darkRed, blend: 0.05 }),
    [1, -1].map((side) =>
      tube(
        [
          [side * 0.4, 0.06, 0.05, 0.13],
          [side * 0.86, -0.1, 0.12, 0.2],
          [side * 1.0, -0.9, 0.05, 0.18],
          [side * 1.02, -1.6, 0.05, 0.2],
        ],
        { color: black, blend: 0.08 },
      ),
    ),
    collar,
    tube(
      [
        [-0.36, -0.12, 0.36, 0.03],
        [-0.16, -0.3, 0.5, 0.03],
        [0.16, -0.3, 0.5, 0.03],
        [0.36, -0.12, 0.36, 0.03],
      ],
      { color: gold, blend: 0.01 },
    ),
  ]
  const eye: Eye = { white: '#f0d8d8', iris: '#e0141c', pupil: 0.026, irisRadius: 0.07 }
  const [upperLength, foreLength] = [0.92, 0.92]
  return assembleFigure(
    {
      neck: [0, 0.7, 0.08],
      jaw: [0, -0.22, 0.04],
      shoulder: [0.82, -0.16, 0],
      arm: [0.92, 0.92],
      eyeAt: [0.18, 0.1, 0.36],
      eyeRadius: 0.105,
      eyes: [eye, eye],
      lid: shade,
      brow: { color: hair, at: [0.19, 0.25, 0.46], width: 0.13, radius: 0.03 },
    },
    {
      head: [head, [-0.8, -0.55, -0.8, 0.8, 1.05, 0.75], 0.033],
      jaw: [jaw, [-0.4, -0.52, -0.15, 0.4, 0.2, 0.6], 0.026],
      torso: [torso, [-1.35, -1.8, -0.7, 1.35, 1.1, 0.8], 0.044],
      upper: [
        [capsule([0, 0, 0], [0, -upperLength, 0], 0.22, 0.16, { color: charcoal })],
        [-0.35, -upperLength - 0.25, -0.35, 0.35, 0.32, 0.35],
        0.04,
      ],
      fore: [
        [
          capsule([0, 0, 0], [0, -foreLength, 0], 0.155, 0.1, { color: charcoal }),
          capsule([0, -foreLength * 0.62, 0], [0, -foreLength * 0.86, 0], 0.17, 0.19, { color: red, blend: 0.02 }),
          [0, 1, 2, 3, 4, 5].map((index) =>
            ellipsoid(
              Math.sin(index * 1.05) * 0.13,
              -foreLength * 0.93,
              Math.cos(index * 1.05) * 0.13,
              0.08,
              0.09,
              0.08,
              { color: linen, blend: 0.03 },
            ),
          ),
          ellipsoid(0, -foreLength * 0.74, 0.19, 0.035, 0.035, 0.035, { color: gold, blend: 0.01 }),
        ],
        [-0.35, -foreLength - 0.22, -0.35, 0.35, 0.28, 0.35],
        0.034,
      ],
      hand: { skin, nail: '#4a1424', width: 0.98, ring: gold },
    },
  )
}
