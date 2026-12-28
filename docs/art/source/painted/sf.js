/** SF의 문양, 배경, 식탁, 카드 뒷면. 버려진 우주 정거장 */
import {
  PI,
  WIDTH,
  HEIGHT,
  box,
  capsule,
  ellipsoid,
  drawGlow,
  createCanvas,
  nextRandom,
  CARVE,
  torus,
  tube,
  FULL_CIRCLE,
  fillCircle,
  fillEllipse,
  fillPolygon,
} from './kit.js'

const IRON = '#4d5868'
const DARK = '#1c222e'
const STEEL = '#a4b0c0'
/** 피해의 문양: 레이저 총 */
function sculptLaser() {
  const green = '#2f8a58'
  const darkGreen = '#174a34'
  return [
    [
      box(0.35, 0.1, 0, 0.85, 0.26, 0.24, 0.1, { color: IRON }),
      box(0.45, 0.32, 0, 0.6, 0.12, 0.17, 0.05, { color: green, blend: 0.02 }),
      box(1.05, 0.08, 0, 0.24, 0.32, 0.27, 0.08, { color: darkGreen, blend: 0.02 }),
      capsule([-0.4, 0.12, 0], [-1.25, 0.12, 0], 0.17, 0.13, { color: STEEL, blend: 0.02 }),
      [-0.55, -0.78, -1.0].map((x) =>
        torus(x, 0.12, 0, 0.21, 0.055, { color: green, blend: 0.01, rotation: [0, 0, PI / 2] }),
      ),
      capsule([-1.24, 0.12, 0], [-1.42, 0.12, 0], 0.18, 0.21, { color: DARK, blend: 0.01 }),
      ellipsoid(-1.48, 0.12, 0, 0.09, 0.14, 0.14, { color: '#b8ffd0', blend: 0.01, glow: 1 }),
      capsule([0.62, -0.1, 0], [0.92, -0.85, 0], 0.19, 0.21, { color: darkGreen, blend: 0.04 }),
      tube(
        [
          [0.5, -0.12, 0, 0.05],
          [0.3, -0.42, 0, 0.05],
          [0.62, -0.5, 0, 0.05],
        ],
        { color: STEEL, blend: 0.02 },
      ),
      capsule([0.36, -0.12, 0], [0.38, -0.2, 0], 0.06, 0.05, { color: '#e8c040', blend: 0.01 }),
      capsule([0.05, 0.62, 0], [0.8, 0.62, 0], 0.12, 0.12, { color: DARK, blend: 0.01 }),
      capsule([0.2, 0.5, 0], [0.2, 0.36, 0], 0.05, 0.05, { color: STEEL, blend: 0.01 }),
      capsule([0.65, 0.5, 0], [0.65, 0.36, 0], 0.05, 0.05, { color: STEEL, blend: 0.01 }),
      ellipsoid(0.0, 0.62, 0, 0.05, 0.1, 0.1, { color: '#6af0a0', blend: 0.01, glow: 1 }),
      [0, 1, 2, 3].map((index) =>
        box(0.0 + index * 0.2, 0.06, 0.25, 0.055, 0.12, 0.04, 0.02, { color: '#5affa0', blend: 0.01, glow: 0.9 }),
      ),
    ],
    [-1.75, -1.2, -0.5, 1.5, 0.95, 0.5],
  ]
}

/** 자원의 문양: 원자로 */
function sculptReactor() {
  const orange = '#ffb42e'
  const bronze = '#8a5a1c'
  return [
    [
      ellipsoid(0, 0, 0, 0.5, 0.5, 0.5, { color: '#ffe08a', glow: 1 }),
      [0, 1, 2].map((index) =>
        torus(0, 0, 0, 0.95 + index * 0.13, 0.07, {
          color: index === 1 ? STEEL : bronze,
          blend: 0.01,
          rotation: [0.5 + index * 0.75, 0, 0.3 + index * 1.1],
        }),
      ),
      [0, 1, 2].map((index) => {
        const angle = 0.6 + index * 2.1
        return [
          capsule(
            [Math.cos(angle) * 0.5, Math.sin(angle) * 0.5, 0.1],
            [Math.cos(angle) * 1.3, Math.sin(angle) * 1.3, 0],
            0.12,
            0.2,
            {
              color: IRON,
              blend: 0.02,
            },
          ),
          ellipsoid(Math.cos(angle) * 1.4, Math.sin(angle) * 1.4, 0, 0.2, 0.2, 0.2, {
            color: orange,
            blend: 0.02,
            glow: 0.5,
          }),
        ]
      }),
      capsule([0, -1.75, 0], [0, -1.4, 0], 0.75, 0.55, { color: DARK, blend: 0.02 }),
      torus(0, -1.42, 0, 0.62, 0.08, { color: orange, blend: 0.02, glow: 0.2 }),
      [0, 1, 2, 3, 4].map((index) =>
        box((index - 2) * 0.27, -1.72, 0.7 - Math.abs(index - 2) * 0.08, 0.05, 0.16, 0.05, 0.02, {
          color: orange,
          blend: 0.01,
          glow: 0.8,
        }),
      ),
      capsule([0, 1.65, 0], [0, 1.95, 0], 0.4, 0.55, { color: DARK, blend: 0.02 }),
      torus(0, 1.55, 0, 0.42, 0.07, { color: orange, blend: 0.02 }),
    ],
    [-1.75, -2.55, -1.3, 1.75, 2.4, 1.3],
  ]
}

