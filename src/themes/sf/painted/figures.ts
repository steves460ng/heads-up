/** 정거장에 모인 열 명 */
import type { OpponentId } from '../../../core/config.ts'
import { box, capsule, ellipsoid, torus, tube, type Parts } from '../../../stage/sculpt.ts'
import type { Figure } from '../../../stage/types.ts'
import {
  buildFigure,
  sculptChin,
  sculptFace,
  sculptLimb,
  repeat,
  PI,
  PAINT,
  arrangeInRing,
  CARVE,
  sculptTrunk,
  type Skin,
} from '../../common/painted/clay.ts'

const DARK = '#1a1e28'
const STEEL = '#8b95a5'
const IRON = '#4d5563'
const GOLD = '#dcae45'
/** 관절마다 고리를 끼운 기계 팔 */
const sculptPiston = (length: number, radius: number, color: string, joint: string): Parts[] => [
  sculptLimb(length, radius * 0.72, radius * 0.6, IRON),
  capsule([0, -0.14, 0], [0, -length * 0.7, 0], radius, radius * 0.86, { color, blend: 0.02 }),
  ellipsoid(0, -length, 0, radius * 1.02, radius * 0.92, radius * 1.02, { color: joint, blend: 0.02 }),
  torus(0, -length * 0.74, 0, radius * 0.9, 0.03, { color: joint, blend: 0.01 }),
]

