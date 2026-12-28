/** 아포칼립스의 문양, 배경, 식탁, 카드 뒷면. 모래에 묻힌 도시와 황무지 */
import {
  PI,
  WIDTH,
  HEIGHT,
  box,
  capsule,
  ellipsoid,
  drawFlame,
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

const IRON = '#5a5856'
const STEEL = '#a8a8a4'
const RUST = '#a4532a'
/** 피해의 문양: 화염병 */
function sculptFirebomb() {
  const green = '#4c8a34'
  const darkGreen = '#2a5420'
  return [
    [
      capsule([0, -1.0, 0], [0, 0.05, 0], 0.5, 0.5, { color: green }),
      capsule([0, 0.2, 0], [0, 0.72, 0], 0.42, 0.17, { color: green, blend: 0.12 }),
      capsule([0, 0.7, 0], [0, 1.05, 0], 0.17, 0.17, { color: darkGreen, blend: 0.03 }),
      torus(0, 1.0, 0, 0.17, 0.06, { color: green, blend: 0.02 }),
      box(0, -0.45, 0.42, 0.33, 0.3, 0.1, 0.04, { color: '#e8d8a8', blend: 0.01 }),
      tube(
        [
          [0, -0.52, 0.53, 0.15],
          [0.04, -0.38, 0.53, 0.11],
          [-0.02, -0.2, 0.53, 0.02],
        ],
        { operation: 'paint', color: '#c8402a', blend: 0.012 },
      ),
      capsule([-0.34, -0.9, 0.28], [-0.34, 0.1, 0.28], 0.04, 0.03, {
        operation: 'paint',
        color: '#c8f09a',
        blend: 0.02,
        glow: 0.4,
      }),
      // 불붙은 헝겊
      tube(
        [
          [0, 1.05, 0, 0.14],
          [0.1, 1.3, 0.05, 0.15],
          [0.36, 1.38, 0.1, 0.12],
          [0.5, 1.2, 0.14, 0.06],
        ],
        { color: '#d8c8a4', blend: 0.03 },
      ),
      [
        [0, 0.62, 0.24],
        [0.2, 0.5, 0.18],
        [-0.18, 0.42, 0.17],
        [0.42, 0.36, 0.13],
      ].map(([x, height, radius], index) =>
        tube(
          [
            [0.14 + x * 0.6, 1.32, 0.02, radius],
            [0.1 + x, 1.32 + height * 0.6, 0.04, radius * 0.8],
            [0.2 + x * 1.1, 1.36 + height * 1.35, 0.02, 0.02],
          ],
          { color: index % 2 ? '#ffd84a' : '#ff9a2e', blend: 0.05, glow: 0.9 },
        ),
      ),
    ],
    [-0.95, -1.7, -0.7, 1.15, 2.4, 0.75],
  ]
}

/** 자원의 문양: 연료통 */
function sculptFuel() {
  const orange = '#d8862a'
  const darkOrange = '#8a4c14'
  return [
    [
      box(0, -0.2, 0, 0.95, 1.05, 0.36, 0.16, { color: orange }),
      box(-0.2, 0.86, 0, 0.55, 0.1, 0.24, 0.06, { color: orange, blend: 0.05 }),
      [
        [-0.62, 1.12],
        [0.24, 1.12],
      ].map(([x, y]) => capsule([x, 0.82, 0], [x, y, 0], 0.1, 0.1, { color: darkOrange, blend: 0.03 })),
      capsule([-0.62, 1.16, 0], [0.24, 1.16, 0], 0.11, 0.11, { color: darkOrange, blend: 0.03 }),
      capsule([0.6, 0.8, 0], [0.92, 1.24, 0], 0.2, 0.17, { color: IRON, blend: 0.02 }),
      torus(0.76, 1.02, 0, 0.19, 0.05, { color: STEEL, blend: 0.01, rotation: [0, 0, -0.63] }),
      tube(
        [
          [0.9, 1.22, 0, 0.12],
          [1.16, 1.5, 0, 0.1],
          [1.4, 1.42, 0, 0.09],
        ],
        { color: STEEL, blend: 0.02 },
      ),
      // 눌러 만든 X자 무늬와 불꽃 표지
      [1, -1].map((side) =>
        capsule([-0.72, side * 0.75 - 0.2, 0.36], [0.72, -side * 0.75 - 0.2, 0.36], 0.075, 0.075, {
          color: darkOrange,
          blend: 0.05,
        }),
      ),
      ellipsoid(0, -0.2, 0.38, 0.4, 0.4, 0.12, { color: '#2a1a10', blend: 0.02 }),
      tube(
        [
          [0, -0.42, 0.5, 0.17],
          [0.04, -0.2, 0.5, 0.14],
          [-0.02, 0.1, 0.5, 0.02],
        ],
        { color: '#ffd84a', blend: 0.02, glow: 0.8 },
      ),
      capsule([0.12, -0.36, 0.5], [0.2, -0.08, 0.5], 0.1, 0.02, { color: '#ff9a2e', blend: 0.04, glow: 0.8 }),
      box(0, -1.2, 0, 1.0, 0.08, 0.4, 0.05, { color: darkOrange, blend: 0.02 }),
      ellipsoid(0.62, -0.9, 0.32, 0.25, 0.2, 0.1, { operation: 'paint', color: RUST, blend: 0.12 }),
      ellipsoid(-0.6, 0.55, 0.32, 0.2, 0.2, 0.1, { operation: 'paint', color: '#f8b85a', blend: 0.12 }),
      tube(
        [
          [1.42, 1.34, 0, 0.09],
          [1.44, 1.14, 0, 0.12],
          [1.44, 1.04, 0, 0.09],
        ],
        { color: '#ffc23a', blend: 0.02, glow: 0.5 },
      ),
    ],
    [-1.3, -1.6, -0.6, 1.75, 1.8, 0.75],
  ]
}

/** 회복의 문양: 구급상자 */
function sculptMedkit() {
  const cream = '#e4dcc4'
  const red = '#c8302a'
  const darkRed = '#8a1c1c'
  return [
    [
      box(0, -0.3, 0, 1.15, 0.8, 0.42, 0.14, { color: red }),
      box(0, 0.12, 0, 1.18, 0.05, 0.45, 0.03, { color: darkRed, blend: 0.01 }),
      box(0.72, 0.12, 0.42, 0.13, 0.17, 0.07, 0.03, { color: STEEL, isMirrored: 1, blend: 0.01 }),
      tube(
        [
          [-0.42, 0.45, 0, 0.09],
          [-0.36, 0.84, 0, 0.09],
          [0.36, 0.84, 0, 0.09],
          [0.42, 0.45, 0, 0.09],
        ],
        { color: IRON, blend: 0.03 },
      ),
      ellipsoid(0, -0.42, 0.4, 0.54, 0.52, 0.1, { color: cream, blend: 0.01 }),
      ellipsoid(0.15, -0.32, 0.5, 0.19, 0.18, 0.08, { color: '#ff5a4a', isMirrored: 1, blend: 0.04, glow: 0.4 }),
      capsule([0.16, -0.4, 0.5], [0, -0.68, 0.5], 0.14, 0.04, {
        color: '#ff5a4a',
        isMirrored: 1,
        blend: 0.05,
        glow: 0.4,
      }),
      [
        [1.0, 0.3],
        [1.0, -0.95],
      ].map(([x, y]) => box(x, y, 0.3, 0.2, 0.16, 0.18, 0.06, { color: darkRed, isMirrored: 1, blend: 0.02 })),
      // 풀린 붕대
      capsule([-1.0, -1.15, 0.6], [-1.0, -0.8, 0.6], 0.3, 0.3, { color: cream, blend: 0.02 }),
      torus(-1.0, -0.6, 0.6, 0.17, 0.05, { color: '#b8ae94', blend: 0.02 }),
      tube(
        [
          [-0.8, -1.3, 0.7, 0.1],
          [-0.2, -1.42, 0.8, 0.1],
          [0.5, -1.28, 0.75, 0.1],
          [1.2, -1.45, 0.6, 0.06],
        ],
        { color: cream, blend: 0.03 },
      ),
      ellipsoid(0.5, 0.46, 0.3, 0.3, 0.1, 0.16, { operation: 'paint', color: '#e8685a', blend: 0.1 }),
    ],
    [-1.5, -1.75, -0.7, 1.5, 1.15, 1.15],
  ]
}

/** 방해의 문양: 덫 */
function sculptTrap() {
  const blue = '#5a7ea8'
  const darkBlue = '#2c4668'
  const sculptTooth = (x, z, index) =>
    capsule([x, 0.0, z], [x * 0.82, 0.5, z * 0.72], 0.13, 0.012, { color: index % 2 ? STEEL : '#d0d8e0', blend: 0.02 })
  return [
    [
      torus(0, -0.06, 0, 1.12, 0.12, { color: blue }),
      Array.from({ length: 16 }, (_, index) => {
        const angle = (index / 16) * PI * 2
        return Math.abs(Math.cos(angle)) > 0.95
          ? []
          : sculptTooth(Math.cos(angle) * 1.14, Math.sin(angle) * 1.14, index)
      }),
      capsule([-1.35, -0.08, 0], [1.35, -0.08, 0], 0.1, 0.1, { color: darkBlue, blend: 0.03 }),
      capsule([0, -0.12, -1.1], [0, -0.12, 1.1], 0.08, 0.08, { color: darkBlue, blend: 0.03 }),
      capsule([0, -0.05, 0], [0, 0.05, 0], 0.42, 0.38, { color: blue, blend: 0.02 }),
      torus(0, 0.06, 0, 0.3, 0.04, { color: '#e0b04a', blend: 0.02 }),
      ellipsoid(0, 0.1, 0, 0.14, 0.05, 0.14, { color: '#ff5a3a', blend: 0.01, glow: 0.7 }),
      ellipsoid(1.34, 0, 0, 0.23, 0.17, 0.25, { color: darkBlue, isMirrored: 1, blend: 0.03 }),
      Array.from({ length: 6 }, (_, index) =>
        torus(0.2 + index * 0.24, -0.14 - index * 0.1, 1.3 + index * 0.1, 0.13, 0.045, {
          color: index % 2 ? STEEL : IRON,
          blend: 0.01,
          rotation: [index % 2 ? PI / 2 : 0.2, 0, 0.3],
        }),
      ),
    ],
    [-1.75, -0.95, -1.4, 1.75, 0.7, 2.15],
  ]
}

/** 문양마다의 모형, 바탕색, 빛, 놓는 자리 */
export const BEASTS = {
  damage: {
    sculpt: sculptFirebomb,
    background: ['#a8b04a', '#3f5a1e', '#101a08'],
    key: '#fff2c0',
    fill: '#4a5a44',
    rim: '#ffc85a',
    rotation: [0.1, 0.25, -0.24],
    y: -0.38,
    x: -0.05,
    scale: 1.02,
    glow: [[330, 130, 250, '#ff8a2a', 0.75]],
  },
  resource: {
    sculpt: sculptFuel,
    background: ['#ffc26a', '#8a5020', '#2a1408'],
    key: '#fff0cc',
    fill: '#5a4a5a',
    rim: '#ffe08a',
    rotation: [0.12, -0.35, 0.05],
    y: -0.05,
    x: -0.1,
    scale: 1.06,
    glow: [[230, 360, 230, '#ff9a2e', 0.5]],
  },
  heal: {
    sculpt: sculptMedkit,
    background: ['#f0a878', '#8a2a24', '#28090a'],
    key: '#fff4e0',
    fill: '#6a4a58',
    rim: '#ffd0a0',
    rotation: [0.24, -0.36, 0.04],
    y: 0.25,
    scale: 1.08,
    glow: [[250, 370, 230, '#ff5a4a', 0.4]],
  },
  disrupt: {
    sculpt: sculptTrap,
    background: ['#a8c4d4', '#3a5878', '#101a2a'],
    key: '#fff4e0',
    fill: '#3c5078',
    rim: '#ffd8a0',
    rotation: [0.82, 0.3, 0.05],
    y: 0.15,
    scale: 1.1,
    glow: [[250, 340, 200, '#ff8a5a', 0.4]],
  },
}

// ── 배경 ──
/** 위가 부서진 건물 하나. 가장 먼 줄에는 창을 내지 않는다 */
function drawRuin(context, x, y, width, height, color, windowColor) {
  context.fillStyle = color
  fillPolygon(context, [
    [x, y],
    [x + (nextRandom() - 0.5) * 30, y - height],
    [x + width * 0.3, y - height - 40 * nextRandom()],
    [x + width * 0.5, y - height + 50 * nextRandom()],
    [x + width * 0.8, y - height - 20 * nextRandom()],
    [x + width, y - height + 70 * nextRandom()],
    [x + width, y],
  ])
  if (!windowColor) return

  context.fillStyle = windowColor
  for (let step = 0; step < 12; step++) {
    if (nextRandom() >= 0.6) continue
    const windowX = x + 12 + (step % 3) * width * 0.28
    const windowY = y - height + 80 + Math.floor(step / 3) * 46
    context.fillRect(windowX, windowY, width * 0.13, 22)
  }
}

/** 모래바람 부는 하늘과 무너진 도시의 그림자 */
function drawWasteland(context, floor, scene) {
  const gradient = context.createLinearGradient(0, 0, 0, floor)
  scene.sky.forEach((color, index) => gradient.addColorStop(index / (scene.sky.length - 1), color))
  context.fillStyle = gradient
  context.fillRect(0, 0, WIDTH, HEIGHT)
  if (scene.sun) {
    const [x, y, radius, color] = scene.sun
    drawGlow(context, x, y, radius * 5, color, 0.7)
    context.fillStyle = '#fff2cc'
    fillCircle(context, x, y, radius)
  }
  for (let index = 0; index < 40; index++) {
    context.globalAlpha = 0.14
    context.fillStyle = index % 2 ? scene.sky[0] : '#fff0d0'
    context.beginPath()
    context.ellipse(
      nextRandom() * WIDTH,
      nextRandom() * 620,
      200 + nextRandom() * 330,
      12 + nextRandom() * 34,
      -0.06,
      0,
      FULL_CIRCLE,
    )
    context.fill()
  }
  context.globalAlpha = 1
  for (let layer = 0; layer < 3; layer++) {
    for (let index = 0; index < 17; index++) {
      const x = index * 128 + nextRandom() * 60 - 30
      const width = 70 + nextRandom() * 90
      const height = [430, 330, 190][layer] * (0.4 + nextRandom() * 0.75)
      const y = floor - 70 + layer * 10
      drawRuin(context, x, y, width, height, scene.city[layer], scene.city[layer - 1])
    }
  }
  context.fillStyle = scene.sand
  context.beginPath()
  context.moveTo(0, HEIGHT)
  context.lineTo(0, floor - 90)
  for (let index = 0; index <= 8; index++)
    context.quadraticCurveTo(
      index * 256 - 128,
      floor - 90 - (index % 2 ? 50 : -14),
      index * 256,
      floor - 76 + nextRandom() * 20,
    )
  context.lineTo(WIDTH, HEIGHT)
  context.fill()
}

/** 골이 진 철판의 주름 */
function drawRidges(context, width, height) {
  for (let x = -width / 2; x < width / 2; x += 20) context.fillRect(x, -height / 2, 8, height)
}

/** 고철판을 이어 붙인 벽. 틈으로 빛이 샌다 */
function drawShack(context, floor, scene) {
  for (let index = 0; index < 90; index++) {
    const x = (index % 15) * 142 + nextRandom() * 34 - 20
    const y = Math.floor(index / 15) * 176 + nextRandom() * 30 - 20
    const width = 150 + nextRandom() * 60
    const height = 186 + nextRandom() * 30
    context.save()
    context.translate(x + width / 2, y + height / 2)
    context.rotate((nextRandom() - 0.5) * 0.08)
    const color = [scene.wall[0], scene.wall[1], scene.stone, scene.wall[2]][(nextRandom() * 4) | 0]
    context.fillStyle = color
    context.fillRect(-width / 2, -height / 2, width, height)
    context.fillStyle = '#00000038'
    if (index % 3) drawRidges(context, width, height)
    context.globalAlpha = 0.4
    context.fillStyle = scene.edge
    fillEllipse(
      context,
      (nextRandom() - 0.5) * width * 0.6,
      (nextRandom() - 0.5) * height * 0.6,
      width * 0.2,
      height * 0.16,
    )
    context.globalAlpha = 1
    context.strokeStyle = '#120c08'
    context.lineWidth = 6
    context.strokeRect(-width / 2, -height / 2, width, height)
    context.fillStyle = '#c8b8a0'
    for (const [sideX, sideY] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ])
      context.fillRect(sideX * (width / 2 - 14) - 4, sideY * (height / 2 - 14) - 4, 8, 8)
    context.restore()
  }
  if (scene.hole) {
    const [x, y, width, height] = scene.hole
    context.save()
    context.beginPath()
    context.moveTo(x - width / 2, y + height / 2)
    context.lineTo(x - width * 0.46, y - height * 0.42)
    context.lineTo(x - width * 0.1, y - height / 2)
    context.lineTo(x + width * 0.44, y - height * 0.45)
    context.lineTo(x + width / 2, y + height / 2)
    context.closePath()
    context.clip()
    drawWasteland(context, floor, scene)
    context.restore()
    context.strokeStyle = '#1a100a'
    context.lineWidth = 26
    context.stroke()
    context.strokeStyle = scene.edge
    context.lineWidth = 6
    context.stroke()
  }
  for (const x of [540, 1508]) {
    context.fillStyle = '#241810'
    context.fillRect(x - 40, 0, 80, floor)
    context.fillStyle = scene.edge
    context.globalAlpha = 0.5
    context.fillRect(x + (x < WIDTH / 2 ? 28 : -40), 0, 12, floor)
    context.globalAlpha = 1
    for (let y = 60; y < floor; y += 150) {
      context.fillStyle = '#4a4440'
      context.fillRect(x - 50, y, 100, 24)
    }
  }
  context.fillStyle = '#1c130d'
  context.fillRect(0, floor - 36, WIDTH, 40)
}