/** 회복의 문양: 나노봇 */
function sculptNanobot() {
  const red = '#c8322e'
  const darkRed = '#7a1a1c'
  return [
    [
      ellipsoid(0, 0.1, 0, 0.85, 0.72, 0.62, { color: red }),
      ellipsoid(0, 0.62, -0.05, 0.6, 0.35, 0.5, { color: '#e8564a', blend: 0.05 }),
      torus(0, 0.02, 0, 0.86, 0.07, { color: darkRed, blend: 0.02, scale: [1, 1, 0.74] }),
      ellipsoid(0.33, 0.3, 0.5, 0.26, 0.26, 0.14, { color: DARK, isMirrored: 1, blend: 0.02 }),
      ellipsoid(0.33, 0.3, 0.6, 0.18, 0.18, 0.09, { color: '#fff4e0', isMirrored: 1, blend: 0.01, glow: 0.9 }),
      ellipsoid(0.29, 0.28, 0.69, 0.07, 0.09, 0.04, {
        operation: 'paint',
        color: '#2a0c10',
        isMirrored: 1,
        blend: 0.02,
      }),
      [0, 1, 2].map((index) => [
        tube(
          [
            [0.7, 0.1 - index * 0.22, 0.1 - index * 0.05, 0.1],
            [1.2, 0.36 - index * 0.36, 0.2, 0.085],
            [1.45 - index * 0.05, -0.2 - index * 0.42, 0.3, 0.05],
          ],
          { color: STEEL, isMirrored: 1, blend: 0.04 },
        ),
        ellipsoid(1.2, 0.36 - index * 0.36, 0.2, 0.12, 0.12, 0.12, { color: darkRed, isMirrored: 1, blend: 0.02 }),
      ]),
      // 손에 든 부품과 빛나는 심장
      tube(
        [
          [0.3, -0.45, 0.35, 0.1],
          [0.42, -0.85, 0.55, 0.08],
          [0.2, -1.05, 0.7, 0.06],
        ],
        { color: STEEL, isMirrored: 1, blend: 0.04 },
      ),
      ellipsoid(0.13, -1.02, 0.72, 0.2, 0.19, 0.13, { color: '#ff6a5a', isMirrored: 1, blend: 0.05, glow: 0.7 }),
      capsule([0.13, -1.1, 0.72], [0, -1.36, 0.72], 0.15, 0.04, {
        color: '#ff6a5a',
        isMirrored: 1,
        blend: 0.05,
        glow: 0.7,
      }),
      capsule([0, 0.9, 0], [0, 1.35, 0.05], 0.05, 0.04, { color: STEEL, blend: 0.03 }),
      ellipsoid(0, 1.44, 0.05, 0.12, 0.12, 0.12, { color: '#ffb0a0', blend: 0.01, glow: 1 }),
    ],
    [-1.75, -1.6, -0.9, 1.75, 1.65, 0.95],
  ]
}

/** 방해의 문양: 해킹 장치 */
function sculptHack() {
  const blue = '#3a68b8'
  const darkBlue = '#1c3466'
  return [
    [
      box(0, 0.35, 0, 1.0, 0.82, 0.3, 0.16, { color: blue }),
      box(0, 0.38, 0.28, 0.86, 0.66, 0.08, 0.06, { color: darkBlue, blend: 0.02 }),
      box(0, 0.38, 0.38, 0.76, 0.56, 0.08, 0.05, { ...CARVE, color: '#071228', blend: 0.02 }),
      box(0, 0.38, 0.29, 0.77, 0.57, 0.03, 0.02, { color: '#0a1c3c', blend: 0.01, glow: 0.3 }),
      // 화면 속 해골
      ellipsoid(0, 0.5, 0.33, 0.32, 0.28, 0.06, { color: '#5ae8ff', blend: 0.01, glow: 0.95 }),
      box(0, 0.24, 0.33, 0.17, 0.11, 0.05, 0.03, { color: '#5ae8ff', blend: 0.03, glow: 0.95 }),
      ellipsoid(0.13, 0.47, 0.4, 0.085, 0.1, 0.08, {
        operation: 'paint',
        color: '#0a1c3c',
        isMirrored: 1,
        blend: 0.01,
      }),
      [-1, 0, 1].map((index) =>
        box(index * 0.09, 0.18, 0.4, 0.013, 0.08, 0.08, 0.005, { operation: 'paint', color: '#0a1c3c', blend: 0.01 }),
      ),
      [0, 1, 2, 3].map((index) =>
        box(index % 2 ? 0.55 : -0.55, 0.7 - index * 0.2, 0.33, 0.13, 0.025, 0.02, 0.01, {
          color: index % 3 ? '#5ae8ff' : '#ff5ac0',
          blend: 0.005,
          glow: 0.9,
        }),
      ),
      capsule([0, -0.45, 0], [0, -0.8, 0], 0.18, 0.2, { color: darkBlue, blend: 0.03 }),
      box(0, -0.98, 0.35, 0.95, 0.09, 0.42, 0.05, { color: blue, blend: 0.03, rotation: [0.3, 0, 0] }),
      Array.from({ length: 21 }, (_, index) =>
        box(
          ((index % 7) - 3) * 0.24,
          -0.86 - Math.floor(index / 7) * 0.075,
          0.2 + Math.floor(index / 7) * 0.23,
          0.09,
          0.035,
          0.08,
          0.02,
          {
            color: index % 5 === 2 ? '#5ae8ff' : STEEL,
            blend: 0.008,
            rotation: [0.3, 0, 0],
            glow: index % 5 === 2 ? 0.8 : 0,
          },
        ),
      ),
      tube(
        [
          [-0.9, 0.0, -0.1, 0.07],
          [-1.35, -0.3, 0, 0.07],
          [-1.2, -1.1, 0.2, 0.07],
          [-1.5, -1.5, 0.3, 0.07],
        ],
        { color: '#d83ab0', blend: 0.02 },
      ),
      tube(
        [
          [0.9, 0.2, -0.1, 0.07],
          [1.4, 0.6, 0, 0.07],
          [1.35, 1.3, 0.1, 0.07],
        ],
        { color: '#e8b83a', blend: 0.02 },
      ),
      capsule([0.5, 1.1, 0], [0.72, 1.6, 0], 0.04, 0.03, { color: STEEL, blend: 0.02 }),
      ellipsoid(0.73, 1.64, 0, 0.08, 0.08, 0.08, { color: '#ff5a5a', blend: 0.01, glow: 1 }),
    ],
    [-1.75, -1.75, -0.6, 1.75, 1.8, 1.05],
  ]
}

/** 문양마다의 모형, 바탕색, 빛, 놓는 자리 */
export const BEASTS = {
  damage: {
    sculpt: sculptLaser,
    background: ['#5ad08a', '#12503a', '#04160f'],
    key: '#f0fff0',
    fill: '#2c5a60',
    rim: '#6affb0',
    rotation: [0.15, 0.42, 0.36],
    y: 0.1,
    x: 0.18,
    scale: 1.16,
    glow: [[40, 470, 300, '#4affa0', 0.8]],
  },
  resource: {
    sculpt: sculptReactor,
    background: ['#ffc85a', '#8a4c10', '#241006'],
    key: '#fff0cc',
    fill: '#5a5468',
    rim: '#ffe08a',
    rotation: [0.15, 0.25, 0],
    y: 0,
    scale: 1.02,
    glow: [[250, 350, 330, '#ffa82e', 0.75]],
  },
  heal: {
    sculpt: sculptNanobot,
    background: ['#ff9a7a', '#8a1f2c', '#260810'],
    key: '#fff4e4',
    fill: '#6a4660',
    rim: '#ffb0a0',
    rotation: [0.1, -0.25, 0.05],
    y: -0.05,
    scale: 1.1,
    glow: [[250, 540, 190, '#ff5a4a', 0.7]],
  },
  disrupt: {
    sculpt: sculptHack,
    background: ['#5ab8f0', '#173c86', '#060f28'],
    key: '#eef6ff',
    fill: '#34508c',
    rim: '#7ae8ff',
    rotation: [0.12, -0.35, 0],
    y: -0.02,
    scale: 1.06,
    glow: [[230, 270, 260, '#3ab8ff', 0.6]],
  },
}