/** 삐빅-3: 청소 로봇. 솔이 콧수염처럼 달렸다 */
function coward() {
  const white = '#dfe4ea'
  const gray = '#9aa5b6'
  const teal = '#2f9c94'
  const cyan = '#5ff0ff'
  const yellow = '#e6c044'
  return buildFigure({
    neck: [0, 0.6, 0.1],
    jaw: [0, -0.2, 0.06],
    shoulder: [0.76, -0.16, 0],
    arm: [0.86, 0.84],
    eyeAt: [0.2, 0.12, 0.44],
    eyeRadius: 0.105,
    eyes: { white: cyan, glow: 1 },
    lid: '#14323c',
    head: [
      box(0, 0.16, 0, 0.6, 0.48, 0.5, 0.24, { color: white }),
      box(0, 0.13, 0.5, 0.47, 0.26, 0.09, 0.08, { color: gray, blend: 0.02 }),
      box(0, 0.13, 0.6, 0.41, 0.2, 0.09, 0.07, { ...CARVE, color: '#0d2c38', blend: 0.02 }),
      ellipsoid(0.64, 0.12, 0, 0.12, 0.2, 0.2, { color: gray, isMirrored: true, blend: 0.02 }),
      torus(0.7, 0.12, 0, 0.13, 0.035, { color: teal, isMirrored: true, blend: 0.01, rotation: [0, 0, PI / 2] }),
      // 안테나
      capsule([0, 0.6, 0], [0, 1.02, -0.04], 0.045, 0.035, { color: IRON, blend: 0.03 }),
      ellipsoid(0, 1.1, -0.04, 0.12, 0.12, 0.12, { color: '#e8353a', blend: 0.01, glow: 0.55 }),
      torus(0, 0.64, 0, 0.13, 0.04, { color: gray, blend: 0.02 }),
      box(0.36, 0.5, 0.42, 0.09, 0.035, 0.08, 0.02, { color: '#6af07a', blend: 0.01, glow: 0.6 }),
      capsule([-0.5, 0.42, 0.36], [-0.54, 0.02, 0.38], 0.03, 0.03, { ...PAINT, color: '#ffffff', blend: 0.03 }),
      // 얼룩
      ellipsoid(-0.34, 0.5, 0.36, 0.1, 0.06, 0.1, { ...PAINT, color: '#a58a62', blend: 0.05 }),
    ],
    chin: [
      box(0, -0.12, 0.26, 0.38, 0.1, 0.3, 0.08, { color: teal }),
      repeat(9, (index) =>
        capsule(
          [(index - 4) * 0.085, -0.16, 0.5 - Math.abs(index - 4) * 0.012],
          [(index - 4) * 0.1, -0.42 - (index % 2) * 0.05, 0.6 - Math.abs(index - 4) * 0.015],
          0.046,
          0.03,
          { color: index % 2 ? '#c89a2c' : yellow, blend: 0.012 },
        ),
      ),
    ],
    torso: [
      ellipsoid(0, -0.62, 0, 0.66, 0.74, 0.5, { color: white }),
      ellipsoid(0, -1.4, 0.02, 0.6, 0.45, 0.46, { color: gray, blend: 0.03 }),
      repeat(3, (index) =>
        torus(0, 0.02 + index * 0.14, 0.03, 0.2, 0.07, { color: index % 2 ? IRON : gray, blend: 0.02 }),
      ),
      capsule([0.3, -0.16, 0], [0.72, -0.18, 0], 0.18, 0.2, { color: gray, isMirrored: true, blend: 0.04 }),
      torus(0, -1.02, 0.02, 0.6, 0.06, { color: teal, blend: 0.02, scale: [1, 1, 0.8] }),
      ellipsoid(0, -0.55, 0.42, 0.24, 0.24, 0.12, { color: teal, blend: 0.02 }),
      ellipsoid(0, -0.55, 0.52, 0.16, 0.16, 0.06, { color: '#0d2c38', blend: 0.01 }),
      ellipsoid(0.04, -0.52, 0.56, 0.05, 0.05, 0.04, { color: cyan, blend: 0.01, glow: 0.8 }),
      // 등에 멘 물통과 걸레 자루
      box(0, -0.5, -0.56, 0.5, 0.6, 0.18, 0.12, { color: '#3a7ab8', blend: 0.02 }),
      capsule([0.5, -1.2, -0.42], [0.92, 0.85, -0.5], 0.045, 0.045, { color: '#b98a4c', blend: 0.01 }),
      repeat(5, (index) =>
        tube(
          [
            [0.92, 0.84, -0.5, 0.07],
            [0.92 + (index - 2) * 0.13, 0.95, -0.44, 0.07],
            [0.94 + (index - 2) * 0.17, 0.66, -0.4, 0.04],
          ],
          { color: '#cfd8dc', blend: 0.03 },
        ),
      ),
    ],
    upper: (length) => [
      sculptLimb(length, 0.09, 0.09, IRON),
      repeat(6, (index) =>
        torus(0, (-length * (index + 0.5)) / 6, 0, 0.12, 0.05, { color: index % 2 ? gray : white, blend: 0.02 }),
      ),
    ],
    fore: (length) => [
      sculptLimb(length, 0.1, 0.1, IRON),
      repeat(4, (index) =>
        torus(0, (-length * (index + 0.4)) / 7, 0, 0.12, 0.05, { color: index % 2 ? white : gray, blend: 0.02 }),
      ),
      capsule([0, -length * 0.62, 0], [0, -length * 0.9, 0], 0.2, 0.16, { color: teal, blend: 0.02 }),
      torus(0, -length * 0.6, 0, 0.2, 0.045, { color: '#246f6a', blend: 0.02 }),
    ],
    hand: { skin: teal, width: 1.02 },
  })
}
/** 잭 노바: 고글을 이마에 올린 밀수꾼 */
function bluffer() {
  const look: Skin = { skin: '#d29567', shade: '#9a5c3a', lips: '#a85a44', teeth: '#f4ead0' }
  const hair = '#4a2814'
  const darkHair = '#6b3d1e'
  const coat = '#7a4a24'
  const darkCoat = '#53301a'
  const fur = '#d8c49c'
  return buildFigure({
    shoulder: [0.84, -0.16, 0],
    eyes: { white: '#f4eee0', iris: '#3d6f8a', irisRadius: 0.058, pupil: 0.03 },
    lid: '#b67a50',
    brow: { color: hair, at: [0.19, 0.27, 0.47], width: 0.13, radius: 0.036 },
    head: [
      sculptFace(look),
      ellipsoid(0, -0.2, 0.2, 0.36, 0.2, 0.3, { ...PAINT, color: '#a06d4a', blend: 0.09 }),
      // 바람에 날린 머리
      ellipsoid(0, 0.46, -0.16, 0.52, 0.4, 0.5, { color: hair, blend: 0.04 }),
      repeat(7, (index) =>
        tube(
          [
            [(index - 3) * 0.12, 0.62, 0.3 - Math.abs(index - 3) * 0.04, 0.1],
            [(index - 3) * 0.13 + 0.1, 0.9 - Math.abs(index - 3) * 0.04, 0.24, 0.12],
            [(index - 3) * 0.12 + 0.32, 0.98 - (index % 2) * 0.08, 0.0, 0.03],
          ],
          { color: index % 2 ? hair : darkHair, blend: 0.05 },
        ),
      ),
      capsule([0.45, 0.3, 0.08], [0.45, -0.06, 0.12], 0.07, 0.03, { color: hair, isMirrored: true, blend: 0.03 }),
      // 이마 위 고글
      torus(0, 0.42, -0.05, 0.53, 0.05, { color: DARK, blend: 0.02, rotation: [-0.12, 0, 0], scale: [1, 1.4, 1] }),
      ellipsoid(0.2, 0.47, 0.46, 0.18, 0.14, 0.11, { color: GOLD, isMirrored: true, blend: 0.02 }),
      ellipsoid(0.2, 0.47, 0.54, 0.13, 0.095, 0.07, { color: '#3aa0c8', isMirrored: true, blend: 0.01, glow: 0.25 }),
      capsule([-0.26, 0.52, 0.6], [-0.16, 0.5, 0.61], 0.022, 0.015, {
        ...PAINT,
        color: '#eaffff',
        blend: 0.02,
        glow: 0.5,
      }),
      capsule([0.33, -0.02, 0.42], [0.22, -0.12, 0.47], 0.016, 0.014, { ...CARVE, color: '#8a4030', blend: 0.02 }),
    ],
    chin: [
      sculptChin(look),
      box(0.055, 0.01, 0.405, 0.03, 0.036, 0.02, 0.01, { color: '#ffc83c', blend: 0.005, glow: 0.3 }),
      ellipsoid(0, -0.16, 0.24, 0.3, 0.14, 0.26, { ...PAINT, color: '#a06d4a', blend: 0.08 }),
    ],
    torso: [
      sculptTrunk(coat, coat),
      capsule([0, 0, 0], [0, 0.42, 0.04], 0.17, 0.16, { color: look.skin, blend: 0.05 }),
      ellipsoid(0, -0.8, 0.14, 0.34, 0.95, 0.38, { color: '#d9d2bc', blend: 0.02 }),
      box(0, -0.62, 0.5, 0.012, 0.5, 0.1, 0.01, { ...CARVE, color: '#8d8468', blend: 0.02 }),
      tube(
        [
          [0.26, 0.06, 0.3, 0.1],
          [0.36, -0.5, 0.42, 0.13],
          [0.36, -1.1, 0.42, 0.11],
          [0.4, -1.7, 0.42, 0.13],
        ],
        { color: darkCoat, isMirrored: true, blend: 0.03 },
      ),
      repeat(4, (index) =>
        ellipsoid(0.3, -0.5 - index * 0.28, 0.55, 0.035, 0.035, 0.03, { color: STEEL, blend: 0.01 }),
      ),
      // 털깃
      repeat(13, (index) => {
        const angle = ((index - 6) / 6) * 2.4
        return ellipsoid(
          Math.sin(angle) * 0.46,
          0.1 + Math.abs(index - 6) * 0.028,
          Math.cos(angle) * 0.38 - 0.02,
          0.17,
          0.15,
          0.15,
          { color: index % 2 ? fur : '#b89e74', blend: 0.05 },
        )
      }),
      // 가로멘 띠와 훈장이라 우기는 병뚜껑
      tube(
        [
          [-0.8, -0.05, 0.28, 0.06],
          [-0.1, -0.75, 0.56, 0.06],
          [0.66, -1.5, 0.42, 0.06],
        ],
        { color: DARK, blend: 0.015 },
      ),
      repeat(4, (index) =>
        capsule(
          [-0.42 + index * 0.24, -0.5 - index * 0.22, 0.55 + (index % 3) * 0.02],
          [-0.36 + index * 0.24, -0.36 - index * 0.22, 0.56],
          0.04,
          0.035,
          { color: index % 2 ? '#49c8e8' : '#e25aa0', blend: 0.01, glow: 0.35 },
        ),
      ),
      ellipsoid(-0.56, -0.3, 0.43, 0.09, 0.09, 0.05, { color: GOLD, blend: 0.01 }),
    ],
    upper: (length) => [
      sculptLimb(length, 0.24, 0.18, coat),
      torus(0, -length * 0.42, 0, 0.225, 0.035, { color: darkCoat, blend: 0.02 }),
      box(0.05, -0.24, 0.23, 0.1, 0.1, 0.05, 0.03, { color: '#c8443a', blend: 0.01, rotation: [0.1, 0, 0] }),
    ],
    fore: (length) => [
      sculptLimb(length * 0.9, 0.18, 0.15, coat),
      repeat(3, (index) =>
        ellipsoid((index - 1) * 0.1, -length * 0.82, 0.04, 0.13, 0.1, 0.17, {
          color: index % 2 ? fur : '#b89e74',
          blend: 0.06,
        }),
      ),
      capsule([0, -length * 0.8, 0], [0, -length, 0], 0.1, 0.1, { color: look.skin, blend: 0.02 }),
    ],
    hand: { skin: '#5a3a24', width: 1.02 },
  })
}
/** 램-9: 숫양의 뿔 같은 방열관이 달린 전투 안드로이드 */
function charger() {
  const red = '#a92a2a'
  const darkRed = '#661619'
  const lightRed = '#d8574a'
  const visor = '#ff5a48'
  const sculptHorn = (side: number) =>
    tube(
      [
        [side * 0.42, 0.5, -0.05, 0.17],
        [side * 0.72, 0.68, -0.16, 0.17],
        [side * 0.94, 0.46, -0.12, 0.15],
        [side * 0.94, 0.12, 0.06, 0.125],
        [side * 0.76, -0.04, 0.26, 0.09],
        [side * 0.62, 0.08, 0.4, 0.035],
      ],
      { color: IRON, blend: 0.05 },
    )
  return buildFigure({
    neck: [0, 0.66, 0.2],
    jaw: [0, -0.2, 0.04],
    shoulder: [1.16, -0.14, 0.02],
    arm: [0.98, 0.95],
    eyeAt: [0.17, 0.12, 0.45],
    eyeRadius: 0.075,
    eyes: { white: visor, glow: 1 },
    head: [
      box(0, 0.18, -0.02, 0.48, 0.5, 0.48, 0.2, { color: red }),
      capsule([0, 0.62, -0.3], [0, 0.5, 0.42], 0.09, 0.075, { color: STEEL, blend: 0.02 }),
      box(0.3, 0.42, 0.36, 0.1, 0.09, 0.14, 0.04, { color: lightRed, isMirrored: true, blend: 0.02 }),
      box(0, 0.12, 0.46, 0.45, 0.13, 0.09, 0.05, { color: DARK, blend: 0.02 }),
      box(0, 0.12, 0.555, 0.36, 0.05, 0.06, 0.03, { ...CARVE, color: '#5a0f0c', blend: 0.02, glow: 0.3 }),
      capsule([0.06, 0.29, 0.52], [0.44, 0.38, 0.38], 0.07, 0.08, { color: darkRed, isMirrored: true, blend: 0.02 }),
      box(0, -0.12, 0.42, 0.13, 0.12, 0.14, 0.05, { color: darkRed, blend: 0.03 }),
      sculptHorn(1),
      sculptHorn(-1),
      [1, -1].map((side) =>
        (
          [
            [0.55, 0.6, -0.1],
            [0.83, 0.62, -0.15],
            [0.96, 0.3, -0.03],
            [0.87, 0.02, 0.16],
          ] as const
        ).map(([x, y, z], index) =>
          torus(side * x, y, z, 0.15 - index * 0.01, 0.028, {
            color: index % 2 ? STEEL : '#ffb03a',
            blend: 0.01,
            rotation: [0, 0, side * (1.2 - index * 0.5)],
            glow: index % 2 ? 0 : 0.25,
          }),
        ),
      ),
    ],
    chin: [
      box(0, -0.12, 0.26, 0.4, 0.2, 0.32, 0.09, { color: IRON }),
      repeat(5, (index) =>
        box((index - 2) * 0.13, -0.12, 0.58, 0.035, 0.13, 0.08, 0.015, {
          ...CARVE,
          color: '#16090a',
          blend: 0.01,
          glow: 0.0,
        }),
      ),
      box(0.42, -0.05, 0.2, 0.06, 0.16, 0.2, 0.04, { color: darkRed, isMirrored: true, blend: 0.02 }),
    ],
    torso: [
      box(0, -0.5, 0.02, 0.92, 0.5, 0.5, 0.24, { color: red }),
      box(0.4, -0.34, 0.44, 0.34, 0.24, 0.2, 0.1, { color: lightRed, isMirrored: true, blend: 0.03 }),
      box(0, -1.35, 0.02, 0.62, 0.5, 0.42, 0.16, { color: IRON, blend: 0.03 }),
      repeat(3, (index) =>
        box(0, -1.05 - index * 0.2, 0.42, 0.42, 0.06, 0.1, 0.03, { color: index % 2 ? STEEL : darkRed, blend: 0.02 }),
      ),
      ellipsoid(0, -0.52, 0.56, 0.2, 0.2, 0.12, { color: DARK, blend: 0.02 }),
      ellipsoid(0, -0.52, 0.64, 0.13, 0.13, 0.08, { color: visor, blend: 0.01, glow: 0.9 }),
      capsule([0, 0, 0.05], [0, 0.4, 0.14], 0.26, 0.24, { color: IRON, blend: 0.03 }),
      repeat(2, (index) => torus(0, 0.08 + index * 0.17, 0.1, 0.27, 0.05, { color: STEEL, blend: 0.02 })),
      ellipsoid(1.16, 0.0, 0, 0.44, 0.36, 0.46, { color: red, isMirrored: true, blend: 0.02 }),
      torus(1.18, -0.12, 0, 0.42, 0.05, { color: GOLD, isMirrored: true, blend: 0.02, rotation: [0, 0, -0.3] }),
      box(1.18, 0.2, 0.3, 0.12, 0.1, 0.14, 0.03, { color: '#ffb03a', isMirrored: true, blend: 0.01, glow: 0.4 }),
      // 배기관
      [0.4, 0.66].map((x, index) => [
        capsule([x, 0, -0.5], [x + 0.08, 0.6 - index * 0.16, -0.62], 0.12, 0.13, {
          color: IRON,
          isMirrored: true,
          blend: 0.02,
        }),
        ellipsoid(x + 0.085, 0.68 - index * 0.16, -0.63, 0.09, 0.08, 0.09, {
          ...CARVE,
          color: '#200b08',
          isMirrored: true,
          blend: 0.02,
        }),
      ]),
    ],
    upper: (length) => sculptPiston(length, 0.3, red, GOLD),
    fore: (length) => [
      sculptPiston(length * 0.96, 0.26, red, IRON),
      box(0, -length * 0.45, 0.22, 0.11, 0.24, 0.08, 0.03, { color: lightRed, blend: 0.02 }),
    ],
    hand: { skin: IRON, width: 1.34, ring: '#c84038' },
  })
}
/** 보안관 로직: 모자를 쓴 모니터 */
function honest() {
  const blue = '#3260ac'
  const darkBlue = '#1d3a70'
  const cyan = '#7fe8ff'
  const hat = '#8a5a2c'
  const darkHat = '#5e3a1a'
  return buildFigure({
    neck: [0, 0.66, 0.08],
    jaw: [0, -0.24, 0.06],
    shoulder: [0.9, -0.16, 0],
    eyeAt: [0.19, 0.12, 0.46],
    eyeRadius: 0.085,
    eyes: { white: cyan, glow: 1 },
    head: [
      box(0, 0.12, -0.06, 0.62, 0.46, 0.46, 0.12, { color: blue }),
      box(0, 0.1, 0.42, 0.55, 0.39, 0.08, 0.06, { color: darkBlue, blend: 0.02 }),
      box(0, 0.09, 0.51, 0.46, 0.31, 0.075, 0.08, { ...CARVE, color: '#0a1a30', blend: 0.02 }),
      // 화면의 입
      box(0, -0.12, 0.45, 0.17, 0.026, 0.03, 0.02, { color: cyan, blend: 0.01, glow: 0.95 }),
      box(0.66, 0.06, 0, 0.06, 0.16, 0.16, 0.04, { color: GOLD, isMirrored: true, blend: 0.02 }),
      repeat(3, (index) =>
        box(0.3 + index * 0.1, -0.31, 0.5, 0.032, 0.026, 0.03, 0.01, {
          color: ['#e8443a', '#ffd24a', '#5ae07a'][index]!,
          blend: 0.01,
          glow: 0.6,
        }),
      ),
      // 챙 넓은 모자와 별
      ellipsoid(0, 0.6, 0, 0.98, 0.075, 0.78, { color: hat, blend: 0.02 }),
      tube(
        [
          [-0.92, 0.66, 0, 0.05],
          [-0.7, 0.62, 0.5, 0.05],
          [0, 0.56, 0.74, 0.05],
          [0.7, 0.62, 0.5, 0.05],
          [0.92, 0.66, 0, 0.05],
        ],
        { color: darkHat, blend: 0.04 },
      ),
      capsule([0, 0.66, -0.04], [0, 0.98, -0.06], 0.45, 0.34, { color: hat, blend: 0.04 }),
      ellipsoid(0, 1.38, -0.04, 0.12, 0.14, 0.42, { ...CARVE, color: darkHat, blend: 0.12 }),
      torus(0, 0.72, -0.04, 0.46, 0.055, { color: DARK, blend: 0.02, scale: [1, 1.3, 1] }),
      sculptStar(0, 0.8, 0.42, 0.13),
    ],
    chin: [
      box(0, -0.16, 0.24, 0.42, 0.07, 0.28, 0.05, { color: darkBlue }),
      repeat(7, (index) =>
        box((index - 3) * 0.1, -0.16, 0.53, 0.022, 0.04, 0.04, 0.01, { ...CARVE, color: '#0a1a30', blend: 0.01 }),
      ),
    ],
    torso: [
      sculptTrunk('#d6d0bc', '#d6d0bc'),
      capsule([0, -0.02, 0], [0, 0.4, 0.04], 0.13, 0.13, { color: IRON, blend: 0.02 }),
      repeat(3, (index) => torus(0, 0.06 + index * 0.13, 0.03, 0.14, 0.045, { color: STEEL, blend: 0.02 })),
      // 가죽 조끼
      tube(
        [
          [0.42, 0.0, 0.2, 0.2],
          [0.44, -0.6, 0.32, 0.22],
          [0.42, -1.6, 0.3, 0.24],
        ],
        { color: hat, isMirrored: true, blend: 0.03 },
      ),
      sculptStar(0.42, -0.42, 0.56, 0.19),
      box(-0.42, -0.62, 0.52, 0.14, 0.13, 0.05, 0.03, { color: darkHat, blend: 0.02 }),
      tube(
        [
          [-0.24, 0.02, 0.28, 0.07],
          [0, -0.1, 0.4, 0.08],
          [0.24, 0.02, 0.28, 0.07],
        ],
        { color: blue, blend: 0.03 },
      ),
      capsule([0, -0.12, 0.44], [0, -0.44, 0.5], 0.05, 0.12, { color: blue, blend: 0.03 }),
      ellipsoid(0, -0.12, 0.48, 0.06, 0.06, 0.05, { color: GOLD, blend: 0.01 }),
      repeat(4, (index) => ellipsoid(0, -0.66 - index * 0.24, 0.47, 0.03, 0.03, 0.03, { color: GOLD, blend: 0.01 })),
    ],
    upper: (length) => [
      sculptLimb(length, 0.23, 0.19, '#d6d0bc'),
      torus(0, -length * 0.6, 0, 0.21, 0.035, { color: DARK, blend: 0.01 }),
    ],
    fore: (length) => [
      sculptLimb(length * 0.7, 0.19, 0.18, '#d6d0bc'),
      capsule([0, -length * 0.6, 0], [0, -length * 0.86, 0], 0.2, 0.17, { color: hat, blend: 0.02 }),
      sculptLimb(length, 0.1, 0.09, STEEL),
    ],
    hand: { skin: STEEL, width: 1.08, isBony: true },
  })
}