/** 황무지에서 함께 쓰는 하늘, 도시, 모래의 색 */
const SKY = { sky: ['#8a5a4a', '#d08a4c', '#f4c878'], city: ['#c08a5a', '#8a5a40', '#54362a'], sand: '#a87040' }
/** 드럼통 */
const drawDrum = (context, x, y, size, color) => {
  context.fillStyle = color
  context.beginPath()
  context.roundRect(x - size * 0.36, y - size, size * 0.72, size, 8)
  context.fill()
  context.strokeStyle = '#160e0a'
  context.lineWidth = 5
  context.stroke()
  context.fillStyle = '#00000050'
  context.fillRect(x - size * 0.36, y - size * 0.7, size * 0.72, 8)
  context.fillRect(x - size * 0.36, y - size * 0.34, size * 0.72, 8)
  context.fillStyle = '#ffffff28'
  context.fillRect(x - size * 0.26, y - size * 0.95, size * 0.1, size * 0.9)
}

/** 타이어 */
const drawTyre = (context, x, y, radius) => {
  context.strokeStyle = '#1c1a1a'
  context.lineWidth = radius * 0.5
  context.beginPath()
  context.arc(x, y, radius * 0.75, 0, FULL_CIRCLE)
  context.stroke()
  context.strokeStyle = '#48423e'
  context.lineWidth = 4
  context.beginPath()
  context.arc(x, y, radius * 0.96, 0, FULL_CIRCLE)
  context.arc(x, y, radius * 0.5, 0, FULL_CIRCLE)
  context.stroke()
}