// ── 배경 ──
const drawLamp = (context, x, y, width, height, color, alpha = 0.8) => {
  drawGlow(context, x + width / 2, y + height / 2, Math.max(width, height) * 1.5, color, alpha * 0.6)
  context.fillStyle = color
  context.fillRect(x, y, width, height)
  context.fillStyle = '#ffffffb0'
  context.fillRect(x + width * 0.25, y + height * 0.2, width * 0.5, height * 0.6)
}

/** 창밖의 우주 */
function drawSpace(context, nebula, planet) {
  context.fillStyle = '#04060f'
  context.fillRect(0, 0, WIDTH, HEIGHT)
  for (let index = 0; index < 26; index++)
    drawGlow(
      context,
      nextRandom() * WIDTH,
      nextRandom() * 900,
      160 + nextRandom() * 330,
      nebula[index % nebula.length],
      0.3,
    )
  for (let index = 0; index < 420; index++) {
    context.globalAlpha = 0.3 + nextRandom() * 0.7
    context.fillStyle = index % 5 ? '#ffffff' : '#a8d8ff'
    const radius = 1 + nextRandom() * nextRandom() * 5
    context.fillRect(nextRandom() * WIDTH, nextRandom() * HEIGHT, radius, radius)
  }
  context.globalAlpha = 1
  if (!planet) return
  const [x, y, radius, lightColor, darkColor, drawRing] = planet
  drawGlow(context, x, y, radius * 1.6, lightColor, 0.55)
  context.save()
  context.beginPath()
  context.arc(x, y, radius, 0, FULL_CIRCLE)
  context.clip()
  const gradient = context.createRadialGradient(x - radius * 0.45, y - radius * 0.45, radius * 0.1, x, y, radius)
  gradient.addColorStop(0, lightColor)
  gradient.addColorStop(1, darkColor)
  context.fillStyle = gradient
  context.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  for (let index = 0; index < 16; index++) {
    context.globalAlpha = 0.25
    context.fillStyle = index % 2 ? lightColor : darkColor
    context.beginPath()
    context.ellipse(
      x + (nextRandom() - 0.5) * radius,
      y - radius + index * radius * 0.13,
      radius * (0.6 + nextRandom()),
      radius * 0.05,
      -0.15,
      0,
      FULL_CIRCLE,
    )
    context.fill()
  }
  context.restore()
  context.globalAlpha = 1
  if (drawRing) {
    context.strokeStyle = drawRing
    for (const ringScale of [1.5, 1.66, 1.8]) {
      context.globalAlpha = 0.75
      context.lineWidth = radius * 0.07
      context.beginPath()
      context.ellipse(x, y, radius * ringScale, radius * ringScale * 0.26, -0.3, -0.35, PI + 0.35)
      context.stroke()
    }
    context.globalAlpha = 1
  }
}

/** 위쪽 두 귀퉁이를 깎은 통로의 선 */
const traceOctagon = (context, x, y, width, height) => {
  const corner = Math.min(width, height) * 0.24
  context.moveTo(x - width / 2 + corner, y - height / 2)
  context.lineTo(x + width / 2 - corner, y - height / 2)
  context.lineTo(x + width / 2, y - height / 2 + corner)
  context.lineTo(x + width / 2, y + height / 2)
  context.lineTo(x - width / 2, y + height / 2)
  context.lineTo(x - width / 2, y - height / 2 + corner)
  context.closePath()
}

/** 벽 판의 환기구 */
function drawVent(context, x, y) {
  for (let step = 0; step < 5; step++) context.fillRect(x, y + step * 14, 60, 5)
}

/** 안으로 이어지는 여덟모 통로와 옆 벽 판 */
function drawHall(context, floor, scene) {
  for (let index = 0; index < 150; index++) {
    const x = Math.floor(nextRandom() * 16) * 128
    const y = Math.floor(nextRandom() * 9) * 128
    const width = 128 * (1 + (index % 2))
    const height = 128 * (1 + (index % 3 === 0))
    context.globalAlpha = 0.35
    context.fillStyle = [scene.wall[0], scene.stone, scene.wall[2]][index % 3]
    context.fillRect(x + 4, y + 4, width - 8, height - 8)
    context.globalAlpha = 0.5
    context.fillStyle = scene.edge
    context.fillRect(x + 4, y + 4, width - 8, 3)
    if (index % 4 === 0) drawVent(context, x + 20, y + 30)
  }
  context.globalAlpha = 1
  scene.depth.forEach((color, index) => {
    const width = [1240, 940, 660][index]
    const height = [1080, 860, 640][index]
    const y = floor - height / 2 + 24
    context.fillStyle = scene.wall[2]
    context.beginPath()
    traceOctagon(context, WIDTH / 2, y, width + 60, height + 60)
    context.fill()
    context.strokeStyle = scene.edge
    context.lineWidth = 7
    context.stroke()
    context.fillStyle = color
    context.beginPath()
    traceOctagon(context, WIDTH / 2, y, width, height)
    context.fill()
    if (!scene.strip) return
    for (const side of [-1, 1])
      drawLamp(
        context,
        WIDTH / 2 + side * (width / 2 - 30) - 7,
        y - height * 0.18,
        14,
        height * 0.42,
        scene.strip,
        0.7 - index * 0.15,
      )
  })
  // 관과 전선. 바깥쪽일수록 낮은 곳에서 벽 쪽으로 꺾인다
  for (const side of [-1, 1])
    for (let index = 0; index < 4; index++) {
      const x = WIDTH / 2 + side * (690 + index * 66)
      context.strokeStyle = [scene.stone, scene.wall[2], scene.edge, scene.wall[2]][index]
      context.lineWidth = 34 - index * 5
      context.beginPath()
      context.moveTo(x, 0)
      context.lineTo(x, 300 + index * 90)
      context.lineTo(x + side * 60, 380 + index * 90)
      context.lineTo(x + side * 60, floor)
      context.stroke()
      context.fillStyle = scene.wall[0]
      for (let y = 90; y < floor; y += 220) {
        const shift = y > 340 + index * 90 ? side * 60 : 0
        context.fillRect(x + shift - 24, y, 48, 20)
      }
    }
}

