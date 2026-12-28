/** mimic 역할의 인물 '누구게': 부위마다의 조형. */
import { capsule, ellipsoid, move, torus, tube, type Parts } from '../../../../stage/sculpt.ts'
import { assembleFigure } from '../../../common/painted/body.ts'

const PI = Math.PI
const CARVE = { operation: 'subtract' } as const
const PAINT = { operation: 'paint' } as const

/** 부위마다 관절을 원점으로 따로 빚어 한 인물로 묶는다 */
export function mimic() {
  const slime = '#2fae9c'
  const darkSlime = '#1f7f7c'
  const lightSlime = '#7fe0c8'
  const gold = '#e0aa3c'
  const darkGold = '#96661f'
  const hair = '#5a351c'
  const lightHair = '#7a4c28'
  const paintShine = (x: number, y: number, z: number, radius: number) =>
    ellipsoid(x, y, z, radius, radius * 1.3, radius, { ...PAINT, color: '#d6fff0', blend: 0.05, glow: 0.25 })
  const paintBubble = (x: number, y: number, z: number, radius: number) =>
    ellipsoid(x, y, z, radius, radius, radius, { ...PAINT, color: lightSlime, blend: 0.04, glow: 0.12 })
  const head = [
    ellipsoid(0, 0.12, 0, 0.66, 0.58, 0.58, { color: slime }),
    ellipsoid(0, -0.22, 0.02, 0.76, 0.36, 0.62, { color: slime, blend: 0.2 }),
    ellipsoid(-0.24, 0.1, 0.54, 0.2, 0.2, 0.12, { ...CARVE, color: darkSlime, blend: 0.06 }),
    ellipsoid(0.24, 0.1, 0.54, 0.2, 0.2, 0.12, { ...CARVE, color: darkSlime, blend: 0.06 }),
    capsule([-0.24, -0.33, 0.56], [0.24, -0.33, 0.56], 0.04, 0.04, { ...CARVE, color: '#0c3a3c', blend: 0.04 }),
    // 흘러내리는 방울
    tube(
      [
        [0.66, -0.1, 0.12, 0.12],
        [0.74, -0.42, 0.14, 0.11],
        [0.76, -0.6, 0.14, 0.07],
      ],
      { color: slime, blend: 0.1 },
    ),
    tube(
      [
        [-0.6, 0.0, 0.2, 0.12],
        [-0.74, -0.36, 0.22, 0.1],
        [-0.74, -0.52, 0.22, 0.07],
      ],
      { color: slime, blend: 0.1 },
    ),
    ellipsoid(0, -0.4, 0.1, 0.62, 0.12, 0.5, { ...PAINT, color: darkSlime, blend: 0.2 }),
    paintShine(0.36, 0.4, 0.42, 0.07),
    paintShine(0.45, 0.24, 0.42, 0.035),
    paintBubble(-0.44, 0.34, 0.36, 0.05),
    paintBubble(-0.52, 0.16, 0.36, 0.03),
    paintBubble(0.5, -0.12, 0.44, 0.045),
    paintBubble(-0.2, 0.52, 0.38, 0.03),
    // 빌려 온 콧수염
    tube(
      [
        [0, -0.14, 0.7, 0.07],
        [0.16, -0.17, 0.7, 0.095],
        [0.36, -0.12, 0.62, 0.075],
        [0.5, 0.0, 0.54, 0.02],
      ],
      { color: hair, isMirrored: true, blend: 0.03 },
    ),
    capsule([0.08, -0.12, 0.76], [0.34, -0.09, 0.67], 0.025, 0.02, { color: lightHair, isMirrored: true, blend: 0.03 }),
    // 비스듬히 얹은 왕관
    (
      [
        torus(0, 0, 0, 0.27, 0.06, { color: gold, blend: 0.02, scale: [1, 1.3, 1] }),
        [...Array(7).keys()].map((index) => {
          const angle = (index / 7) * PI * 2
          const x = Math.sin(angle) * 0.27
          const z = Math.cos(angle) * 0.27
          return [
            capsule([x, 0.02, z], [x * 1.18, 0.26, z * 1.18], 0.07, 0.015, { color: gold, blend: 0.03 }),
            ellipsoid(x * 1.2, 0.28, z * 1.2, 0.04, 0.04, 0.04, { color: gold, blend: 0.01 }),
            ellipsoid(x * 1.2, 0.02, z * 1.2, 0.035, 0.04, 0.035, {
              color: index % 2 ? '#d4283c' : '#3f86ea',
              blend: 0.01,
              glow: 0.2,
            }),
          ]
        }),
      ] as Parts[]
    ).map((part) => move(part, [0.16, 0.7, 0.02], -0.22)),
    ellipsoid(0.16, 0.64, 0.02, 0.33, 0.09, 0.33, { color: slime, blend: 0.06 }),
    torus(0.15, 0.64, 0.02, 0.3, 0.02, { color: darkGold, blend: 0.02, rotation: [0, 0, -0.22] }),
  ]
  const jaw = [
    ellipsoid(0, -0.12, 0.24, 0.5, 0.19, 0.38, { color: slime }),
    ellipsoid(0, 0.05, 0.36, 0.26, 0.11, 0.26, { ...CARVE, color: '#0c3a3c', blend: 0.05 }),
    ellipsoid(0, -0.04, 0.4, 0.15, 0.05, 0.16, { color: '#e88a9a', blend: 0.04 }),
    paintShine(0.3, -0.12, 0.56, 0.035),
  ]
  const torso = [
    ellipsoid(0, -0.6, 0, 0.9, 0.86, 0.62, { color: slime }),
    ellipsoid(0, -1.35, 0.05, 1.12, 0.55, 0.7, { color: slime, blend: 0.25 }),
    capsule([0, 0, 0], [0, 0.45, 0.06], 0.5, 0.48, { color: slime, blend: 0.2 }),
    capsule([0.3, -0.1, 0], [0.84, -0.2, 0], 0.3, 0.28, { color: slime, isMirrored: true, blend: 0.2 }),
    ellipsoid(0, -1.4, 0.3, 1.2, 0.4, 0.8, { ...PAINT, color: darkSlime, blend: 0.4 }),
    paintShine(0.5, -0.24, 0.5, 0.09),
    paintShine(0.64, -0.46, 0.5, 0.045),
    paintBubble(-0.5, -0.5, 0.52, 0.07),
    paintBubble(-0.34, -0.72, 0.62, 0.045),
    paintBubble(-0.62, -0.8, 0.5, 0.05),
    paintBubble(0.3, -1.1, 0.7, 0.06),
    paintBubble(0.46, -0.94, 0.6, 0.03),
    // 상대를 흉내 낸 나비넥타이
    capsule([0.06, 0.02, 0.6], [0.3, 0.1, 0.56], 0.06, 0.13, { color: '#c22c34', isMirrored: true, blend: 0.02 }),
    ellipsoid(0, 0.03, 0.63, 0.08, 0.08, 0.07, { color: '#8a1a24', blend: 0.01 }),
    // 삼킨 물건들
    torus(-0.14, -0.62, 0.62, 0.13, 0.04, { color: gold, blend: 0.03, rotation: [PI / 2 - 0.2, 0.3, 0] }),
    ellipsoid(0.2, -0.66, 0.62, 0.1, 0.1, 0.06, { color: gold, blend: 0.03 }),
    [
      capsule([0.44, -0.96, 0.6], [0.72, -0.5, 0.52], 0.035, 0.03, { color: '#c8d0d8', blend: 0.03 }),
      capsule([0.36, -0.94, 0.62], [0.56, -1.06, 0.6], 0.035, 0.035, { color: darkGold, blend: 0.03 }),
    ],
  ]
  const [upperLength, foreLength] = [0.84, 0.84]
  return assembleFigure(
    {
      neck: [0, 0.56, 0.1],
      jaw: [0, -0.28, 0.14],
      shoulder: [0.86, -0.2, 0],
      arm: [0.84, 0.84],
      eyeAt: [0.24, 0.12, 0.46],
      eyeRadius: 0.17,
      eyes: [
        { white: '#fffdf0', iris: '#20484a', pupil: 0.05, irisRadius: 0.085 },
        { white: '#ffd94a', iris: '#7a3a0c', pupil: 0.03, irisRadius: 0.055 },
      ],
      lid: darkSlime,
      brow: { color: hair, at: [0.25, 0.36, 0.56], width: 0.14, radius: 0.04 },
    },
    {
      head: [head, [-0.98, -0.75, -0.75, 0.98, 1.15, 0.95], 0.038],
      jaw: [jaw, [-0.62, -0.42, -0.25, 0.62, 0.25, 0.75], 0.034],
      torso: [torso, [-1.4, -1.8, -0.85, 1.4, 0.95, 1.0], 0.05],
      upper: [
        [capsule([0, 0, 0], [0, -upperLength, 0], 0.27, 0.21, { color: slime }), paintBubble(0.06, -0.4, 0.22, 0.045)],
        [-0.4, -upperLength - 0.3, -0.4, 0.4, 0.4, 0.4],
        0.046,
      ],
      fore: [
        [
          capsule([0, 0, 0], [0, -foreLength, 0], 0.21, 0.17, { color: slime }),
          tube(
            [
              [0.12, -0.3, 0.02, 0.1],
              [0.17, -0.52, 0.02, 0.09],
              [0.17, -0.6, 0.02, 0.06],
            ],
            { color: slime, blend: 0.08 },
          ),
          paintShine(-0.06, -0.3, 0.18, 0.04),
        ],
        [-0.38, -foreLength - 0.28, -0.38, 0.38, 0.32, 0.38],
        0.04,
      ],
      hand: { skin: slime, width: 1.12 },
    },
  )
}