/** 줄에 매달린 전구 */
const drawBulb = (context, x, length, color = '#ffd88a') => {
  context.strokeStyle = '#120c08'
  context.lineWidth = 5
  context.beginPath()
  context.moveTo(x, 0)
  context.quadraticCurveTo(x + 16, length / 2, x, length)
  context.stroke()
  drawGlow(context, x, length + 16, 200, color, 0.85)
  context.fillStyle = '#fff4d0'
  fillCircle(context, x, length + 16, 17)
}

/** 상대마다의 배경. frame은 장소의 틀, props는 그 안의 물건 */
export const WALLS = {
  // 지하 하수도의 은신처
  coward: {
    wall: ['#3a4238', '#4e5a48', '#181c16'],
    stone: '#5a5a48',
    edge: '#a89858',
    depth: ['#2c3a30', '#4a5a3c', '#8a8a4a'],
    glow: '#e8c85a',
    props(context, floor) {
      for (const x of [730, 1320]) {
        context.fillStyle = '#5a5248'
        context.fillRect(x - 100, 280, 200, 60)
        context.fillStyle = '#12160f'
        fillCircle(context, x, 420, 104)
        context.strokeStyle = '#7a6a50'
        context.lineWidth = 26
        context.stroke()
        context.fillStyle = '#6a9a5a'
        context.globalAlpha = 0.8
        fillPolygon(context, [
          [x - 50, 500],
          [x + 50, 500],
          [x + 66, floor],
          [x - 66, floor],
        ])
        context.globalAlpha = 1
      }
      for (let index = 0; index < 34; index++) {
        const x = 650 + nextRandom() * 760
        const size = 40 + nextRandom() * 70
        const y = floor - nextRandom() * 60
        if (index % 3) drawDrum(context, x, y, size, ['#b04a34', '#8a8a80', '#4a7a6a', '#c89a3a'][index % 4])
        else {
          context.fillStyle = '#7a5a38'
          context.fillRect(x - size / 2, y - size * 0.8, size, size * 0.8)
          context.strokeStyle = '#1a120a'
          context.lineWidth = 4
          context.strokeRect(x - size / 2, y - size * 0.8, size, size * 0.8)
        }
      }
      for (const [x, y] of [
        [880, floor - 60],
        [1180, floor - 70],
        [1024, floor - 40],
      ])
        drawFlame(context, x, y, 24, '#ff9a2a', '#ffe08a')
      for (let index = 0; index < 5; index++) {
        const x = 760 + index * 130
        const y = 640 + (index % 2) * 70
        for (const side of [-1, 1]) {
          context.fillStyle = '#ffe85a'
          fillCircle(context, x + side * 9, y, 5)
        }
      }
    },
  },
  // 약장수의 마차
  bluffer: {
    wall: ['#4a2c44', '#6a3c4c', '#1e1018'],
    stone: '#8a5040',
    edge: '#e0a84a',
    ...SKY,
    hole: [1024, 420, 620, 520],
    glow: '#ffc070',
    frame: drawShack,
    props(context, floor) {
      for (let index = 0; index < 9; index++) {
        context.fillStyle = index % 2 ? '#c84a3a' : '#e8d8b0'
        context.beginPath()
        context.moveTo(600 + index * 95, 0)
        context.lineTo(695 + index * 95, 0)
        context.lineTo(695 + index * 95, 130)
        context.arc(647 + index * 95, 130, 47, 0, PI)
        context.fill()
      }
      for (const y of [floor - 330, floor - 170]) {
        context.fillStyle = '#3a2216'
        context.fillRect(600, y, 850, 22)
        for (let index = 0; index < 26; index++) {
          const x = 625 + index * 32
          const height = 50 + nextRandom() * 56
          const color = ['#5ae07a', '#e25ac0', '#4ac0e8', '#e8d04a', '#c8443a'][(nextRandom() * 5) | 0]
          if (y < floor - 200 && x > 760 && x < 1290) continue
          drawGlow(context, x, y - height / 2, 56, color, 0.45)
          context.fillStyle = color
          context.beginPath()
          context.roundRect(x - 12, y - height, 24, height, 9)
          context.fill()
          context.fillRect(x - 6, y - height - 12, 12, 14)
          context.fillStyle = '#c8a070'
          context.fillRect(x - 6, y - height - 20, 12, 10)
        }
      }
      drawBulb(context, 740, 220)
      drawBulb(context, 1310, 250)
    },
  },
  // 폭주족의 투기장
  charger: {
    sky: ['#3a1420', '#a83a24', '#ff9a3a'],
    city: ['#8a3424', '#54201c', '#2a1014'],
    sand: '#5a2c1c',
    sun: [1024, 420, 120, '#ff7a2a'],
    glow: '#ff7a2c',
    frame: drawWasteland,
    wall: ['#3a1420', '#5a2420', '#1a0a0c'],
    stone: '#6a3428',
    edge: '#e08a4a',
    props(context, floor) {
      // 철창 원형 경기장
      context.strokeStyle = '#1c1010'
      context.lineWidth = 12
      for (let index = 0; index <= 12; index++) {
        const x = 500 + index * 88
        context.beginPath()
        context.moveTo(x, floor)
        context.quadraticCurveTo(x + (1024 - x) * 0.1, 300, 1024 + (x - 1024) * 0.3, 20)
        context.stroke()
      }
      context.lineWidth = 8
      for (const [y, radius] of [
        [700, 530],
        [480, 470],
        [270, 340],
        [110, 230],
      ]) {
        context.beginPath()
        context.ellipse(1024, y, radius, radius * 0.12, 0, 0, PI)
        context.stroke()
      }
      for (let index = 0; index < 40; index++) {
        const x = 480 + index * 27 + nextRandom() * 12
        const y = floor - 30 - nextRandom() * 40
        context.fillStyle = ['#180a0c', '#2c1212', '#3e1a14'][index % 3]
        fillCircle(context, x, y - 66, 17)
        context.beginPath()
        context.roundRect(x - 24, y - 52, 48, 110, 16)
        context.fill()
        if (index % 4 === 0) {
          context.lineWidth = 9
          context.strokeStyle = context.fillStyle
          context.beginPath()
          context.moveTo(x + 14, y - 40)
          context.lineTo(x + 26, y - 130)
          context.stroke()
        }
        if (index % 5 === 0) {
          fillPolygon(context, [
            [x - 6, y - 80],
            [x + 2, y - 112],
            [x + 10, y - 78],
          ])
        }
      }
      for (const x of [650, 1400]) {
        drawDrum(context, x, floor, 170, '#6a3a24')
        drawFlame(context, x, floor - 160, 110, '#ff5a1c', '#ffb43c')
      }
      for (const [x, y, radius] of [
        [560, floor - 40, 56],
        [1490, floor - 40, 60],
        [1490, floor - 130, 50],
      ])
        drawTyre(context, x, y, radius)
    },
  },
  // 군 검문소
  honest: {
    sky: ['#5a6a70', '#a0a08a', '#e8d8a0'],
    city: ['#94947e', '#66685a', '#3e4238'],
    sand: '#8a7a54',
    sun: [1300, 260, 56, '#fff0b0'],
    glow: '#f0e0a0',
    frame: drawWasteland,
    wall: ['#4a5440', '#66704e', '#1c2018'],
    stone: '#7a7a58',
    edge: '#c8c08a',
    props(context, floor) {
      // 망루와 깃발
      context.strokeStyle = '#33321f'
      context.lineWidth = 18
      for (const x of [660, 830]) {
        context.beginPath()
        context.moveTo(x, floor)
        context.lineTo(x + (745 - x) * 0.25, 330)
        context.stroke()
      }
      context.lineWidth = 9
      for (let index = 0; index < 5; index++) {
        context.beginPath()
        context.moveTo(668, floor - index * 120)
        context.lineTo(822, floor - 120 - index * 120)
        context.moveTo(822, floor - index * 120)
        context.lineTo(668, floor - 120 - index * 120)
        context.stroke()
      }
      context.fillStyle = '#4a4a30'
      context.fillRect(620, 250, 250, 110)
      context.fillStyle = '#2c2c1c'
      fillPolygon(context, [
        [590, 170],
        [745, 100],
        [900, 170],
      ])
      context.fillRect(630, 160, 14, 100)
      context.fillRect(846, 160, 14, 100)
      drawGlow(context, 745, 220, 200, '#fff0b0', 0.7)
      context.fillStyle = '#3a3826'
      context.fillRect(1330, 170, 16, floor - 170)
      context.fillStyle = '#5a7040'
      context.beginPath()
      context.moveTo(1346, 180)
      context.quadraticCurveTo(1420, 150, 1510, 196)
      context.lineTo(1490, 250)
      context.lineTo(1514, 310)
      context.quadraticCurveTo(1420, 270, 1346, 310)
      context.fill()
      context.fillStyle = '#e8d890'
      context.beginPath()
      for (let index = 0; index < 10; index++) {
        const angle = (index / 10) * PI * 2 - PI / 2
        const radius = index % 2 ? 16 : 38
        context.lineTo(1424 + Math.cos(angle) * radius, 234 + Math.sin(angle) * radius)
      }
      context.fill()
      for (let row = 0; row < 4; row++)
        for (let index = 0; index < 16 - row; index++) {
          context.fillStyle = ['#a89a6c', '#94875c', '#bcae80'][(index + row) % 3]
          fillEllipse(context, 560 + row * 32 + index * 64, floor - 10 - row * 40, 42, 25)
          context.strokeStyle = '#4a4228'
          context.lineWidth = 4
          context.stroke()
        }
      context.strokeStyle = '#2a2820'
      context.lineWidth = 5
      for (let index = 0; index < 18; index++) {
        context.beginPath()
        context.ellipse(620 + index * 50, floor - 176, 34, 26, 0, 0, FULL_CIRCLE)
        context.stroke()
      }
    },
  },
  // 지하 방공호의 문
  rock: {
    wall: ['#4a4c44', '#62645a', '#1c1d1a'],
    stone: '#76766a',
    edge: '#e0c040',
    depth: ['#3e403a', '#54564c', '#6a6a56'],
    glow: '#f0d860',
    props(context, floor) {
      const x = 1024
      const y = 540
      context.fillStyle = '#2a2b28'
      fillCircle(context, x, y, 420)
      for (let index = 0; index < 40; index++) {
        const angle = (index / 40) * PI * 2
        context.strokeStyle = index % 2 ? '#e0b82e' : '#1a1a18'
        context.lineWidth = 40
        context.beginPath()
        context.arc(x, y, 398, angle, angle + PI / 20)
        context.stroke()
      }
      context.fillStyle = '#7a7c72'
      fillCircle(context, x, y, 370)
      context.strokeStyle = '#3a3b36'
      context.lineWidth = 14
      context.stroke()
      context.fillStyle = '#5c5e54'
      fillCircle(context, x, y, 270)
      context.stroke()
      for (let index = 0; index < 12; index++) {
        const angle = (index * PI) / 6
        context.fillStyle = '#a8a898'
        fillCircle(context, x + Math.cos(angle) * 320, y + Math.sin(angle) * 320, 22)
        context.stroke()
      }
      context.strokeStyle = '#c0a040'
      context.lineWidth = 24
      context.beginPath()
      context.arc(x, y, 130, 0, FULL_CIRCLE)
      context.stroke()
      for (let index = 0; index < 6; index++) {
        context.beginPath()
        context.moveTo(x, y)
        context.lineTo(x + Math.cos((index * PI) / 3) * 190, y + Math.sin((index * PI) / 3) * 190)
        context.stroke()
      }
      for (const lampX of [650, 1400]) {
        drawGlow(context, lampX, 170, 260, '#ffd84a', 0.8)
        context.fillStyle = '#ffe88a'
        context.fillRect(lampX - 40, 160, 80, 22)
      }
    },
  },
  // 모래 폭풍 속
  ambusher: {
    sky: ['#a86a44', '#d89a5c', '#f0c888'],
    city: ['#d09a62', '#b07a4c', '#7a5036'],
    sand: '#c08a50',
    sun: [1180, 300, 70, '#fff0c0'],
    glow: '#ffd890',
    frame: drawWasteland,
    wall: ['#a86a44', '#c08a50', '#5a3422'],
    stone: '#a8744a',
    edge: '#ffe0a0',
    props(context, floor) {
      // 반쯤 묻힌 비행기와 뼈
      context.save()
      context.translate(780, floor - 60)
      context.rotate(-0.4)
      context.fillStyle = '#7a6a5c'
      context.beginPath()
      context.moveTo(-60, 60)
      context.lineTo(-90, -470)
      context.quadraticCurveTo(0, -600, 90, -470)
      context.lineTo(120, 60)
      context.fill()
      context.fillStyle = '#54443a'
      for (let index = 0; index < 6; index++) {
        fillCircle(context, 20, -400 + index * 72, 17)
      }
      context.fillStyle = '#8a4a34'
      fillPolygon(context, [
        [70, -470],
        [230, -600],
        [250, -540],
        [100, -350],
      ])
      context.restore()
      context.strokeStyle = '#f0e2c4'
      context.lineCap = 'round'
      for (let index = 0; index < 6; index++) {
        context.lineWidth = 22 - index * 2
        context.beginPath()
        context.moveTo(1220 + index * 48, floor)
        context.quadraticCurveTo(
          1190 + index * 50,
          floor - 330 + index * 34,
          1330 + index * 40,
          floor - 360 + index * 44,
        )
        context.stroke()
      }
      for (let index = 0; index < 70; index++) {
        context.globalAlpha = 0.13 + nextRandom() * 0.12
        context.fillStyle = index % 3 ? '#ffe0a8' : '#a86a3c'
        context.beginPath()
        context.ellipse(
          nextRandom() * WIDTH,
          200 + nextRandom() * 760,
          160 + nextRandom() * 380,
          8 + nextRandom() * 34,
          -0.12,
          0,
          FULL_CIRCLE,
        )
        context.fill()
      }
      context.globalAlpha = 1
      context.fillStyle = '#c08a50'
      context.beginPath()
      context.moveTo(0, HEIGHT)
      context.lineTo(0, floor - 60)
      context.quadraticCurveTo(700, floor - 190, 1100, floor - 40)
      context.quadraticCurveTo(1500, floor - 140, WIDTH, floor - 60)
      context.lineTo(WIDTH, HEIGHT)
      context.fill()
    },
  },
  // 오염된 늪
  fickle: {
    sky: ['#2c3a3c', '#5a7a4a', '#c8d86a'],
    city: ['#6a8a4a', '#445c38', '#28382a'],
    sand: '#3a4a2a',
    sun: [880, 280, 74, '#d8ff7a'],
    glow: '#b8f05a',
    frame: drawWasteland,
    wall: ['#2c3a3c', '#4a6a40', '#121a12'],
    stone: '#5a7a4a',
    edge: '#c8f07a',
    props(context, floor) {
      const gradient = context.createLinearGradient(0, floor - 150, 0, floor)
      gradient.addColorStop(0, '#a8e84a')
      gradient.addColorStop(1, '#3f7a2a')
      context.fillStyle = gradient
      fillEllipse(context, 1024, floor, 640, 130)
      drawGlow(context, 1024, floor - 40, 640, '#a8ff4a', 0.5)
      for (const [x, y, size, angle] of [
        [690, floor - 40, 210, -0.2],
        [1390, floor - 30, 230, 0.25],
        [1260, floor - 60, 150, -0.3],
        [840, floor - 70, 130, 0.4],
      ]) {
        context.save()
        context.translate(x, y)
        context.rotate(angle)
        drawDrum(context, 0, 0, size, '#d8b02e')
        context.fillStyle = '#1c1a10'
        fillCircle(context, 0, -size * 0.52, size * 0.15)
        context.fillStyle = '#c8ff5a'
        context.beginPath()
        context.moveTo(-size * 0.2, -size)
        context.quadraticCurveTo(-size * 0.26, -size * 0.5, -size * 0.12, -size * 0.44)
        context.quadraticCurveTo(0, -size * 0.8, size * 0.16, -size)
        context.fill()
        context.restore()
      }
      for (const [x, direction] of [
        [600, 1],
        [1470, -1],
        [760, 0.7],
      ]) {
        context.strokeStyle = '#1c2418'
        context.lineCap = 'round'
        const growBranch = (x, y, angle, length, thickness) => {
          if (thickness < 4) return
          const endX = x + Math.cos(angle) * length
          const endY = y + Math.sin(angle) * length
          context.lineWidth = thickness
          context.beginPath()
          context.moveTo(x, y)
          context.lineTo(endX, endY)
          context.stroke()
          growBranch(endX, endY, angle - 0.4 - nextRandom() * 0.3, length * 0.72, thickness * 0.62)
          growBranch(endX, endY, angle + 0.35 + nextRandom() * 0.3, length * 0.7, thickness * 0.6)
        }
        growBranch(x, floor - 30, -PI / 2 + direction * 0.15, 230, 46)
      }
      for (let index = 0; index < 30; index++) {
        const x = 560 + nextRandom() * 930
        const y = floor - 30 - nextRandom() * 420 * nextRandom()
        const radius = 6 + nextRandom() * 22
        context.globalAlpha = 0.8
        context.strokeStyle = '#e8ffb0'
        context.lineWidth = 4
        context.fillStyle = '#a8f05a70'
        fillCircle(context, x, y, radius)
        context.stroke()
      }
      context.globalAlpha = 1
    },
  },
  // 용접공의 작업장
  avenger: {
    wall: ['#33343e', '#474a56', '#14141a'],
    stone: '#5a4a44',
    edge: '#a85a34',
    glow: '#ff9a4a',
    ...{ sky: ['#1a2036', '#3a3c54', '#8a5a4a'], city: ['#4a4252', '#2c2a38', '#181822'], sand: '#2a2428' },
    hole: [1024, 380, 460, 420],
    frame: drawShack,
    props(context, floor) {
      for (const [x, y] of [
        [730, 420],
        [1330, 520],
      ]) {
        drawGlow(context, x, y, 340, '#8ad8ff', 0.9)
        drawGlow(context, x, y, 130, '#ffffff', 1)
        context.lineCap = 'round'
        for (let index = 0; index < 60; index++) {
          const angle = nextRandom() * PI * 1.2 - 0.1
          const radius = 40 + nextRandom() * 260
          context.strokeStyle = index % 3 ? '#ffb84a' : '#fff4c8'
          context.lineWidth = 3 + nextRandom() * 4
          context.beginPath()
          context.moveTo(x + Math.cos(angle) * radius * 0.7, y + Math.sin(angle) * radius * 0.7)
          context.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius + radius * 0.12)
          context.stroke()
        }
      }
      for (let index = 0; index < 6; index++) {
        const x = 620 + index * 160
        context.strokeStyle = '#2a2422'
        context.lineWidth = 5
        for (let y = 0; y < 150 + (index % 3) * 60; y += 24) {
          context.beginPath()
          context.ellipse(x, y + 12, (y / 24) % 2 ? 8 : 4, 14, 0, 0, FULL_CIRCLE)
          context.stroke()
        }
        context.lineWidth = 12
        context.beginPath()
        context.arc(x, 180 + (index % 3) * 60, 22, -PI / 2, PI)
        context.stroke()
      }
      context.fillStyle = '#3a2c26'
      context.fillRect(560, floor - 210, 340, 30)
      context.fillRect(1160, floor - 210, 340, 30)
      for (const x of [580, 870, 1180, 1470]) context.fillRect(x - 12, floor - 190, 24, 190)
      for (let index = 0; index < 12; index++) {
        const x = (index < 6 ? 580 : 1180) + (index % 6) * 54
        context.fillStyle = [RUST, '#7a8088', '#c89a3a', '#4a7a6a'][index % 4]
        context.fillRect(x, floor - 210 - 30 - nextRandom() * 70, 34, 100)
      }
      drawDrum(context, 960, floor, 150, '#4a7a6a')
      drawDrum(context, 1080, floor, 130, '#a8442e')
    },
  },
  // 유령 놀이공원의 거울 집
  mimic: {
    wall: ['#2c2a44', '#403a5c', '#12101e'],
    stone: '#5a4a74',
    edge: '#b0a0d8',
    depth: ['#262440', '#3a3a60', '#5a6a94'],
    glow: '#a0e0ff',
    props(context, floor) {
      for (const [x, y, width, height, angle] of [
        [740, floor - 40, 190, 600, -0.06],
        [1310, floor - 40, 200, 640, 0.07],
        [930, floor - 20, 150, 500, 0.04],
        [1130, floor - 20, 150, 470, -0.05],
        [1024, floor - 200, 130, 560, 0],
      ]) {
        context.save()
        context.translate(x, y)
        context.rotate(angle)
        drawGlow(context, 0, -height / 2, height * 0.5, '#8ad8ff', 0.45)
        context.fillStyle = '#c89a4a'
        fillEllipse(context, 0, -height / 2, width / 2 + 20, height / 2 + 20)
        const gradient = context.createLinearGradient(-width / 2, -height, width / 2, 0)
        gradient.addColorStop(0, '#d8f4ff')
        gradient.addColorStop(0.5, '#6aa0bc')
        gradient.addColorStop(1, '#2c4a68')
        context.fillStyle = gradient
        fillEllipse(context, 0, -height / 2, width / 2, height / 2)
        context.save()
        context.clip()
        context.fillStyle = '#2a2440'
        context.beginPath()
        context.arc(0, -height * 0.58, width * 0.17, 0, FULL_CIRCLE)
        context.roundRect(-width * 0.27, -height * 0.5, width * 0.54, height * 0.5, 26)
        context.fill()
        context.fillStyle = '#ff4a4a'
        context.beginPath()
        context.arc(-width * 0.06, -height * 0.585, 5, 0, FULL_CIRCLE)
        context.arc(width * 0.06, -height * 0.585, 5, 0, FULL_CIRCLE)
        context.fill()
        context.strokeStyle = '#eefaff'
        context.lineWidth = 4
        const origin = [(nextRandom() - 0.5) * width * 0.4, -height * 0.4 - nextRandom() * height * 0.3]
        for (let index = 0; index < 9; index++) {
          const rayAngle = index * 0.7 + nextRandom() * 0.4
          context.beginPath()
          context.moveTo(...origin)
          context.lineTo(origin[0] + Math.cos(rayAngle) * 90, origin[1] + Math.sin(rayAngle) * 90)
          context.lineTo(origin[0] + Math.cos(rayAngle + 0.2) * height, origin[1] + Math.sin(rayAngle + 0.2) * height)
          context.stroke()
        }
        context.restore()
        context.restore()
      }
      for (let index = 0; index < 15; index++) {
        const x = 590 + index * 62
        const y = 60 + Math.sin((index / 14) * PI) * 80
        drawGlow(context, x, y, 60, ['#ffd86a', '#ff6a9a', '#6ae0ff'][index % 3], 0.9)
        context.fillStyle = '#fff'
        fillCircle(context, x, y, 9)
      }
    },
  },
  // 고철 왕좌
  ruler: {
    sky: ['#3a1c34', '#9a3c3c', '#f0a050'],
    city: ['#8a4038', '#5a2830', '#30161e'],
    sand: '#6a3424',
    sun: [1024, 470, 210, '#ffb84a'],
    glow: '#ff9a4a',
    frame: drawWasteland,
    wall: ['#3a1c34', '#6a2c30', '#1c0c14'],
    stone: '#8a4a34',
    edge: '#e8a85a',
    props(context, floor) {
      const drawGear = (x, y, radius, color, toothCount = 14) => {
        context.fillStyle = color
        context.beginPath()
        for (let index = 0; index < toothCount * 4; index++) {
          const angle = (index / (toothCount * 4)) * PI * 2
          const toothRadius = index % 4 < 2 ? radius : radius * 0.84
          context.lineTo(x + Math.cos(angle) * toothRadius, y + Math.sin(angle) * toothRadius)
        }
        context.fill()
        context.strokeStyle = '#2a120c'
        context.lineWidth = 7
        context.stroke()
        context.fillStyle = '#2a1410'
        fillCircle(context, x, y, radius * 0.5)
        context.strokeStyle = color
        context.lineWidth = radius * 0.13
        for (let index = 0; index < 3; index++) {
          context.beginPath()
          context.moveTo(x - Math.cos((index * PI) / 3) * radius * 0.6, y - Math.sin((index * PI) / 3) * radius * 0.6)
          context.lineTo(x + Math.cos((index * PI) / 3) * radius * 0.6, y + Math.sin((index * PI) / 3) * radius * 0.6)
          context.stroke()
        }
      }
      drawGear(1024, 330, 250, '#9a5230', 18)
      drawGear(770, 520, 150, '#7a3e28')
      drawGear(1290, 500, 170, '#b0683a')
      drawGear(690, 760, 110, '#a85c34')
      drawGear(1390, 760, 120, '#7a3e28')
      context.fillStyle = '#4a2420'
      context.beginPath()
      context.moveTo(800, floor)
      context.lineTo(840, 520)
      context.lineTo(900, 440)
      context.lineTo(1148, 440)
      context.lineTo(1208, 520)
      context.lineTo(1248, floor)
      context.fill()
      context.strokeStyle = '#c87a44'
      context.lineWidth = 8
      context.stroke()
      for (let index = 0; index < 16; index++) {
        const side = index % 2 ? 1 : -1
        const y = floor - 30 - index * 34
        context.strokeStyle = index % 3 ? '#8a8a88' : '#b0683a'
        context.lineCap = 'round'
        context.lineWidth = 18
        context.beginPath()
        context.moveTo(1024 + side * 190, y)
        context.lineTo(1024 + side * (320 + nextRandom() * 110), y - 90 - nextRandom() * 60)
        context.stroke()
      }
      for (const x of [600, 1450]) {
        context.fillStyle = '#7a1f24'
        fillPolygon(context, [
          [x - 62, 90],
          [x + 62, 90],
          [x + 50, 520],
          [x + 14, 470],
          [x - 22, 540],
          [x - 60, 480],
        ])
        drawGear(x, 250, 46, '#e0a04a', 10)
        drawDrum(context, x, floor, 160, '#5a2c20')
        drawFlame(context, x, floor - 150, 96, '#ff6a1c', '#ffc84a')
      }
    },
  },
}

