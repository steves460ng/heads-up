/** honest 역할의 인물 '알든 경': 부위마다의 조형. */
import { box, capsule, ellipsoid, torus, tube } from '../../../../stage/sculpt.ts'
import { assembleFigure } from '../../../common/painted/body.ts'

const CARVE = { operation: 'subtract' } as const
const PAINT = { operation: 'paint' } as const

/** 부위마다 관절을 원점으로 따로 빚어 한 인물로 묶는다 */
export function honest() {
  const steel = '#98a4b4'
  const darkSteel = '#667080'
  const dark = '#3b434f'
  const gold = '#d8a640'
  const blue = '#2c55a0'
  const darkBlue = '#1d3a74'
  const cloth = '#e6dfcc'
  const red = '#b3282a'
  const head = [
    ellipsoid(0, 0.16, -0.04, 0.5, 0.6, 0.54, { color: steel }),
    box(0, -0.12, 0.02, 0.46, 0.26, 0.46, 0.2, { color: steel, blend: 0.1 }),
    // 얼굴 가리개: 가운데가 각진 판
    capsule([0, 0.34, 0.5], [0, -0.3, 0.6], 0.09, 0.07, { color: steel, blend: 0.16 }),
    // 눈 틈
    box(0.215, 0.1, 0.55, 0.17, 0.05, 0.24, 0.03, {
      ...CARVE,
      color: '#0c1018',
      isMirrored: true,
      blend: 0.02,
      rotation: [0, 0.25, -0.05],
    }),
    // 숨구멍
    [0, 1, 2].flatMap((row) =>
      [0, 1, 2].map((index) =>
        ellipsoid(0.12 + index * 0.09, -0.13 - row * 0.075, 0.54 - index * 0.05, 0.022, 0.022, 0.08, {
          ...CARVE,
          color: '#10141c',
          isMirrored: true,
          blend: 0.008,
        }),
      ),
    ),
    // 금 십자 띠
    tube(
      [
        [0, 0.76, 0.0, 0.05],
        [0, 0.6, 0.36, 0.05],
        [0, 0.34, 0.585, 0.05],
        [0, -0.3, 0.67, 0.05],
      ],
      { color: gold, blend: 0.015 },
    ),
    tube(
      [
        [0, 0.215, 0.62, 0.045],
        [0.24, 0.215, 0.53, 0.045],
        [0.45, 0.215, 0.32, 0.045],
        [0.52, 0.2, 0, 0.045],
      ],
      { color: gold, isMirrored: true, blend: 0.015 },
    ),
    ellipsoid(0.52, 0.18, 0.0, 0.1, 0.14, 0.14, { color: gold, isMirrored: true, blend: 0.02 }),
    ellipsoid(0.6, 0.18, 0, 0.05, 0.07, 0.07, { color: darkSteel, isMirrored: true, blend: 0.02 }),
    torus(0, -0.32, 0.02, 0.45, 0.05, { color: darkSteel, blend: 0.02 }),
    // 깃털
    capsule([0, 0.72, -0.1], [0, 0.86, -0.16], 0.08, 0.07, { color: gold, blend: 0.02 }),
    [0, 1, 2, 3, 4].map((index) =>
      tube(
        [
          [0, 0.84, -0.14, 0.09],
          [(index - 2) * 0.07, 1.16 - index * 0.02, -0.16 - index * 0.05, 0.13],
          [(index - 2) * 0.12 + 0.06, 1.28 - index * 0.12, -0.42 - index * 0.09, 0.12],
          [(index - 2) * 0.15 + 0.1, 0.98 - index * 0.16, -0.72 - index * 0.05, 0.03],
        ],
        { color: index % 2 ? red : '#d8433a', blend: 0.05 },
      ),
    ),
  ]
  // 턱받이. 말할 때 조금 들린다
  const jaw = [
    ellipsoid(0, -0.12, 0.16, 0.4, 0.17, 0.38, { color: darkSteel }),
    capsule([0, -0.08, 0.5], [0, -0.26, 0.54], 0.07, 0.05, { color: darkSteel, blend: 0.1 }),
    ellipsoid(0, 0.1, 0.1, 0.36, 0.14, 0.34, { ...CARVE, color: '#0c1018', blend: 0.02 }),
    [0.14, 0.27].map((x) =>
      ellipsoid(x, -0.12, 0.5 - x * 0.35, 0.032, 0.032, 0.05, { color: gold, isMirrored: true, blend: 0.01 }),
    ),
  ]
  const torso = [
    ellipsoid(0, -0.62, 0.0, 0.78, 0.8, 0.52, { color: steel }),
    ellipsoid(0, -0.42, 0.24, 0.6, 0.46, 0.36, { color: steel, blend: 0.1 }),
    capsule([0.2, -0.08, 0], [0.84, -0.12, 0], 0.26, 0.28, { color: darkSteel, isMirrored: true, blend: 0.1 }),
    // 겉옷: 흰 바탕에 푸른 십자
    box(0, -0.95, 0.3, 0.42, 0.9, 0.36, 0.14, { color: cloth, blend: 0.03 }),
    box(0, -0.95, 0.5, 0.085, 0.7, 0.4, 0.02, { ...PAINT, color: blue, blend: 0.02 }),
    box(0, -0.66, 0.5, 0.3, 0.085, 0.4, 0.02, { ...PAINT, color: blue, blend: 0.02 }),
    capsule([0.4, -0.12, 0.42], [0.42, -1.6, 0.6], 0.035, 0.035, { color: gold, isMirrored: true, blend: 0.02 }),
    // 목가리개
    capsule([0, 0.0, 0.02], [0, 0.34, 0.04], 0.36, 0.3, { color: darkSteel, blend: 0.03 }),
    torus(0, 0.1, 0.02, 0.37, 0.05, { color: gold, blend: 0.02 }),
    torus(0, 0.26, 0.03, 0.34, 0.04, { color: steel, blend: 0.02 }),
    // 어깨 철갑 세 겹
    [0, 1, 2].map((index) =>
      ellipsoid(0.92 + index * 0.1, 0.02 - index * 0.15, 0, 0.42 - index * 0.03, 0.27, 0.44 - index * 0.03, {
        color: index % 2 ? darkSteel : steel,
        isMirrored: true,
        blend: 0.015,
      }),
    ),
    torus(1.0, -0.02, 0, 0.42, 0.04, { color: gold, isMirrored: true, blend: 0.015, rotation: [0, 0, -0.5] }),
    ellipsoid(0.92, 0.22, 0.22, 0.09, 0.09, 0.09, { color: gold, isMirrored: true, blend: 0.02 }),
    // 망토
    ellipsoid(0, -0.7, -0.45, 0.95, 1.05, 0.16, { color: darkBlue, blend: 0.04 }),
    tube(
      [
        [-0.62, 0.12, 0.3, 0.09],
        [-0.3, 0.0, 0.52, 0.09],
        [0.3, 0.0, 0.52, 0.09],
        [0.62, 0.12, 0.3, 0.09],
      ],
      { color: blue, blend: 0.03 },
    ),
    ellipsoid(0.58, 0.1, 0.36, 0.1, 0.1, 0.07, { color: gold, isMirrored: true, blend: 0.02 }),
  ]
  const eye = { white: '#7ec8ff', glow: 0.95 }
  const [upperLength, foreLength] = [0.92, 0.9]
  return assembleFigure(
    {
      neck: [0, 0.68, 0.08],
      jaw: [0, -0.32, 0.04],
      shoulder: [1.0, -0.16, 0],
      arm: [0.92, 0.9],
      eyeAt: [0.2, 0.1, 0.4],
      eyeRadius: 0.06,
      eyes: [eye, eye],
    },
    {
      head: [head, [-0.8, -0.55, -1.15, 0.8, 1.5, 0.85], 0.035],
      jaw: [jaw, [-0.55, -0.42, -0.35, 0.55, 0.2, 0.7], 0.032],
      torso: [torso, [-1.6, -1.75, -0.75, 1.6, 0.6, 1.0], 0.048],
      upper: [
        [
          capsule([0, 0, 0], [0, -upperLength, 0], 0.23, 0.18, { color: darkSteel }),
          capsule([0, -0.2, 0], [0, -upperLength * 0.72, 0], 0.27, 0.23, { color: steel, blend: 0.02 }),
          ellipsoid(0, -upperLength, 0, 0.24, 0.2, 0.24, { color: steel, blend: 0.02 }),
          ellipsoid(0, -upperLength, 0.14, 0.09, 0.09, 0.14, { color: gold, blend: 0.02 }),
        ],
        [-0.4, -upperLength - 0.35, -0.4, 0.4, 0.35, 0.42],
        0.042,
      ],
      fore: [
        [
          capsule([0, 0, 0], [0, -foreLength, 0], 0.17, 0.13, { color: dark }),
          capsule([0, -foreLength * 0.22, 0], [0, -foreLength * 0.7, 0], 0.22, 0.17, { color: steel, blend: 0.02 }),
          capsule([0, -foreLength * 0.72, 0], [0, -foreLength + 0.04, 0], 0.25, 0.15, { color: steel, blend: 0.02 }),
          torus(0, -foreLength * 0.7, 0, 0.25, 0.035, { color: gold, blend: 0.02 }),
        ],
        [-0.35, -foreLength - 0.22, -0.35, 0.35, 0.3, 0.35],
        0.036,
      ],
      hand: { skin: '#7f8a9a', width: 1.1 },
    },
  )
}
