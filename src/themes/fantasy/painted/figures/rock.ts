/** rock 역할의 인물 '이끼눈': 부위마다의 조형. */
import { box, capsule, ellipsoid, torus, tube } from '../../../../stage/sculpt.ts'
import { assembleFigure } from '../../../common/painted/body.ts'
import type { Eye } from '../../../../stage/types.ts'

const CARVE = { operation: 'subtract' } as const

/** 부위마다 관절을 원점으로 따로 빚어 한 인물로 묶는다 */
export function rock() {
  const stone = '#7d8894'
  const darkStone = '#59636f'
  const lightStone = '#9aa3a8'
  const moss = '#6b8a35'
  const darkMoss = '#4f6a28'
  const horn = '#3f4650'
  const wing = '#6a4f86'
  const darkWing = '#43305c'
  const bone = '#d9d2b8'
  const head = [
    ellipsoid(0, 0.14, -0.04, 0.56, 0.5, 0.52, { color: stone }),
    ellipsoid(0, -0.16, 0.16, 0.54, 0.3, 0.42, { color: stone, blend: 0.12 }),
    ellipsoid(0.38, -0.04, 0.28, 0.19, 0.17, 0.18, { color: lightStone, isMirrored: true, blend: 0.08 }),
    // 두꺼운 눈썹뼈
    capsule([0.04, 0.24, 0.54], [0.5, 0.4, 0.3], 0.13, 0.12, { color: darkStone, isMirrored: true, blend: 0.05 }),
    ellipsoid(0.22, 0.09, 0.5, 0.16, 0.11, 0.16, { ...CARVE, color: '#1a1d24', isMirrored: true, blend: 0.04 }),
    // 납작한 코
    ellipsoid(0, 0.0, 0.58, 0.16, 0.12, 0.13, { color: stone, blend: 0.06 }),
    ellipsoid(0.075, -0.04, 0.67, 0.045, 0.04, 0.07, { ...CARVE, color: '#1a1d24', isMirrored: true, blend: 0.02 }),
    capsule([-0.16, 0.12, 0.62], [0.16, 0.12, 0.62], 0.025, 0.025, { ...CARVE, color: darkStone, blend: 0.03 }),
    // 뿔
    tube(
      [
        [0.34, 0.46, 0.0, 0.17],
        [0.64, 0.74, -0.06, 0.14],
        [0.74, 1.1, 0.02, 0.09],
        [0.6, 1.36, 0.14, 0.015],
      ],
      { color: horn, isMirrored: true, blend: 0.04 },
    ),
    [0, 1, 2].map((index) =>
      torus(0.5 + index * 0.1, 0.6 + index * 0.16, -0.04, 0.145 - index * 0.014, 0.025, {
        color: darkStone,
        isMirrored: true,
        blend: 0.02,
        rotation: [0, 0, -0.8 + index * 0.25],
      }),
    ),
    // 귀
    capsule([0.5, 0.08, -0.06], [0.98, 0.3, -0.22], 0.14, 0.02, { color: stone, isMirrored: true, blend: 0.06 }),
    capsule([0.58, 0.12, 0.03], [0.88, 0.26, -0.1], 0.06, 0.015, {
      ...CARVE,
      color: darkStone,
      isMirrored: true,
      blend: 0.03,
    }),
    capsule([-0.38, -0.26, 0.48], [0.38, -0.26, 0.48], 0.045, 0.045, { ...CARVE, color: '#14161c', blend: 0.03 }),
    // 이끼와 금
    ellipsoid(-0.24, 0.56, 0.12, 0.32, 0.12, 0.34, { color: moss, blend: 0.05 }),
    ellipsoid(0.02, 0.6, -0.06, 0.24, 0.1, 0.28, { color: darkMoss, blend: 0.05 }),
    tube(
      [
        [-0.42, 0.44, 0.34, 0.075],
        [-0.5, 0.22, 0.32, 0.06],
        [-0.52, 0.02, 0.26, 0.03],
      ],
      { color: moss, blend: 0.04 },
    ),
    [
      [0.16, 0.5, 0.46, 0.28, 0.34, 0.47],
      [0.28, 0.34, 0.47, 0.24, 0.24, 0.52],
      [0.42, -0.02, 0.47, 0.36, -0.2, 0.5],
    ].map(([startX, startY, startZ, endX, endY, endZ]) =>
      capsule([startX!, startY!, startZ!], [endX!, endY!, endZ!], 0.016, 0.012, {
        ...CARVE,
        color: '#2a2f38',
        blend: 0.02,
      }),
    ),
  ]
  const jaw = [
    ellipsoid(0, -0.14, 0.22, 0.5, 0.22, 0.4, { color: darkStone }),
    box(0, -0.24, 0.44, 0.24, 0.12, 0.14, 0.06, { color: stone, blend: 0.08 }),
    ellipsoid(0, 0.1, 0.26, 0.36, 0.13, 0.3, { ...CARVE, color: '#14161c', blend: 0.03 }),
    tube(
      [
        [0.27, -0.02, 0.52, 0.085],
        [0.32, 0.16, 0.6, 0.06],
        [0.29, 0.31, 0.6, 0.012],
      ],
      { color: bone, isMirrored: true, blend: 0.015 },
    ),
    [-0.12, 0, 0.12].map((x) => capsule([x, -0.02, 0.52], [x, 0.07, 0.54], 0.045, 0.02, { color: bone, blend: 0.01 })),
    ellipsoid(0.22, -0.28, 0.42, 0.18, 0.09, 0.14, { color: moss, blend: 0.04 }),
  ]
  const wings = [1, -1].map((side) => [
    tube(
      [
        [side * 0.5, -0.1, -0.42, 0.14],
        [side * 1.15, 0.75, -0.62, 0.12],
        [side * 1.62, 1.12, -0.6, 0.06],
      ],
      { color: darkStone, blend: 0.04 },
    ),
    [
      [1.62, 1.12, 2.05, 0.1],
      [1.45, 1.0, 1.72, -0.5],
      [1.25, 0.82, 1.35, -0.95],
    ].map(([startX, startY, endX, endY]) =>
      tube(
        [
          [side * startX!, startY!, -0.6, 0.06],
          [side * (startX! + endX!) * 0.52, (startY! + endY!) * 0.55, -0.66, 0.05],
          [side * endX!, endY!, -0.6, 0.02],
        ],
        { color: darkStone, blend: 0.03 },
      ),
    ),
    [0, 1, 2, 3, 4, 5, 6].map((index) => {
      const ratio = index / 6
      return capsule(
        [side * (0.7 + ratio * 0.9), 0.1 + ratio * 0.95, -0.62],
        [side * (0.95 + ratio * 0.95), -0.75 + ratio * 0.95, -0.62],
        0.13,
        0.09,
        { color: index % 2 ? wing : darkWing, blend: 0.1 },
      )
    }),
    capsule([side * 1.62, 1.12, -0.6], [side * 1.74, 1.42, -0.55], 0.07, 0.012, { color: bone, blend: 0.02 }),
  ])
  const torso = [
    ellipsoid(0, -0.62, 0, 0.98, 0.84, 0.62, { color: stone }),
    ellipsoid(0.4, -0.4, 0.34, 0.46, 0.32, 0.32, { color: lightStone, isMirrored: true, blend: 0.06 }),
    capsule([0.3, 0.06, -0.05], [0.98, -0.08, 0], 0.32, 0.37, { color: stone, isMirrored: true, blend: 0.12 }),
    capsule([0, 0, 0], [0, 0.42, 0.1], 0.36, 0.33, { color: darkStone, blend: 0.12 }),
    [0, 1, 2].map((index) =>
      capsule([0.06, -0.78 - index * 0.24, 0.62], [0.5, -0.74 - index * 0.24, 0.5], 0.03, 0.02, {
        ...CARVE,
        color: darkStone,
        isMirrored: true,
        blend: 0.05,
      }),
    ),
    capsule([0, -0.2, 0.66], [0, -1.4, 0.66], 0.02, 0.02, { ...CARVE, color: darkStone, blend: 0.07 }),
    ellipsoid(-0.86, 0.18, 0.04, 0.46, 0.17, 0.42, { color: moss, blend: 0.06 }),
    tube(
      [
        [-0.75, 0.05, 0.38, 0.13],
        [-0.62, -0.3, 0.6, 0.1],
        [-0.6, -0.6, 0.62, 0.04],
      ],
      { color: moss, blend: 0.07 },
    ),
    ellipsoid(0.7, 0.24, -0.1, 0.32, 0.12, 0.3, { color: darkMoss, blend: 0.06 }),
    // 어깨에 핀 꽃
    [
      [-0.95, 0.38, 0.2],
      [-0.72, 0.36, 0.28],
      [-1.1, 0.3, 0.1],
    ].map(([x, y, z]) => [
      ellipsoid(x!, y!, z!, 0.07, 0.05, 0.07, { color: '#f1e6c8', blend: 0.01 }),
      ellipsoid(x!, y! + 0.03, z! + 0.03, 0.03, 0.03, 0.03, { color: '#e8a52c', blend: 0.01 }),
    ]),
    capsule([0.3, -0.1, 0.62], [0.62, -0.46, 0.64], 0.018, 0.012, { ...CARVE, color: '#2a2f38', blend: 0.02 }),
    capsule([0.62, -0.46, 0.64], [0.5, -0.7, 0.62], 0.014, 0.01, { ...CARVE, color: '#2a2f38', blend: 0.02 }),
    wings,
  ]
  const eye: Eye = { white: '#ff9a2a', iris: '#ffe27a', irisRadius: 0.05, glow: 0.8 }
  const [upperLength, foreLength] = [0.96, 0.94]
  return assembleFigure(
    {
      neck: [0, 0.66, 0.2],
      jaw: [0, -0.2, 0.02],
      shoulder: [1.12, -0.16, 0.02],
      arm: [0.96, 0.94],
      eyeAt: [0.22, 0.08, 0.42],
      eyeRadius: 0.11,
      eyes: [eye, eye],
      lid: darkStone,
    },
    {
      head: [head, [-1.1, -0.55, -0.7, 1.1, 1.5, 0.9], 0.038],
      jaw: [jaw, [-0.62, -0.48, -0.3, 0.62, 0.4, 0.8], 0.034],
      torso: [torso, [-2.2, -1.75, -0.95, 2.2, 1.55, 0.95], 0.052],
      upper: [
        [
          capsule([0, 0, 0], [0, -upperLength, 0], 0.32, 0.24, { color: stone }),
          ellipsoid(-0.05, -0.05, 0.16, 0.24, 0.24, 0.2, { color: moss, blend: 0.06 }),
          capsule([0.1, -upperLength * 0.4, 0.27], [-0.08, -upperLength * 0.7, 0.25], 0.016, 0.012, {
            ...CARVE,
            color: '#2a2f38',
            blend: 0.02,
          }),
        ],
        [-0.48, -upperLength - 0.35, -0.48, 0.48, 0.42, 0.48],
        0.046,
      ],
      fore: [
        [
          capsule([0, 0, 0], [0, -foreLength, 0], 0.25, 0.2, { color: darkStone }),
          ellipsoid(0, -0.1, -0.2, 0.12, 0.16, 0.16, { color: horn, blend: 0.05 }),
          [0.4, 0.62, 0.84].map((ratio) =>
            torus(0, -foreLength * ratio, 0, 0.215, 0.035, { color: stone, blend: 0.05 }),
          ),
        ],
        [-0.42, -foreLength - 0.3, -0.48, 0.42, 0.35, 0.42],
        0.042,
      ],
      hand: { skin: stone, nail: horn, width: 1.32 },
    },
  )
}