/** 큰 창. 살과 테두리만 그리고 밖은 우주다 */
function drawView(context, floor, scene) {
  drawSpace(context, scene.nebula, scene.planet)
  scene.outside?.(context, floor)
  context.fillStyle = scene.wall[2]
  context.beginPath()
  context.rect(0, 0, WIDTH, HEIGHT)
  traceOctagon(context, WIDTH / 2, 500, 1560, 880)
  context.fill('evenodd')
  context.strokeStyle = scene.stone
  context.lineWidth = 46
  context.beginPath()
  traceOctagon(context, WIDTH / 2, 500, 1540, 860)
  context.stroke()
  context.strokeStyle = scene.edge
  context.lineWidth = 7
  context.beginPath()
  traceOctagon(context, WIDTH / 2, 500, 1500, 820)
  context.stroke()
  for (const x of scene.bars ?? [560, 1488]) {
    context.fillStyle = scene.stone
    context.fillRect(x - 24, 70, 48, 860)
    context.fillStyle = scene.edge
    context.fillRect(x - 24, 70, 7, 860)
    context.fillStyle = scene.wall[2]
    for (let y = 120; y < 900; y += 100) context.fillRect(x - 5, y, 10, 10)
  }
  context.fillStyle = scene.wall[1]
  context.fillRect(0, floor - 90, WIDTH, 90)
  context.fillStyle = scene.edge
  context.fillRect(0, floor - 92, WIDTH, 6)
}

/** 화물 상자 */
const drawCrate = (context, x, y, size, color, edgeColor) => {
  context.fillStyle = color
  context.beginPath()
  context.roundRect(x - size / 2, y - size, size, size, 7)
  context.fill()
  context.strokeStyle = '#0a0d14'
  context.lineWidth = 5
  context.stroke()
  context.fillStyle = '#0a0d1470'
  context.fillRect(x - size * 0.36, y - size * 0.8, size * 0.72, size * 0.5)
  context.fillStyle = edgeColor
  context.fillRect(x - size * 0.4, y - size * 0.16, size * 0.3, size * 0.06)
}

/** 글줄이나 그래프가 뜬 화면 */
const drawScreen = (context, x, y, width, height, color) => {
  drawGlow(context, x + width / 2, y + height / 2, width * 1.1, color, 0.6)
  context.fillStyle = '#0a0e18'
  context.fillRect(x - 9, y - 9, width + 18, height + 18)
  context.fillStyle = '#0c1c30'
  context.fillRect(x, y, width, height)
  context.strokeStyle = color
  context.lineWidth = 4
  const kind = (nextRandom() * 3) | 0
  if (kind === 0) {
    context.beginPath()
    for (let index = 0; index <= 10; index++)
      context.lineTo(x + (index / 10) * width, y + height * (0.25 + nextRandom() * 0.5))
    context.stroke()
  } else if (kind === 1) {
    context.fillStyle = color
    for (let index = 0; index < 6; index++)
      context.fillRect(
        x + width * 0.1,
        y + height * (0.12 + index * 0.14),
        width * (0.2 + nextRandom() * 0.6),
        height * 0.06,
      )
  } else {
    context.beginPath()
    context.arc(x + width / 2, y + height / 2, height * 0.32, 0, FULL_CIRCLE)
    context.moveTo(x + width / 2 - height * 0.4, y + height / 2)
    context.lineTo(x + width / 2 + height * 0.4, y + height / 2)
    context.stroke()
  }
}