/** 고철판을 못으로 이은 식탁 */
export function drawTable() {
  const SIZE = 1400
  const canvas = createCanvas(SIZE, SIZE)
  const context = canvas.getContext('2d')
  const center = SIZE / 2
  context.fillStyle = '#4a3424'
  context.fillRect(0, 0, SIZE, SIZE)
  for (let index = 0; index < 64; index++) {
    const x = (index % 8) * 180 + nextRandom() * 50 - 40
    const y = Math.floor(index / 8) * 180 + nextRandom() * 50 - 40
    const width = 190 + nextRandom() * 70
    const height = 190 + nextRandom() * 50
    context.save()
    context.translate(x + width / 2, y + height / 2)
    context.rotate((nextRandom() - 0.5) * 0.12)
    context.fillStyle = ['#6a4630', '#5a4a40', '#7a4e30', '#4e4440', '#64503a'][(nextRandom() * 5) | 0]
    context.fillRect(-width / 2, -height / 2, width, height)
    context.globalAlpha = 0.5
    context.fillStyle = '#94522a'
    context.beginPath()
    context.ellipse(
      (nextRandom() - 0.5) * width * 0.7,
      (nextRandom() - 0.5) * height * 0.7,
      width * 0.24,
      height * 0.16,
      nextRandom() * 3,
      0,
      FULL_CIRCLE,
    )
    context.fill()
    context.globalAlpha = 1
    context.strokeStyle = '#1e140e'
    context.lineWidth = 7
    context.strokeRect(-width / 2, -height / 2, width, height)
    context.fillStyle = '#b8a488'
    for (let step = 0; step < 8; step++) {
      fillCircle(context, -width / 2 + 18 + ((step % 4) * (width - 36)) / 3, (step < 4 ? -1 : 1) * (height / 2 - 18), 7)
    }
    context.restore()
  }
  const drawRing = (radius, lineWidth, color) => {
    context.strokeStyle = color
    context.lineWidth = lineWidth
    context.beginPath()
    context.arc(center, center, radius, 0, FULL_CIRCLE)
    context.stroke()
  }
  drawRing(center - 34, 90, '#26201c')
  for (let index = 0; index < 80; index++) {
    const angle = (index / 80) * PI * 2
    context.save()
    context.translate(center + Math.cos(angle) * (center - 34), center + Math.sin(angle) * (center - 34))
    context.rotate(angle)
    context.fillStyle = '#48403a'
    context.fillRect(-36, -7, 72, 15)
    context.restore()
  }
  drawRing(center - 88, 12, '#c87a3a')
  drawRing(center - 104, 5, '#1e140e')
  drawGlow(context, center, 260, 620, '#d08a4a', 0.42)
  return canvas
}