/** 가슴에 다는 별 모양 배지 */
const sculptStar = (x: number, y: number, z: number, radius: number): Parts[] => [
  ellipsoid(x, y, z, radius * 0.6, radius * 0.6, 0.045, { color: GOLD, blend: 0.01 }),
  repeat(5, (index) =>
    capsule(
      [x, y, z],
      [x + Math.sin(index * 1.2566) * radius, y + Math.cos(index * 1.2566) * radius, z],
      radius * 0.36,
      radius * 0.1,
      { color: GOLD, blend: 0.01 },
    ),
  ),
  ellipsoid(x, y, z + 0.045, radius * 0.25, radius * 0.25, 0.03, { color: '#fff0b0', blend: 0.01, glow: 0.2 }),
]
/** 볼더: 코가 굴착기인 채굴 기계 */
function rock() {
  const yellow = '#d79b22'
  const darkYellow = '#8a5c12'
  const lightYellow = '#f0c24a'
  const paintStripes = (x: number, centerY: number, z: number, count: number, width: number) =>
    repeat(count, (index) =>
      box(x + (index - (count - 1) / 2) * width, centerY, z, width * 0.24, 0.1, 0.12, 0.01, {
        ...PAINT,
        color: DARK,
        blend: 0.012,
        rotation: [0, 0, 0.6],
      }),
    )
  return buildFigure({
    neck: [0, 0.62, 0.16],
    jaw: [0, -0.24, 0.04],
    shoulder: [1.14, -0.16, 0.02],
    arm: [0.96, 0.94],
    eyeAt: [0.33, 0.16, 0.46],
    eyeRadius: 0.1,
    eyes: { white: '#ffdf5a', glow: 0.95 },
    lid: '#5a3c0c',
    head: [
      box(0, 0.16, -0.04, 0.68, 0.5, 0.5, 0.12, { color: yellow }),
      box(0.33, 0.16, 0.44, 0.19, 0.17, 0.1, 0.05, { color: IRON, isMirrored: true, blend: 0.02 }),
      box(0.33, 0.16, 0.54, 0.14, 0.12, 0.08, 0.04, { ...CARVE, color: DARK, isMirrored: true, blend: 0.02 }),
      box(0, 0.54, 0.4, 0.6, 0.06, 0.08, 0.03, { color: lightYellow, blend: 0.02 }),
      // 전조등
      box(0, 0.78, 0.1, 0.24, 0.16, 0.16, 0.06, { color: IRON, blend: 0.02 }),
      ellipsoid(0, 0.79, 0.27, 0.17, 0.12, 0.06, { color: '#fff6c8', blend: 0.01, glow: 1 }),
      // 나선 굴착기
      capsule([0, -0.02, 0.46], [0, -0.14, 1.12], 0.24, 0.015, { color: STEEL, blend: 0.02 }),
      repeat(5, (index) =>
        torus(0, -0.03 - index * 0.022, 0.53 + index * 0.115, 0.225 - index * 0.043, 0.036, {
          color: index % 2 ? '#c8d0da' : IRON,
          blend: 0.01,
          rotation: [PI / 2 - 0.3, 0.12, 0],
        }),
      ),
      arrangeInRing(6, (x, z) => ellipsoid(x * 0.64, 0.5, z * 0.3, 0.04, 0.04, 0.04, { color: STEEL, blend: 0.01 })),
      ellipsoid(0.72, 0.1, -0.05, 0.1, 0.2, 0.2, { color: IRON, isMirrored: true, blend: 0.02 }),
      ellipsoid(-0.4, -0.12, 0.44, 0.13, 0.08, 0.06, { ...PAINT, color: darkYellow, blend: 0.05 }),
    ],
    chin: [
      box(0, -0.12, 0.22, 0.6, 0.12, 0.34, 0.05, { color: yellow }),
      paintStripes(0, -0.12, 0.54, 6, 0.21),
      repeat(6, (index) =>
        capsule([(index - 2.5) * 0.19, -0.02, 0.5], [(index - 2.5) * 0.19, 0.1, 0.56], 0.055, 0.02, {
          color: STEEL,
          blend: 0.01,
        }),
      ),
    ],
    torso: [
      box(0, -0.62, 0, 0.94, 0.62, 0.52, 0.16, { color: yellow }),
      box(0, -1.5, 0.02, 0.72, 0.42, 0.44, 0.1, { color: IRON, blend: 0.03 }),
      box(0, -0.3, 0.52, 0.76, 0.11, 0.05, 0.03, { color: lightYellow, blend: 0.01 }),
      paintStripes(0, -0.3, 0.55, 8, 0.2),
      box(0, -0.76, 0.5, 0.42, 0.24, 0.08, 0.04, { color: IRON, blend: 0.02 }),
      repeat(4, (index) =>
        box(0, -0.62 - index * 0.1, 0.57, 0.34, 0.025, 0.06, 0.01, { ...CARVE, color: DARK, blend: 0.01 }),
      ),
      capsule([0, 0, 0.04], [0, 0.36, 0.1], 0.34, 0.3, { color: IRON, blend: 0.03 }),
      // 어깨의 궤도
      box(1.16, 0.02, 0, 0.32, 0.36, 0.56, 0.2, { color: IRON, isMirrored: true, blend: 0.02 }),
      repeat(7, (index) => {
        const angle = (index / 6 - 0.5) * 2.7
        return box(1.16, 0.02 + Math.cos(angle) * 0.36, Math.sin(angle) * 0.54, 0.34, 0.05, 0.055, 0.02, {
          color: '#2c323e',
          isMirrored: true,
          blend: 0.01,
          rotation: [-angle, 0, 0],
        })
      }),
      ellipsoid(1.48, 0.0, 0.2, 0.06, 0.16, 0.16, { color: yellow, isMirrored: true, blend: 0.02 }),
      ellipsoid(1.48, 0.0, -0.2, 0.06, 0.16, 0.16, { color: yellow, isMirrored: true, blend: 0.02 }),
      capsule([0.62, -0.05, -0.52], [0.62, 0.7, -0.58], 0.13, 0.13, { color: IRON, blend: 0.02 }),
      torus(0.62, 0.7, -0.58, 0.13, 0.05, { color: STEEL, blend: 0.01 }),
      ellipsoid(0.7, -0.98, 0.42, 0.2, 0.16, 0.16, { ...PAINT, color: darkYellow, blend: 0.12 }),
    ],
    upper: (length) => sculptPiston(length, 0.3, yellow, STEEL),
    fore: (length) => [
      box(0, -length * 0.45, 0, 0.27, length * 0.42, 0.27, 0.07, { color: yellow }),
      sculptLimb(length, 0.16, 0.15, IRON),
      torus(0, -length * 0.86, 0, 0.25, 0.05, { color: STEEL, blend: 0.02 }),
      box(0, -length * 0.45, 0.25, 0.2, 0.06, 0.05, 0.02, { color: DARK, blend: 0.01 }),
    ],
    hand: { skin: IRON, width: 1.4 },
  })
}
/** 즈릭: 한쪽 눈을 조준경에 댄 외계인 */
function ambusher() {
  const skin = '#86a58c'
  const darkSkin = '#4f6e5c'
  const lightSkin = '#b8d0b4'
  const suit = '#2c3d4e'
  const darkSuit = '#1c2834'
  return buildFigure({
    neck: [0, 0.8, 0.08],
    jaw: [0, -0.3, 0.04],
    shoulder: [0.76, -0.2, 0],
    arm: [0.96, 0.96],
    eyeAt: [0.22, 0.08, 0.34],
    eyeRadius: 0.13,
    eyes: [
      { white: '#12141c', glow: 0.12, iris: '#e8fff0', irisRadius: 0.022 },
      { white: '#e02a34', glow: 0.9, iris: '#ffd0c0', irisRadius: 0.04 },
    ],
    lid: darkSkin,
    headBox: [-1.05, -0.75, -0.95, 1.2, 1.35, 1.2],
    head: [
      ellipsoid(0, 0.34, -0.12, 0.62, 0.56, 0.62, { color: skin }),
      ellipsoid(0, -0.1, 0.12, 0.36, 0.36, 0.32, { color: skin, blend: 0.2 }),
      ellipsoid(0.2, 0.72, 0.1, 0.26, 0.18, 0.3, { color: skin, isMirrored: true, blend: 0.12 }),
      capsule([0, 0.86, 0.2], [0, 0.5, 0.44], 0.02, 0.02, { ...CARVE, color: darkSkin, blend: 0.08 }),
      ellipsoid(-0.23, 0.08, 0.42, 0.21, 0.15, 0.16, {
        ...CARVE,
        color: '#2e4438',
        blend: 0.05,
        rotation: [0, 0, -0.35],
      }),
      ellipsoid(-0.23, 0.08, 0.36, 0.17, 0.12, 0.11, {
        color: '#0e1016',
        blend: 0.02,
        rotation: [0, 0, -0.35],
        glow: 0.05,
      }),
      // 조준경
      torus(0, 0.12, -0.1, 0.63, 0.045, { color: DARK, blend: 0.01, rotation: [0, 0, 0.06], scale: [1, 1.4, 1] }),
      capsule([0.24, 0.08, 0.36], [0.26, 0.08, 0.86], 0.19, 0.16, { color: IRON, blend: 0.02 }),
      torus(0.26, 0.08, 0.84, 0.16, 0.04, { color: STEEL, blend: 0.01, rotation: [PI / 2, 0, 0] }),
      ellipsoid(0.26, 0.08, 0.9, 0.125, 0.125, 0.07, { color: '#ff3a40', blend: 0.01, glow: 0.85 }),
      ellipsoid(0.21, 0.13, 0.96, 0.03, 0.03, 0.02, { ...PAINT, color: '#ffe8e0', blend: 0.02, glow: 0.8 }),
      capsule([0.42, 0.1, 0.52], [0.66, 0.16, 0.52], 0.06, 0.05, { color: STEEL, blend: 0.01 }),
      ellipsoid(0.045, -0.14, 0.45, 0.018, 0.035, 0.04, { ...CARVE, color: '#22342a', isMirrored: true, blend: 0.02 }),
      capsule([-0.1, -0.27, 0.41], [0.1, -0.27, 0.41], 0.02, 0.02, { ...CARVE, color: '#1c2a22', blend: 0.02 }),
      repeat(5, (index) =>
        ellipsoid(-0.3 + index * 0.12, 0.74 - (index % 2) * 0.1, 0.3, 0.04, 0.035, 0.04, {
          ...PAINT,
          color: lightSkin,
          blend: 0.03,
        }),
      ),
      ellipsoid(0, 0.3, -0.5, 0.5, 0.4, 0.3, { ...PAINT, color: darkSkin, blend: 0.2 }),
    ],
    chin: [
      ellipsoid(0, -0.08, 0.2, 0.19, 0.12, 0.2, { color: skin }),
      capsule([0, -0.12, 0.3], [0, -0.2, 0.36], 0.07, 0.04, { color: skin, blend: 0.06 }),
      ellipsoid(0, 0.03, 0.24, 0.1, 0.05, 0.14, { ...CARVE, color: '#1c2a22', blend: 0.02 }),
    ],
    torso: [
      ellipsoid(0, -0.72, 0, 0.6, 0.85, 0.4, { color: suit }),
      capsule([0.1, -0.12, 0], [0.7, -0.22, 0], 0.2, 0.22, { color: suit, isMirrored: true, blend: 0.12 }),
      ellipsoid(0, -1.4, 0, 0.56, 0.4, 0.42, { color: darkSuit, blend: 0.1 }),
      capsule([0, 0, 0], [0, 0.6, 0.04], 0.14, 0.12, { color: skin, blend: 0.05 }),
      repeat(3, (index) => torus(0, 0.24 + index * 0.12, 0.03, 0.12, 0.03, { color: darkSkin, blend: 0.04 })),
      torus(0, 0.04, 0.02, 0.3, 0.09, { color: IRON, blend: 0.03 }),
      box(0.3, -0.45, 0.36, 0.2, 0.22, 0.07, 0.05, { color: '#3e5468', isMirrored: true, blend: 0.02 }),
      tube(
        [
          [-0.6, -0.1, 0.25, 0.05],
          [0, -0.7, 0.44, 0.05],
          [0.5, -1.4, 0.36, 0.05],
        ],
        { color: DARK, blend: 0.01 },
      ),
      repeat(3, (index) =>
        box(-0.26 + index * 0.2, -0.45 - index * 0.24, 0.47, 0.05, 0.08, 0.04, 0.02, {
          color: '#7ad0a0',
          blend: 0.01,
          rotation: [0, 0, -0.7],
          glow: 0.3,
        }),
      ),
      // 등에 멘 저격총
      capsule([-0.5, -1.4, -0.5], [-0.98, 0.9, -0.56], 0.09, 0.05, { color: IRON, blend: 0.01 }),
      capsule([-0.7, -0.4, -0.46], [-0.84, 0.25, -0.5], 0.12, 0.1, { color: DARK, blend: 0.01 }),
      ellipsoid(-0.99, 0.95, -0.56, 0.08, 0.08, 0.08, { color: STEEL, blend: 0.01 }),
      ellipsoid(0.72, -0.1, 0, 0.26, 0.2, 0.28, { color: '#3e5468', isMirrored: true, blend: 0.02 }),
    ],
    upper: (length) => [
      sculptLimb(length, 0.17, 0.13, suit),
      torus(0, -length * 0.5, 0, 0.16, 0.03, { color: DARK, blend: 0.01 }),
    ],
    fore: (length) => [
      sculptLimb(length * 0.72, 0.14, 0.13, suit),
      sculptLimb(length, 0.09, 0.075, skin),
      torus(0, -length * 0.72, 0, 0.13, 0.04, { color: '#7ad0a0', blend: 0.01, glow: 0.3 }),
    ],
    hand: { skin, nail: darkSkin, width: 1.0 },
  })
}
/** 글리치: 인격 여덟이 나눠 쓰는 낡은 화면 */
function fickle() {
  const gray = '#5a6272'
  const darkGray = '#343a48'
  const pink = '#ff4fc8'
  const cyan = '#4ff0e8'
  const screen = '#0d0c22'
  const zigzag = [-0.36, -0.24, -0.12, 0, 0.12, 0.24, 0.36]
  return buildFigure({
    neck: [0, 0.62, 0.1],
    jaw: [0, -0.32, 0.06],
    shoulder: [0.84, -0.16, 0],
    eyeAt: [0.23, 0.2, 0.42],
    eyeRadius: 0.115,
    eyes: [
      { white: pink, glow: 1, iris: '#fff0fa', irisRadius: 0.05 },
      { white: screen, glow: 0.05 },
    ],
    head: [
      box(0, 0.12, -0.1, 0.72, 0.52, 0.48, 0.12, { color: gray }),
      box(0, 0.12, 0.38, 0.65, 0.46, 0.09, 0.07, { color: darkGray, blend: 0.02 }),
      box(0, 0.12, 0.49, 0.56, 0.38, 0.08, 0.1, { ...CARVE, color: screen, blend: 0.02 }),
      // X자 눈, 이빨, 어긋난 줄
      [1, -1].map((side) =>
        capsule([0.23 - 0.12, 0.2 - side * 0.12, 0.53], [0.23 + 0.12, 0.2 + side * 0.12, 0.53], 0.034, 0.034, {
          color: cyan,
          blend: 0.008,
          glow: 1,
        }),
      ),
      zigzag
        .slice(1)
        .map((x, index) =>
          capsule(
            [zigzag[index]!, index % 2 ? -0.06 : -0.14, 0.44],
            [x, index % 2 ? -0.14 : -0.06, 0.44],
            0.026,
            0.026,
            { color: '#f4ffff', blend: 0.006, glow: 0.95 },
          ),
        ),
      box(-0.3, 0.02, 0.45, 0.2, 0.014, 0.02, 0.01, { color: pink, blend: 0.005, glow: 0.9 }),
      box(0.42, 0.42, 0.45, 0.14, 0.014, 0.02, 0.01, { color: cyan, blend: 0.005, glow: 0.9 }),
      box(0.68, -0.08, 0.36, 0.2, 0.026, 0.06, 0.01, { color: pink, blend: 0.005, glow: 0.9 }),
      box(-0.7, 0.28, 0.34, 0.16, 0.026, 0.06, 0.01, { color: cyan, blend: 0.005, glow: 0.9 }),
      // 토끼귀 안테나
      capsule([-0.16, 0.62, -0.1], [-0.62, 1.2, -0.16], 0.03, 0.02, { color: STEEL, blend: 0.02 }),
      capsule([0.16, 0.62, -0.1], [0.4, 0.94, -0.12], 0.03, 0.026, { color: STEEL, blend: 0.02 }),
      capsule([0.4, 0.94, -0.12], [0.78, 0.86, -0.1], 0.026, 0.02, { color: STEEL, blend: 0.01 }),
      ellipsoid(-0.63, 1.22, -0.16, 0.055, 0.055, 0.055, { color: cyan, blend: 0.01, glow: 0.8 }),
      ellipsoid(0.8, 0.86, -0.1, 0.055, 0.055, 0.055, { color: pink, blend: 0.01, glow: 0.8 }),
      ellipsoid(0, 0.62, -0.1, 0.24, 0.1, 0.2, { color: darkGray, blend: 0.03 }),
      ellipsoid(0.75, 0.32, -0.05, 0.06, 0.1, 0.1, { color: STEEL, isMirrored: true, blend: 0.01 }),
      box(-0.4, 0.55, 0.2, 0.14, 0.09, 0.14, 0.02, { color: '#c8a040', blend: 0.01, rotation: [0, 0.2, 0.2] }),
    ],
    chin: [
      box(0, -0.12, 0.2, 0.4, 0.09, 0.26, 0.04, { color: darkGray }),
      repeat(4, (index) =>
        ellipsoid(-0.22 + index * 0.15, -0.12, 0.47, 0.045, 0.045, 0.04, {
          color: [pink, cyan, '#ffe04a', '#6af07a'][index]!,
          blend: 0.01,
          glow: 0.6,
        }),
      ),
    ],
    torso: [
      box(0, -0.55, 0, 0.72, 0.55, 0.44, 0.1, { color: gray }),
      box(-0.34, -0.42, 0.42, 0.28, 0.3, 0.07, 0.04, { color: '#8a5a9a', blend: 0.01 }),
      box(0.34, -0.55, 0.42, 0.26, 0.38, 0.07, 0.04, { color: '#3f7d84', blend: 0.01, rotation: [0, 0, 0.06] }),
      box(0, -1.45, 0, 0.6, 0.42, 0.4, 0.08, { color: darkGray, blend: 0.02 }),
      repeat(8, (index) =>
        ellipsoid(-0.5 + (index % 4) * 0.12, -0.34 - Math.floor(index / 4) * 0.16, 0.5, 0.035, 0.035, 0.03, {
          color: [pink, cyan, '#ffe04a', '#6af07a', '#ff6a5a', '#8a9aff', '#ffffff', '#c86aff'][index]!,
          blend: 0.008,
          glow: 0.7,
        }),
      ),
      repeat(4, (index) =>
        box(0.34, -0.36 - index * 0.12, 0.5, 0.18, 0.025, 0.04, 0.01, { ...CARVE, color: DARK, blend: 0.01 }),
      ),
      capsule([0, 0, 0], [0, 0.34, 0.04], 0.15, 0.15, { color: IRON, blend: 0.02 }),
      // 삐져나온 전선
      [
        [-0.3, pink],
        [0.12, cyan],
        [0.36, '#ffe04a'],
      ].map(([x, color], index) =>
        tube(
          [
            [x as number, 0.0, 0.2, 0.045],
            [(x as number) * 1.5, 0.28, 0.36, 0.045],
            [(x as number) * 2.0 + 0.1, 0.1, 0.44, 0.045],
            [(x as number) * 1.4, -0.3 - index * 0.1, 0.48, 0.045],
            [(x as number) * 1.2, -0.95, 0.46, 0.04],
          ],
          { color: color as string, blend: 0.02 },
        ),
      ),
      ellipsoid(0.82, -0.12, 0, 0.25, 0.24, 0.27, { color: STEEL, isMirrored: true, blend: 0.02 }),
      box(-0.86, 0.06, 0.1, 0.22, 0.12, 0.2, 0.04, { color: '#c8a040', blend: 0.02, rotation: [0, 0, 0.25] }),
    ],
    upper: (length) => sculptPiston(length, 0.19, gray, pink),
    fore: (length) => [
      sculptPiston(length * 0.97, 0.18, '#3f7d84', darkGray),
      tube(
        [
          [0.16, -0.1, 0.06, 0.03],
          [0.24, -length * 0.5, 0.1, 0.03],
          [0.13, -length * 0.85, 0.06, 0.03],
        ],
        { color: '#ffe04a', blend: 0.02 },
      ),
    ],
    hand: { skin: STEEL, width: 1.05, isBony: true },
  })
}
/** 리벤: 몸의 절반을 기계로 채운 사냥꾼 */
function avenger() {
  const look: Skin = { skin: '#c08560', shade: '#824c34', lips: '#8a4a3a', teeth: '#e8e0d0', hasEars: false }
  const metal = '#8a93a4'
  const darkMetal = '#4a5262'
  const hair = '#17151d'
  const hairLight = '#2d2a3a'
  const coat = '#2a3148'
  const darkCoat = '#1a1f30'
  return buildFigure({
    shoulder: [0.9, -0.16, 0],
    eyes: [
      { white: '#f0ece4', iris: '#4a5a72', irisRadius: 0.055, pupil: 0.028 },
      { white: '#ff2a32', glow: 1, iris: '#ffd8d0', irisRadius: 0.035 },
    ],
    brow: { color: hair, at: [0.19, 0.25, 0.47], width: 0.12, radius: 0.03 },
    head: [
      sculptFace(look),
      // 오른쪽 절반의 철판
      box(0.52, 0.12, 0.2, 0.42, 0.9, 1, 0.02, { ...PAINT, color: metal, blend: 0.012 }),
      capsule([0.09, 0.75, 0.24], [0.1, -0.5, 0.52], 0.016, 0.016, { ...CARVE, color: darkMetal, blend: 0.01 }),
      torus(0.18, 0.1, 0.42, 0.135, 0.045, { color: darkMetal, blend: 0.01, rotation: [PI / 2, 0, 0] }),
      box(0.38, -0.08, 0.36, 0.09, 0.09, 0.06, 0.03, { color: darkMetal, blend: 0.02, rotation: [0, 0.6, 0] }),
      repeat(3, (index) =>
        ellipsoid(0.3 + index * 0.045, 0.34 + index * 0.09, 0.38 - index * 0.06, 0.028, 0.028, 0.028, {
          color: STEEL,
          blend: 0.01,
        }),
      ),
      ellipsoid(0.47, 0.06, 0, 0.09, 0.16, 0.16, { color: darkMetal, blend: 0.02 }),
      ellipsoid(0.56, 0.06, 0, 0.04, 0.09, 0.09, { color: '#ff2a32', blend: 0.01, glow: 0.6 }),
      ellipsoid(-0.47, 0.04, -0.02, 0.06, 0.12, 0.08, { color: look.skin, blend: 0.03 }),
      capsule([-0.2, 0.34, 0.44], [-0.24, -0.12, 0.46], 0.02, 0.016, { ...PAINT, color: '#d84a3c', blend: 0.015 }),
      // 한쪽으로 넘긴 머리
      ellipsoid(-0.05, 0.46, -0.16, 0.5, 0.4, 0.5, { color: hair, blend: 0.03 }),
      repeat(6, (index) =>
        tube(
          [
            [0.22 - index * 0.02, 0.68, 0.22 - index * 0.1, 0.1],
            [-0.18, 0.84 - index * 0.02, 0.26 - index * 0.12, 0.12],
            [-0.5, 0.56 - index * 0.05, 0.24 - index * 0.13, 0.1],
            [-0.6, 0.1 - index * 0.06, 0.2 - index * 0.12, 0.025],
          ],
          { color: index % 2 ? hair : hairLight, blend: 0.04 },
        ),
      ),
    ],
    chin: [
      sculptChin(look),
      box(0.31, -0.1, 0.2, 0.22, 0.4, 0.5, 0.02, { ...PAINT, color: metal, blend: 0.012 }),
      repeat(3, (index) =>
        box(0.12 + index * 0.075, -0.13, 0.44 - index * 0.035, 0.018, 0.07, 0.04, 0.01, {
          ...CARVE,
          color: DARK,
          blend: 0.01,
        }),
      ),
    ],
    torso: [
      sculptTrunk(coat, coat, 1.06),
      capsule([0, 0, 0], [0, 0.42, 0.04], 0.17, 0.16, { color: darkMetal, blend: 0.04 }),
      ellipsoid(0, -0.75, 0.16, 0.36, 0.9, 0.36, { color: '#3f4658', blend: 0.02 }),
      repeat(5, (index) =>
        box(0, -0.4 - index * 0.2, 0.5, 0.26 - index * 0.01, 0.035, 0.05, 0.02, { color: metal, blend: 0.01 }),
      ),
      ellipsoid(0, -0.3, 0.5, 0.09, 0.09, 0.06, { color: '#ff2a32', blend: 0.01, glow: 0.8 }),
      // 세운 깃과 외투 자락
      [1, -1].map((x) =>
        tube(
          [
            [x * 0.2, -0.1, 0.36, 0.1],
            [x * 0.4, 0.22, 0.18, 0.12],
            [x * 0.48, 0.42, -0.1, 0.09],
          ],
          { color: darkCoat, blend: 0.12 },
        ),
      ),
      ellipsoid(0, 0.18, -0.36, 0.42, 0.3, 0.12, { color: darkCoat, blend: 0.1 }),
      tube(
        [
          [0.3, -0.12, 0.36, 0.1],
          [0.4, -0.8, 0.44, 0.12],
          [0.42, -1.7, 0.4, 0.14],
        ],
        { color: darkCoat, isMirrored: true, blend: 0.03 },
      ),
      box(-0.94, 0.02, 0.0, 0.3, 0.1, 0.32, 0.06, { color: darkMetal, blend: 0.02, rotation: [0, 0, 0.3] }),
      ellipsoid(0.92, 0.0, 0, 0.34, 0.27, 0.36, { color: metal, blend: 0.02 }),
      torus(0.94, -0.06, 0, 0.34, 0.04, { color: darkMetal, blend: 0.01, rotation: [0, 0, -0.35] }),
      repeat(3, (index) =>
        capsule(
          [0.82 + index * 0.12, 0.2 - index * 0.05, 0.22],
          [0.86 + index * 0.12, 0.08 - index * 0.05, 0.3],
          0.025,
          0.025,
          { ...PAINT, color: '#d84a3c', blend: 0.015 },
        ),
      ),
    ],
    upper: (length) => sculptPiston(length, 0.2, coat, metal),
    fore: (length) => [
      sculptPiston(length * 0.97, 0.18, metal, darkMetal),
      box(0, -length * 0.4, 0.15, 0.06, 0.2, 0.05, 0.02, { color: '#ff2a32', blend: 0.01, glow: 0.4 }),
    ],
    hand: { skin: metal, width: 1.06, isBony: true },
  })
}
/** 카피-7: 이마에 바코드가 찍힌 복제 인간 */
function mimic() {
  const look: Skin = { skin: '#ead6cc', shade: '#b89a92', lips: '#c08a86', teeth: '#ffffff', nose: 0.85 }
  const white = '#e6e9ee'
  const gray = '#aab2c0'
  const red = '#c0303a'
  return buildFigure({
    shoulder: [0.84, -0.16, 0],
    eyes: { white: '#ffffff', iris: '#6fb0dc', irisRadius: 0.06, pupil: 0.024 },
    lid: '#d8bfb6',
    head: [
      sculptFace(look),
      ellipsoid(0, 0.34, -0.08, 0.47, 0.42, 0.5, { color: look.skin, blend: 0.1 }),
      repeat(8, (index) =>
        box(-0.2 + index * 0.056 + (index % 3) * 0.006, 0.5, 0.4, index % 3 === 1 ? 0.017 : 0.009, 0.085, 0.16, 0.004, {
          ...PAINT,
          color: '#1a1820',
          blend: 0.006,
        }),
      ),
      tube(
        [
          [0.31, 0.02, 0.4, 0.014],
          [0.32, -0.1, 0.38, 0.014],
          [0.24, -0.14, 0.42, 0.014],
        ],
        { ...PAINT, color: '#6aa8d0', blend: 0.012 },
      ),
      ellipsoid(0.49, 0.06, 0.0, 0.05, 0.07, 0.07, { color: gray, blend: 0.01 }),
    ],
    chin: sculptChin(look),
    torso: [
      sculptTrunk(white, white),
      capsule([0, 0, 0], [0, 0.42, 0.04], 0.16, 0.15, { color: look.skin, blend: 0.04 }),
      torus(0, 0.12, 0.03, 0.2, 0.065, { color: white, blend: 0.02 }),
      capsule([0, 0.02, 0.24], [0, -0.1, 0.42], 0.07, 0.075, { color: red, blend: 0.02 }),
      tube(
        [
          [0, -0.12, 0.44, 0.06],
          [0, -0.7, 0.52, 0.1],
          [0, -0.86, 0.52, 0.02],
        ],
        { color: red, blend: 0.02 },
      ),
      tube(
        [
          [0.2, 0.06, 0.28, 0.06],
          [0.3, -0.4, 0.44, 0.09],
          [0.12, -1.0, 0.5, 0.06],
        ],
        { color: gray, isMirrored: true, blend: 0.03 },
      ),
      box(0.46, -0.5, 0.42, 0.14, 0.09, 0.05, 0.02, { color: '#ffffff', blend: 0.01, rotation: [0, 0.2, 0] }),
      repeat(4, (index) =>
        box(0.4 + index * 0.04, -0.5, 0.47, 0.009, 0.05, 0.04, 0.004, { ...PAINT, color: '#1a1820', blend: 0.006 }),
      ),
      repeat(3, (index) =>
        ellipsoid(0.06, -1.08 - index * 0.2, 0.47, 0.035, 0.035, 0.03, { color: gray, blend: 0.01 }),
      ),
      capsule([0.2, -0.04, 0.24], [0.86, -0.1, 0.2], 0.02, 0.02, {
        ...PAINT,
        color: '#6aa8d0',
        isMirrored: true,
        blend: 0.02,
      }),
      // 등 뒤의 배양관 마개
      [0.34, -0.34].map((x) =>
        tube(
          [
            [x, -0.1, -0.4, 0.07],
            [x * 1.5, 0.36, -0.5, 0.07],
            [x * 2.1, 0.62, -0.6, 0.08],
          ],
          { color: '#7ac8e0', blend: 0.03 },
        ),
      ),
    ],
    upper: (length) => [
      sculptLimb(length, 0.21, 0.17, white),
      torus(0, -0.3, 0, 0.21, 0.025, { color: '#6aa8d0', blend: 0.01 }),
    ],
    fore: (length) => [
      sculptLimb(length * 0.86, 0.17, 0.15, white),
      torus(0, -length * 0.85, 0, 0.14, 0.04, { color: gray, blend: 0.01 }),
      sculptLimb(length, 0.1, 0.09, look.skin),
    ],
    hand: { skin: look.skin, width: 0.98 },
  })
}
/** 오메가 제독: 마지막 우주선의 열쇠를 쥔 사령관 */
function ruler() {
  const look: Skin = { skin: '#8f62b8', shade: '#5a3680', lips: '#6a3f88', width: 1.06, nose: 1.15, teeth: '#efe6d8' }
  const navy = '#22306a'
  const darkNavy = '#141d44'
  const white = '#eceef2'
  const mustache = '#f2f0ea'
  const red = '#c8303a'
  return buildFigure({
    neck: [0, 0.72, 0.1],
    shoulder: [0.96, -0.16, 0],
    eyes: [
      { white: '#ffe07a', iris: '#3a1a10', irisRadius: 0.045, pupil: 0.03 },
      { white: '#58e8ff', glow: 0.95, iris: '#e8ffff', irisRadius: 0.04 },
    ],
    lid: '#7a4fa2',
    brow: { color: mustache, at: [0.2, 0.27, 0.48], width: 0.14, radius: 0.045 },
    headBox: [-1.05, -0.75, -0.95, 1.05, 1.25, 1.1],
    head: [
      sculptFace(look),
      torus(0.18, 0.1, 0.46, 0.15, 0.035, { color: GOLD, blend: 0.01, rotation: [PI / 2, 0, 0] }),
      tube(
        [
          [0.33, 0.08, 0.44, 0.014],
          [0.44, -0.2, 0.36, 0.014],
          [0.42, -0.5, 0.3, 0.014],
        ],
        { color: GOLD, blend: 0.01 },
      ),
      // 흰 콧수염과 구레나룻
      tube(
        [
          [0, -0.14, 0.58, 0.07],
          [0.18, -0.19, 0.54, 0.1],
          [0.38, -0.18, 0.42, 0.09],
          [0.6, -0.02, 0.3, 0.025],
        ],
        { color: mustache, isMirrored: true, blend: 0.04 },
      ),
      capsule([0.46, 0.28, 0.06], [0.45, -0.18, 0.12], 0.08, 0.07, { color: mustache, isMirrored: true, blend: 0.03 }),
      ellipsoid(0, 0.24, -0.34, 0.46, 0.36, 0.28, { color: mustache, blend: 0.03 }),
      // 제독 모자
      capsule([0, 0.5, -0.04], [0, 0.6, -0.04], 0.5, 0.5, { color: navy, blend: 0.02 }),
      ellipsoid(0, 0.86, -0.02, 0.72, 0.2, 0.64, { color: white, blend: 0.03, rotation: [-0.14, 0, 0] }),
      torus(0, 0.6, -0.04, 0.515, 0.045, { color: GOLD, blend: 0.01 }),
      ellipsoid(0, 0.46, 0.4, 0.46, 0.04, 0.3, { color: '#10121c', blend: 0.02, rotation: [0.3, 0, 0] }),
      capsule([-0.36, 0.5, 0.54], [0.36, 0.5, 0.54], 0.022, 0.022, { color: GOLD, blend: 0.02 }),
      ellipsoid(0, 0.76, 0.56, 0.12, 0.15, 0.06, { color: GOLD, blend: 0.01 }),
      ellipsoid(0, 0.77, 0.61, 0.06, 0.08, 0.04, { color: red, blend: 0.01, glow: 0.4 }),
      [1, -1].map((x) =>
        capsule([x * 0.1, 0.72, 0.56], [x * 0.3, 0.84, 0.5], 0.05, 0.015, { color: GOLD, blend: 0.01 }),
      ),
    ],
    chin: [
      sculptChin(look),
      tube(
        [
          [0, -0.24, 0.4, 0.07],
          [0, -0.4, 0.44, 0.02],
        ],
        { color: mustache, blend: 0.03 },
      ),
    ],
    torso: [
      sculptTrunk(navy, navy, 1.12),
      capsule([0, 0, 0], [0, 0.36, 0.05], 0.24, 0.21, { color: darkNavy, blend: 0.04 }),
      torus(0, 0.24, 0.05, 0.23, 0.04, { color: GOLD, blend: 0.01 }),
      capsule([0, 0.1, 0.24], [0, -1.7, 0.5], 0.015, 0.015, { ...CARVE, color: darkNavy, blend: 0.03 }),
      repeat(5, (index) =>
        ellipsoid(0.18, -0.24 - index * 0.26, 0.47, 0.05, 0.05, 0.04, { color: GOLD, isMirrored: true, blend: 0.01 }),
      ),
      repeat(5, (index) =>
        capsule([0.02, -0.24 - index * 0.26, 0.47], [0.16, -0.24 - index * 0.26, 0.47], 0.02, 0.02, {
          color: GOLD,
          isMirrored: true,
          blend: 0.01,
        }),
      ),
      // 견장
      ellipsoid(0.96, 0.08, 0, 0.36, 0.1, 0.32, { color: GOLD, isMirrored: true, blend: 0.02 }),
      repeat(9, (index) => {
        const angle = (index / 8) * PI
        return capsule(
          [0.96 + Math.sin(angle) * 0.36, 0.04, Math.cos(angle) * 0.3],
          [0.98 + Math.sin(angle) * 0.42, -0.2, Math.cos(angle) * 0.34],
          0.045,
          0.03,
          { color: index % 2 ? '#b98a2c' : GOLD, isMirrored: true, blend: 0.01 },
        )
      }),
      ellipsoid(0.94, 0.18, 0.06, 0.09, 0.04, 0.09, { color: red, isMirrored: true, blend: 0.01, glow: 0.2 }),
      // 훈장과 열쇠
      repeat(4, (index) =>
        box(0.36 + index * 0.13, -0.34, 0.45 - index * 0.03, 0.05, 0.06, 0.04, 0.01, {
          color: [red, '#4ab0d8', '#e8e0d0', '#58b070'][index]!,
          blend: 0.01,
        }),
      ),
      repeat(3, (index) =>
        ellipsoid(0.4 + index * 0.15, -0.5, 0.46 - index * 0.03, 0.06, 0.07, 0.03, { color: GOLD, blend: 0.01 }),
      ),
      tube(
        [
          [-0.5, 0.0, 0.34, 0.03],
          [-0.44, -0.46, 0.5, 0.03],
          [-0.36, -0.6, 0.52, 0.03],
        ],
        { color: GOLD, blend: 0.01 },
      ),
      torus(-0.36, -0.7, 0.54, 0.09, 0.03, { color: '#58e8ff', blend: 0.01, rotation: [PI / 2, 0, 0], glow: 0.7 }),
      capsule([-0.36, -0.78, 0.54], [-0.36, -1.06, 0.55], 0.03, 0.03, { color: '#58e8ff', blend: 0.01, glow: 0.7 }),
      [0, 1].map((index) =>
        capsule([-0.36, -0.95 - index * 0.09, 0.55], [-0.26, -0.95 - index * 0.09, 0.55], 0.024, 0.024, {
          color: '#58e8ff',
          blend: 0.01,
          glow: 0.7,
        }),
      ),
      tube(
        [
          [-0.8, -0.05, 0.28, 0.1],
          [0.05, -0.85, 0.5, 0.1],
          [0.72, -1.6, 0.36, 0.1],
        ],
        { ...PAINT, color: red, blend: 0.015 },
      ),
      ellipsoid(0, -0.75, -0.42, 1.0, 1.1, 0.16, { color: '#7a1f30', blend: 0.04 }),
    ],
    upper: (length) => [sculptLimb(length, 0.24, 0.19, navy)],
    fore: (length) => [
      sculptLimb(length * 0.6, 0.19, 0.2, navy),
      capsule([0, -length * 0.58, 0], [0, -length * 0.86, 0], 0.22, 0.24, { color: darkNavy, blend: 0.02 }),
      [0.62, 0.74].map((position) => torus(0, -length * position, 0, 0.235, 0.028, { color: GOLD, blend: 0.01 })),
      sculptLimb(length, 0.1, 0.1, white),
    ],
    hand: { skin: white, width: 1.06, ring: GOLD },
  })
}

export const FIGURES: Record<OpponentId, () => Figure> = {
  coward,
  bluffer,
  charger,
  honest,
  rock,
  ambusher,
  fickle,
  avenger,
  mimic,
  ruler,
}