/** 상대마다의 배경. frame은 장소의 틀, props는 그 안의 물건 */
export const WALLS = {
  // 폐품 창고
  coward: {
    wall: ['#16343c', '#1f4a50', '#0a171c'],
    stone: '#35626a',
    edge: '#7ab0b0',
    depth: ['#17363e', '#2a5a62', '#4f9a98'],
    strip: '#8af4ff',
    glow: '#8ae8e0',
    frame: drawHall,
    props(context, floor) {
      const colors = ['#4a6a78', '#8a7a4a', '#6a4a44', '#2f4a5a']
      for (let index = 0; index < 26; index++)
        drawCrate(
          context,
          600 + nextRandom() * 850,
          floor - nextRandom() * 120 - Math.abs(nextRandom() - 0.5) * 100,
          70 + nextRandom() * 80,
          colors[index % 4],
          index % 3 ? '#ffd24a' : '#5af0ff',
        )
      for (const [x, length] of [
        [720, 260],
        [900, 160],
        [1260, 210],
        [1370, 330],
      ]) {
        context.strokeStyle = '#0a1014'
        context.lineWidth = 8
        context.beginPath()
        context.moveTo(x, 0)
        context.quadraticCurveTo(x + 26, length / 2, x, length)
        context.stroke()
        drawLamp(context, x - 34, length, 68, 20, '#c8fff4', 0.9)
      }
    },
  },
  // 밀수꾼의 뒷골목 술집
  bluffer: {
    wall: ['#2a1a44', '#432258', '#120a20'],
    stone: '#5a3a78',
    edge: '#c06ac0',
    depth: ['#2c1846', '#5a2264', '#a83a78'],
    strip: '#ff6ad0',
    glow: '#ff8a70',
    frame: drawHall,
    props(context, floor) {
      context.lineWidth = 13
      context.lineCap = 'round'
      const drawNeonSign = (color, shape) => {
        drawGlow(context, ...shape[0], 240, color, 0.75)
        for (const [lineWidth, strokeColor] of [
          [17, color],
          [6, '#fff'],
        ]) {
          context.strokeStyle = strokeColor
          context.lineWidth = lineWidth
          context.beginPath()
          shape[1]()
          context.stroke()
        }
      }
      drawNeonSign('#4ff0ff', [
        [720, 300],
        () => {
          context.ellipse(720, 300, 82, 28, -0.3, 0, FULL_CIRCLE)
          context.moveTo(764, 300)
          context.arc(720, 300, 46, 0, FULL_CIRCLE)
        },
      ])
      drawNeonSign('#ff5ac0', [
        [1330, 250],
        () => {
          context.moveTo(1270, 190)
          context.lineTo(1390, 190)
          context.lineTo(1330, 262)
          context.closePath()
          context.moveTo(1330, 262)
          context.lineTo(1330, 334)
          context.moveTo(1290, 334)
          context.lineTo(1370, 334)
        },
      ])
      drawNeonSign('#ffe05a', [
        [1000, 150],
        () => {
          context.moveTo(1020, 90)
          context.lineTo(970, 160)
          context.lineTo(1030, 160)
          context.lineTo(985, 224)
        },
      ])
      context.fillStyle = '#1a0e28'
      context.fillRect(610, floor - 210, 830, 30)
      context.fillRect(610, floor - 360, 830, 18)
      for (let index = 0; index < 34; index++) {
        const x = 630 + index * 24
        const y = index % 2 ? floor - 210 : floor - 360
        const height = 46 + nextRandom() * 66
        const color = ['#5af0d8', '#ff7ab8', '#ffd05a', '#8a8aff'][(nextRandom() * 4) | 0]
        drawGlow(context, x, y - height / 2, 60, color, 0.35)
        context.fillStyle = color
        context.beginPath()
        context.roundRect(x - 9, y - height, 18, height, 6)
        context.fill()
        context.fillRect(x - 4, y - height - 14, 8, 18)
      }
    },
  },
  // 격납고
  charger: {
    wall: ['#2a1a22', '#4a2228', '#14090e'],
    stone: '#6a3a40',
    edge: '#c86a58',
    depth: ['#3a1820', '#7a2426', '#d0502e'],
    strip: '#ff5a40',
    glow: '#ff5a34',
    frame: drawHall,
    props(context, floor) {
      for (const [x, scale] of [
        [770, 1],
        [1290, 1],
        [1030, 0.82],
      ]) {
        context.save()
        context.translate(x, floor)
        context.scale(scale, scale)
        context.fillStyle = '#1c0d12'
        context.beginPath()
        context.roundRect(-105, -480, 210, 210, 26)
        context.roundRect(-52, -570, 104, 96, 20)
        context.roundRect(-172, -490, 78, 250, 24)
        context.roundRect(94, -490, 78, 250, 24)
        context.roundRect(-92, -280, 72, 280, 14)
        context.roundRect(20, -280, 72, 280, 14)
        context.fill()
        context.strokeStyle = '#8a3430'
        context.lineWidth = 6
        context.stroke()
        drawLamp(context, -32, -532, 64, 13, '#ff4a3a', 1)
        context.fillStyle = '#ff8a4a'
        context.fillRect(-18, -420, 36, 36)
        context.restore()
      }
      for (let index = 0; index < 22; index++) {
        context.fillStyle = index % 2 ? '#e0a030' : '#1a1216'
        fillPolygon(context, [
          [560 + index * 44, floor],
          [604 + index * 44, floor],
          [624 + index * 44, floor - 34],
          [580 + index * 44, floor - 34],
        ])
      }
      for (const x of [700, 1350]) {
        drawGlow(context, x, 130, 330, '#ff2a2a', 0.8)
        context.fillStyle = '#ff5a4a'
        context.beginPath()
        context.arc(x, 130, 34, PI, 0)
        context.fill()
        context.fillStyle = '#2a1016'
        context.fillRect(x - 44, 130, 88, 18)
      }
    },
  },
  // 보안 구역의 유치장
  honest: {
    wall: ['#1a2c4c', '#24406a', '#0b1424'],
    stone: '#3a5a8a',
    edge: '#8ab8e8',
    depth: ['#1c3254', '#2c5284', '#5a94c8'],
    strip: '#a8e0ff',
    glow: '#8ad0ff',
    frame: drawHall,
    props(context, floor) {
      for (const x of [760, 1290]) {
        context.fillStyle = '#0c182c'
        context.fillRect(x - 112, floor - 580, 224, 580)
        drawGlow(context, x, floor - 320, 280, '#3a90ff', 0.6)
        for (let index = 0; index < 7; index++) {
          context.fillStyle = '#6ac8ff'
          context.fillRect(x - 100 + index * 32, floor - 570, 9, 560)
          context.fillStyle = '#e8fbff'
          context.fillRect(x - 98 + index * 32, floor - 570, 4, 560)
        }
        context.strokeStyle = '#5a7aa8'
        context.lineWidth = 16
        context.strokeRect(x - 116, floor - 584, 232, 584)
      }
      drawGlow(context, 1024, 260, 240, '#ffd86a', 0.45)
      context.fillStyle = '#d8a83a'
      context.beginPath()
      for (let index = 0; index < 10; index++) {
        const angle = (index / 10) * PI * 2 - PI / 2
        const radius = index % 2 ? 48 : 108
        context.lineTo(1024 + Math.cos(angle) * radius, 250 + Math.sin(angle) * radius)
      }
      context.fill()
      context.fillStyle = '#24406a'
      fillCircle(context, 1024, 250, 34)
      for (const x of [930, 1050]) drawScreen(context, x, floor - 250, 84, 60, '#8ae0ff')
    },
  },
  // 소행성 갱도
  rock: {
    wall: ['#3a3038', '#5a4440', '#181216'],
    stone: '#7a5a4c',
    edge: '#c89a6a',
    nebula: ['#5a3a8a', '#2a4a8a'],
    glow: '#ffb84a',
    frame(context, floor, scene) {
      drawSpace(context, ['#4a3a8a', '#1a4a7a'], [1290, 300, 150, '#c8a888', '#3a2430'])
      for (let layer = 0; layer < 3; layer++) {
        context.fillStyle = ['#46383e', '#33282e', '#201a20'][layer]
        context.beginPath()
        context.rect(0, 0, WIDTH, HEIGHT)
        const count = 26
        const radiusX = [470, 590, 730][layer]
        const radiusY = [430, 500, 570][layer]
        for (let index = 0; index <= count; index++) {
          const angle = (index / count) * PI * 2
          const jitter = 1 + (nextRandom() - 0.5) * 0.16
          context[index ? 'lineTo' : 'moveTo'](
            WIDTH / 2 + Math.cos(angle) * radiusX * jitter,
            560 + Math.sin(angle) * radiusY * jitter,
          )
        }
        context.fill('evenodd')
      }
      for (let index = 0; index < 170; index++) {
        const angle = nextRandom() * 7
        const radius = 1.05 + nextRandom() * 0.8
        const x = WIDTH / 2 + Math.cos(angle) * 730 * radius
        const y = 560 + Math.sin(angle) * 570 * radius
        const size = 26 + nextRandom() * 74
        context.globalAlpha = 0.5
        context.fillStyle = [scene.stone, scene.wall[0], scene.wall[2]][index % 3]
        fillPolygon(context, [
          [x - size, y],
          [x - size * 0.2, y - size * 0.7],
          [x + size, y - size * 0.1],
          [x + size * 0.3, y + size * 0.6],
        ])
      }
      context.globalAlpha = 1
      context.fillStyle = '#2c2226'
      context.fillRect(0, floor - 60, WIDTH, 60)
    },
    props(context, floor) {
      for (const [x, y, size, angle] of [
        [640, floor, 170, -0.3],
        [730, floor, 110, 0.15],
        [1430, floor, 190, 0.25],
        [1330, floor, 120, -0.2],
        [600, 330, 100, 2.4],
        [1470, 380, 110, -2.3],
      ]) {
        drawGlow(context, x, y - size * 0.4, size * 2.2, '#ffa83a', 0.55)
        for (const tilt of [-0.35, 0, 0.35]) {
          context.save()
          context.translate(x, y)
          context.rotate(angle + tilt)
          context.fillStyle = '#e8902a'
          fillPolygon(context, [
            [-size * 0.15, 0],
            [-size * 0.12, -size * 0.8],
            [0, -size],
            [size * 0.13, -size * 0.74],
            [size * 0.13, 0],
          ])
          context.fillStyle = '#ffe49a'
          fillPolygon(context, [
            [-size * 0.12, -size * 0.8],
            [0, -size],
            [-size * 0.02, 0],
            [-size * 0.12, 0],
          ])
          context.restore()
        }
      }
      context.fillStyle = '#4a4650'
      for (const x of [560, 1488]) {
        context.fillRect(x - 26, 120, 52, floor - 120)
        context.fillStyle = '#3a3640'
      }
      context.fillRect(540, 110, 970, 46)
      for (let index = 0; index < 20; index++) {
        context.fillStyle = index % 2 ? '#e0a832' : '#1e1a20'
        fillPolygon(context, [
          [540 + index * 48, 156],
          [588 + index * 48, 156],
          [608 + index * 48, 122],
          [560 + index * 48, 122],
        ])
      }
      for (const x of [760, 1024, 1290]) drawLamp(context, x - 40, 156, 80, 20, '#ffeeb0', 0.8)
    },
  },
  // 환풍구 위의 저격 자리
  ambusher: {
    wall: ['#142a2c', '#1c4040', '#081214'],
    stone: '#2c5650',
    edge: '#5ac0a0',
    depth: ['#122a2a', '#184440', '#2c7a64'],
    glow: '#5affa0',
    frame: drawHall,
    props(context, floor) {
      drawGlow(context, 1024, 380, 420, '#6affb0', 0.6)
      context.fillStyle = '#0a1616'
      fillCircle(context, 1024, 400, 290)
      context.strokeStyle = '#3a7a6a'
      context.lineWidth = 24
      context.stroke()
      for (let index = 0; index < 6; index++) {
        context.save()
        context.translate(1024, 400)
        context.rotate((index * PI) / 3 + 0.3)
        context.fillStyle = index % 2 ? '#3f8a76' : '#2c6456'
        context.beginPath()
        context.moveTo(-14, 0)
        context.quadraticCurveTo(-90, -150, -40, -262)
        context.lineTo(60, -250)
        context.quadraticCurveTo(20, -130, 14, 0)
        context.fill()
        context.restore()
      }
      context.fillStyle = '#8af4c0'
      fillCircle(context, 1024, 400, 34)
      context.save()
      context.globalCompositeOperation = 'screen'
      for (let index = 0; index < 6; index++) {
        const angle = (index * PI) / 3 + 0.8
        context.globalAlpha = 0.2
        context.fillStyle = '#6affb0'
        fillPolygon(context, [
          [1024, 400],
          [1024 + Math.cos(angle) * 1200, 400 + Math.sin(angle) * 1200],
          [1024 + Math.cos(angle + 0.22) * 1200, 400 + Math.sin(angle + 0.22) * 1200],
        ])
      }
      context.restore()
      context.strokeStyle = '#ff3a44'
      context.lineWidth = 4
      context.globalAlpha = 0.75
      context.beginPath()
      context.moveTo(560, floor - 120)
      context.lineTo(1500, 220)
      context.moveTo(1480, floor - 200)
      context.lineTo(600, 300)
      context.stroke()
      context.globalAlpha = 1
    },
  },
  // 멋대로 켜지는 통신실
  fickle: {
    wall: ['#241a48', '#38246a', '#0e0a20'],
    stone: '#4a3a88',
    edge: '#a87aff',
    depth: ['#261a4c', '#3c2470', '#6a3aa0'],
    glow: '#ff5ae0',
    frame: drawHall,
    props(context, floor) {
      const colors = ['#ff4fc8', '#4ff0e8', '#ffe04a', '#6af07a', '#8a9aff']
      for (let row = 0; row < 5; row++)
        for (let index = 0; index < 6; index++) {
          const width = 118 + nextRandom() * 30
          const height = 84 + nextRandom() * 22
          context.save()
          context.translate(590 + index * 158 + nextRandom() * 20, floor - 170 - row * 142 + nextRandom() * 16)
          context.rotate((nextRandom() - 0.5) * 0.14)
          drawScreen(context, 0, 0, width, height, colors[(row * 3 + index * 2) % 5])
          context.restore()
        }
      for (let index = 0; index < 16; index++) {
        context.strokeStyle = colors[index % 5]
        context.lineWidth = 7
        context.globalAlpha = 0.8
        const x = 600 + nextRandom() * 850
        context.beginPath()
        context.moveTo(x, 0)
        context.bezierCurveTo(x + 60, 200, x - 80, 420 + nextRandom() * 200, x + (nextRandom() - 0.5) * 260, floor)
        context.stroke()
      }
      context.globalAlpha = 1
    },
  },
  // 찢겨 나간 선체
  avenger: {
    wall: ['#1c2234', '#2c3450', '#0a0c16'],
    stone: '#46506e',
    edge: '#8a9ac0',
    nebula: ['#8a2a4a', '#2a3a8a', '#b04a3a'],
    glow: '#ff4a4a',
    frame(context, floor, scene) {
      drawSpace(context, scene.nebula, [800, 330, 190, '#e07a5a', '#4a1426'])
      for (let index = 0; index < 40; index++) {
        const x = 500 + nextRandom() * 1050
        const y = 120 + nextRandom() * 700
        const size = 10 + nextRandom() * 40
        context.save()
        context.translate(x, y)
        context.rotate(nextRandom() * 7)
        context.fillStyle = index % 2 ? '#3a4460' : '#6a7694'
        context.fillRect(-size, -size * 0.3, size * 2, size * 0.6)
        context.restore()
      }
      context.fillStyle = scene.wall[1]
      context.beginPath()
      context.rect(0, 0, WIDTH, HEIGHT)
      const count = 34
      for (let index = 0; index <= count; index++) {
        const angle = (index / count) * PI * 2
        const jitter = index % 2 ? 0.86 + nextRandom() * 0.1 : 1.05 + nextRandom() * 0.16
        context[index ? 'lineTo' : 'moveTo'](
          WIDTH / 2 + Math.cos(angle) * 610 * jitter,
          470 + Math.sin(angle) * 440 * jitter,
        )
      }
      context.fill('evenodd')
      context.strokeStyle = '#ff6a4a'
      context.lineWidth = 9
      context.stroke()
      context.strokeStyle = scene.edge
      context.lineWidth = 4
      context.stroke()
      for (let index = 0; index < 60; index++) {
        const x = nextRandom() < 0.5 ? nextRandom() * 380 : WIDTH - nextRandom() * 380
        const y = Math.floor(nextRandom() * 9) * 120
        context.globalAlpha = 0.45
        context.fillStyle = index % 2 ? scene.stone : scene.wall[2]
        context.fillRect(x, y + 4, 150, 112)
      }
      context.globalAlpha = 1
      context.fillStyle = scene.wall[2]
      context.fillRect(0, floor - 40, WIDTH, 40)
    },
    props(context, floor) {
      for (let index = 0; index < 12; index++) {
        const side = index % 2 ? 1 : -1
        const x = 1024 + side * (430 + nextRandom() * 110)
        const y = 120 + nextRandom() * 300
        context.strokeStyle = ['#e04a4a', '#4a5a8a', '#d8a83a'][index % 3]
        context.lineWidth = 9
        context.beginPath()
        context.moveTo(x + side * 90, y - 90)
        context.quadraticCurveTo(x, y, x - side * 20, y + 140 + nextRandom() * 160)
        context.stroke()
        if (index % 3 === 0) drawGlow(context, x - side * 20, y + 220, 120, '#ffd86a', 0.7)
      }
      for (const x of [690, 1360]) {
        drawGlow(context, x, floor - 60, 330, '#ff2a34', 0.75)
        drawLamp(context, x - 30, floor - 90, 60, 22, '#ff5a5a', 1)
      }
    },
  },
  // 복제실
  mimic: {
    wall: ['#33465a', '#4a647a', '#162230'],
    stone: '#6a889e',
    edge: '#c8e4f0',
    depth: ['#30485c', '#4e7890', '#94c8d8'],
    strip: '#e8fbff',
    glow: '#b8f0ff',
    frame: drawHall,
    props(context, floor) {
      for (const [x, scale] of [
        [1024, 0.8],
        [720, 1],
        [1330, 1],
        [880, 0.72],
        [1170, 0.72],
      ]) {
        const width = 170 * scale
        const height = 620 * scale
        const y = floor - 10
        drawGlow(context, x, y - height / 2, 330 * scale, '#6ae8ff', 0.6)
        context.fillStyle = '#7adcf0'
        context.globalAlpha = 0.75
        context.beginPath()
        context.roundRect(x - width / 2, y - height, width, height, 60 * scale)
        context.fill()
        context.globalAlpha = 1
        context.fillStyle = '#2f6a86'
        fillEllipse(context, x, y - height * 0.72, 30 * scale, 38 * scale)
        context.beginPath()
        context.roundRect(x - 50 * scale, y - height * 0.65, 100 * scale, 190 * scale, 40 * scale)
        context.roundRect(x - 40 * scale, y - height * 0.38, 34 * scale, 190 * scale, 14 * scale)
        context.roundRect(x + 6 * scale, y - height * 0.38, 34 * scale, 190 * scale, 14 * scale)
        context.fill()
        context.fillStyle = '#e8ffff'
        for (let index = 0; index < 9; index++) {
          context.globalAlpha = 0.7
          fillCircle(
            context,
            x + (nextRandom() - 0.5) * width * 0.7,
            y - nextRandom() * height * 0.9,
            4 + nextRandom() * 6,
          )
        }
        context.globalAlpha = 1
        context.fillRect(x - width * 0.38, y - height * 0.9, 10 * scale, height * 0.75)
        context.fillStyle = '#22364a'
        context.fillRect(x - width * 0.6, y - height - 24 * scale, width * 1.2, 46 * scale)
        context.fillRect(x - width * 0.6, y - 50 * scale, width * 1.2, 60 * scale)
        drawLamp(context, x - 26 * scale, y - 34 * scale, 52 * scale, 14 * scale, '#ff6a6a', 0.7)
      }
    },
  },
  // 함교
  ruler: {
    wall: ['#1c1c44', '#2a2a60', '#0a0a1e'],
    stone: '#40408a',
    edge: '#d8b04a',
    nebula: ['#5a2aa0', '#2a4ac0', '#a03a8a'],
    planet: [1040, 330, 250, '#b87aff', '#22124a', '#f0c87a'],
    bars: [470, 1578],
    glow: '#a88aff',
    frame: drawView,
    outside(context) {
      for (const [x, y, scale] of [
        [700, 210, 1],
        [600, 420, 0.7],
        [1430, 190, 0.85],
        [1500, 470, 0.6],
        [780, 560, 0.5],
      ]) {
        context.save()
        context.translate(x, y)
        context.scale(scale, scale)
        context.fillStyle = '#2a3052'
        fillPolygon(context, [
          [-120, 0],
          [40, -30],
          [110, -16],
          [110, 22],
          [40, 30],
        ])
        context.fillStyle = '#6a78b0'
        context.fillRect(20, -52, 50, 24)
        context.fillStyle = '#ffe49a'
        for (let index = 0; index < 6; index++) context.fillRect(-50 + index * 24, -4, 10, 7)
        context.restore()
        drawGlow(context, x + 118 * scale, y, 90 * scale, '#5ad8ff', 0.9)
      }
    },
    props(context, floor) {
      for (const side of [-1, 1]) {
        const x = 1024 + side * 390
        context.fillStyle = '#6a1f34'
        context.beginPath()
        context.moveTo(x - 66, 60)
        context.lineTo(x + 66, 60)
        context.lineTo(x + 60, 520)
        context.lineTo(x, 460)
        context.lineTo(x - 60, 520)
        context.fill()
        context.strokeStyle = '#e0b04a'
        context.lineWidth = 7
        context.stroke()
        context.lineWidth = 9
        context.beginPath()
        context.arc(x, 220, 34, 0.8, PI * 2 + PI - 0.8)
        context.moveTo(x - 44, 268)
        context.lineTo(x - 20, 246)
        context.moveTo(x + 44, 268)
        context.lineTo(x + 20, 246)
        context.stroke()
      }
      context.fillStyle = '#12123a'
      context.beginPath()
      context.moveTo(780, floor)
      context.lineTo(840, floor - 460)
      context.quadraticCurveTo(1024, floor - 560, 1208, floor - 460)
      context.lineTo(1268, floor)
      context.fill()
      context.strokeStyle = '#e0b04a'
      context.lineWidth = 9
      context.stroke()
      for (let index = 0; index < 4; index++)
        for (const side of [-1, 1])
          drawScreen(
            context,
            1024 + side * (330 + index * 104) - 42,
            floor - 170 + index * 8,
            84,
            58,
            index % 2 ? '#8a9aff' : '#5af0ff',
          )
    },
  },
}