/** 두개골과 스패너가 그려진 카드 뒷면 */
export function drawCardBack() {
  const width = 500
  const height = 700
  const canvas = createCanvas(width, height)
  const context = canvas.getContext('2d')
  const x = width / 2
  const y = height / 2
  const gradient = context.createRadialGradient(x, y, 30, x, y, 420)
  gradient.addColorStop(0, '#a85a2c')
  gradient.addColorStop(1, '#341a10')
  context.fillStyle = gradient
  context.fillRect(0, 0, width, height)
  for (let index = 0; index < 26; index++) {
    context.globalAlpha = 0.35
    context.fillStyle = index % 2 ? '#d88a44' : '#28140c'
    context.beginPath()
    context.ellipse(
      nextRandom() * width,
      nextRandom() * height,
      20 + nextRandom() * 70,
      14 + nextRandom() * 50,
      nextRandom() * 3,
      0,
      FULL_CIRCLE,
    )
    context.fill()
  }
  context.globalAlpha = 1
  context.save()
  context.beginPath()
  context.rect(20, 20, width - 40, 60)
  context.rect(20, height - 80, width - 40, 60)
  context.clip()
  for (let index = -2; index < 16; index++)
    for (const stripeY of [20, height - 80]) {
      context.fillStyle = index % 2 ? '#e0b030' : '#1c1612'
      fillPolygon(context, [
        [index * 40, stripeY + 60],
        [index * 40 + 40, stripeY + 60],
        [index * 40 + 80, stripeY],
        [index * 40 + 40, stripeY],
      ])
    }
  context.restore()
  context.strokeStyle = '#1a100a'
  context.lineWidth = 44
  context.strokeRect(0, 0, width, height)
  context.strokeStyle = '#a89a88'
  context.lineWidth = 10
  context.strokeRect(30, 30, width - 60, height - 60)
  context.fillStyle = '#e0d0b0'
  for (const boltX of [52, width - 52])
    for (const boltY of [112, height - 112, y]) {
      fillCircle(context, boltX, boltY, 11)
    }
  context.fillStyle = '#3a2018'
  context.beginPath()
  for (let index = 0; index < 48; index++) {
    const angle = (index / 48) * PI * 2
    const radius = index % 4 < 2 ? 182 : 150
    context.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius)
  }
  context.fill()
  context.strokeStyle = '#d8a05a'
  context.lineWidth = 10
  context.stroke()
  // 두개골과 엇갈린 스패너
  for (const side of [-1, 1]) {
    context.save()
    context.translate(x, y)
    context.rotate(side * 0.8)
    context.strokeStyle = '#a8a8a4'
    context.lineWidth = 24
    context.beginPath()
    context.moveTo(0, -112)
    context.lineTo(0, 112)
    context.stroke()
    for (const end of [-1, 1]) {
      context.lineWidth = 20
      context.beginPath()
      context.arc(0, end * 124, 21, (end * PI) / 2 + 0.7, (end * PI) / 2 + PI * 2 - 0.7)
      context.stroke()
    }
    context.restore()
  }
  context.fillStyle = '#f0e4c8'
  fillCircle(context, x, y - 14, 74)
  context.beginPath()
  context.roundRect(x - 40, y + 30, 80, 56, 12)
  context.fill()
  context.fillStyle = '#28140c'
  context.beginPath()
  context.ellipse(x - 28, y - 8, 21, 25, 0.2, 0, FULL_CIRCLE)
  context.ellipse(x + 28, y - 8, 21, 25, -0.2, 0, FULL_CIRCLE)
  context.fill()
  fillPolygon(context, [
    [x, y + 16],
    [x - 11, y + 38],
    [x + 11, y + 38],
  ])
  context.fillRect(x - 15, y + 58, 6, 28)
  context.fillRect(x + 9, y + 58, 6, 28)
  return canvas
}