/** 회로가 지나는 금속 식탁 */
export function drawTable() {
  const SIZE = 1400
  const canvas = createCanvas(SIZE, SIZE)
  const context = canvas.getContext('2d')
  const center = SIZE / 2
  context.fillStyle = '#1a2638'
  context.fillRect(0, 0, SIZE, SIZE)
  for (let index = 0; index < 230; index++) {
    const cell = 70
    const x = Math.floor(nextRandom() * 20) * cell
    const y = Math.floor(nextRandom() * 20) * cell
    const width = cell * (1 + (index % 3))
    const height = cell * (1 + (index % 2))
    context.fillStyle = ['#223248', '#1c2a3e', '#2a3c54', '#182436'][index % 4]
    context.fillRect(x + 3, y + 3, width - 6, height - 6)
    context.fillStyle = '#3f587440'
    context.fillRect(x + 3, y + 3, width - 6, 3)
  }
  context.strokeStyle = '#2c6a86'
  context.lineWidth = 4
  for (let index = 0; index < 60; index++) {
    let x = Math.floor(nextRandom() * 40) * 35
    let y = Math.floor(nextRandom() * 40) * 35
    context.beginPath()
    context.moveTo(x, y)
    for (let step = 0; step < 4; step++) {
      const distance = 35 * (1 + ((nextRandom() * 4) | 0))
      const direction = (nextRandom() * 4) | 0
      x += [distance, -distance, distance, 0][direction]
      y += [distance, distance, 0, distance][direction]
      context.lineTo(x, y)
    }
    context.stroke()
    context.beginPath()
    context.arc(x, y, 8, 0, FULL_CIRCLE)
    context.fillStyle = '#4ab8d8'
    context.fill()
  }
  const drawRing = (radius, lineWidth, color) => {
    context.strokeStyle = color
    context.lineWidth = lineWidth
    context.beginPath()
    context.arc(center, center, radius, 0, FULL_CIRCLE)
    context.stroke()
  }
  drawRing(center - 14, 28, '#55708c')
  drawRing(center - 32, 6, '#7af0ff')
  drawRing(center - 96, 88, '#0e1826')
  drawRing(center - 144, 8, '#3aa8c8')
  for (let index = 0; index < 96; index++) {
    const angle = (index / 96) * PI * 2
    context.save()
    context.translate(center + Math.cos(angle) * (center - 86), center + Math.sin(angle) * (center - 86))
    context.rotate(angle)
    if (index % 8 === 0) {
      context.fillStyle = '#7af0ff'
      context.fillRect(-30, -6, 60, 12)
    } else {
      context.fillStyle = index % 2 ? '#2c6a86' : '#1c4258'
      context.fillRect(-14, -6, 28, 12)
    }
    context.restore()
  }
  drawGlow(context, center, 260, 620, '#3a90b8', 0.45)
  return canvas
}

/** 벌집 무늬 한 칸의 테두리 */
function strokeHexagon(context, centerX, centerY, radius) {
  context.beginPath()
  for (let corner = 0; corner < 6; corner++) {
    const angle = (corner * PI) / 3 + PI / 6
    context.lineTo(centerX + Math.cos(angle) * radius, centerY + Math.sin(angle) * radius)
  }
  context.closePath()
  context.stroke()
}

/** 벌집 바탕에 원자가 그려진 카드 뒷면 */
export function drawCardBack() {
  const width = 500
  const height = 700
  const canvas = createCanvas(width, height)
  const context = canvas.getContext('2d')
  const x = width / 2
  const y = height / 2
  const cyan = '#6af0ff'
  const gradient = context.createRadialGradient(x, y, 30, x, y, 420)
  gradient.addColorStop(0, '#2458a0')
  gradient.addColorStop(1, '#08142e')
  context.fillStyle = gradient
  context.fillRect(0, 0, width, height)
  context.strokeStyle = '#2f6ab0'
  context.lineWidth = 4
  for (let row = -1; row < 13; row++)
    for (let index = -1; index < 9; index++) {
      strokeHexagon(context, index * 62 + (row % 2) * 31, row * 54, 34)
    }
  context.strokeStyle = '#0a1020'
  context.lineWidth = 44
  context.strokeRect(0, 0, width, height)
  context.strokeStyle = '#a8bcd0'
  context.lineWidth = 12
  context.strokeRect(34, 34, width - 68, height - 68)
  context.strokeStyle = cyan
  context.lineWidth = 4
  context.strokeRect(54, 54, width - 108, height - 108)
  drawGlow(context, x, y, 260, '#3ab8ff', 0.7)
  context.fillStyle = '#0a1a38'
  fillCircle(context, x, y, 128)
  context.strokeStyle = '#a8bcd0'
  context.lineWidth = 12
  context.stroke()
  context.strokeStyle = cyan
  context.lineWidth = 9
  for (const tilt of [0.5, -0.5]) {
    context.beginPath()
    context.ellipse(x, y, 176, 56, tilt, 0, FULL_CIRCLE)
    context.stroke()
  }
  context.fillStyle = '#e8b04a'
  fillCircle(context, x, y, 58)
  context.fillStyle = '#fff0b8'
  fillCircle(context, x - 18, y - 20, 20)
  for (const [nodeX, nodeY] of [
    [x - 150, y - 90],
    [x + 150, y - 90],
    [x, 128],
    [x, height - 128],
  ]) {
    drawGlow(context, nodeX, nodeY, 70, cyan, 0.8)
    context.fillStyle = '#e8ffff'
    fillCircle(context, nodeX, nodeY, 13)
  }
  return canvas
}
