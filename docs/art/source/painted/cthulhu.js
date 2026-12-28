/** 크툴루의 문양, 배경, 식탁, 카드 뒷면. 안개 낀 항구와 바닷속 도시 */
import {
  PI,
  WIDTH,
  HEIGHT,
  traceArch,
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

const BRASS = '#c4943e'
const GOLD = '#e8b84a'
/** 피해의 문양: 빨판 달린 촉수 */
function sculptTentacle() {
  const green = '#2f9470'
  const darkGreen = '#17543f'
  const suckerColor = '#e0c0a0'
  const parts = []
  const makeSucker = (start, end, progress) => {
    const [x, y, z, radius] = start.map((value, axis) => value + (end[axis] - value) * progress)
    return [
      ellipsoid(x, y, z + radius * 0.86, radius * 0.42, radius * 0.42, radius * 0.26, {
        color: suckerColor,
        blend: 0.02,
      }),
      ellipsoid(x, y, z + radius * 1.12, radius * 0.2, radius * 0.2, radius * 0.14, {
        ...CARVE,
        color: '#8a5a48',
        blend: 0.01,
      }),
    ]
  }
  const addArm = (points, suckersPerSegment = 3) => {
    parts.push(tube(points, { color: green, blend: 0.08 }))
    for (let index = 1; index < points.length; index++)
      for (let step = 0; step < suckersPerSegment; step++) {
        parts.push(...makeSucker(points[index - 1], points[index], step / suckersPerSegment))
      }
  }
  addArm([
    [0.1, -2.1, 0, 0.6],
    [-0.35, -1.2, 0.1, 0.52],
    [-0.5, -0.35, 0.15, 0.44],
    [-0.1, 0.45, 0.2, 0.36],
    [0.55, 0.85, 0.2, 0.28],
    [0.95, 0.45, 0.25, 0.2],
    [0.7, 0.05, 0.3, 0.14],
    [0.35, 0.22, 0.32, 0.07],
  ])
  addArm(
    [
      [0.9, -2.1, -0.4, 0.4],
      [1.15, -1.3, -0.35, 0.33],
      [0.85, -0.6, -0.3, 0.25],
      [1.1, -0.1, -0.3, 0.16],
      [1.4, 0.0, -0.3, 0.06],
    ],
    2,
  )
  addArm(
    [
      [-0.9, -2.1, -0.4, 0.38],
      [-1.25, -1.2, -0.35, 0.3],
      [-1.15, -0.2, -0.35, 0.23],
      [-0.85, 0.6, -0.35, 0.16],
      [-1.1, 1.05, -0.3, 0.1],
      [-1.35, 0.9, -0.3, 0.04],
    ],
    2,
  )
  for (let index = 0; index < 9; index++)
    parts.push(
      ellipsoid(-0.62 + Math.sin(index * 2) * 0.3, -1.6 + index * 0.26, 0.4, 0.12, 0.07, 0.16, {
        operation: 'paint',
        color: darkGreen,
        blend: 0.05,
      }),
    )
  return [parts, [-1.65, -2.2, -0.9, 1.75, 1.35, 0.95]]
}

/** 자원의 문양: 금서 */
function sculptTome() {
  const leather = '#7a4a20'
  const darkLeather = '#3f2410'
  const page = '#ecd8a4'
  return [
    [
      box(-0.02, 0, 0, 0.95, 1.25, 0.27, 0.06, { color: page }),
      box(0, 0, 0.29, 1.03, 1.33, 0.06, 0.05, { color: leather, blend: 0.01 }),
      box(0, 0, -0.29, 1.03, 1.33, 0.06, 0.05, { color: leather, blend: 0.01 }),
      capsule([-1.0, -1.28, 0], [-1.0, 1.28, 0], 0.3, 0.3, { color: leather, blend: 0.02 }),
      [-0.8, -0.25, 0.3, 0.85].map((y) => torus(-1.0, y, 0, 0.3, 0.05, { color: darkLeather, blend: 0.02 })),
      [0, 1, 2, 3].map((index) =>
        box(0.94, 0, -0.18 + index * 0.12, 0.03, 1.2, 0.012, 0.005, { ...CARVE, color: '#b8985a', blend: 0.02 }),
      ),
      [
        [0.86, 1.16],
        [0.86, -1.16],
      ].map(([x, y]) => box(x, y, 0.33, 0.22, 0.22, 0.07, 0.04, { color: GOLD, blend: 0.01, rotation: [0, 0, 0.78] })),
      box(0.95, 0, 0, 0.12, 0.14, 0.4, 0.05, { color: BRASS, blend: 0.01 }),
      // 표지에 박힌 눈
      ellipsoid(-0.02, 0.08, 0.36, 0.56, 0.38, 0.1, { color: GOLD, blend: 0.02 }),
      ellipsoid(-0.02, 0.08, 0.42, 0.44, 0.27, 0.09, { color: '#f8ecc8', blend: 0.01 }),
      ellipsoid(-0.02, 0.08, 0.49, 0.2, 0.22, 0.06, { color: '#ff9a2e', blend: 0.01, glow: 0.8 }),
      ellipsoid(-0.02, 0.08, 0.545, 0.05, 0.17, 0.03, { operation: 'paint', color: '#1a0c08', blend: 0.01 }),
      Array.from({ length: 10 }, (_, index) => {
        const angle = (index * PI) / 5
        return capsule(
          [-0.02 + Math.cos(angle) * 0.62, 0.08 + Math.sin(angle) * 0.46, 0.35],
          [-0.02 + Math.cos(angle) * 0.82, 0.08 + Math.sin(angle) * 0.72, 0.35],
          0.045,
          0.02,
          { color: GOLD, blend: 0.01 },
        )
      }),
      tube(
        [
          [0.3, -1.2, 0.05, 0.07],
          [0.36, -1.6, 0.12, 0.08],
          [0.28, -1.9, 0.14, 0.03],
        ],
        { color: '#a8282a', blend: 0.02 },
      ),
    ],
    [-1.45, -2.05, -0.6, 1.3, 1.5, 0.7],
  ]
}

/** 회복의 문양: 등불 */
function sculptLantern() {
  const red = '#a83428'
  const darkRed = '#5c1a16'
  return [
    [
      ellipsoid(0, -0.98, 0, 0.78, 0.16, 0.78, { color: red }),
      ellipsoid(0, -0.84, 0, 0.62, 0.14, 0.62, { color: red, blend: 0.05 }),
      torus(0, -0.76, 0, 0.6, 0.06, { color: BRASS, blend: 0.02 }),
      ellipsoid(0, -0.1, 0, 0.47, 0.72, 0.47, { color: '#ffb45a', blend: 0.01, glow: 0.55 }),
      tube(
        [
          [0, -0.5, 0.4, 0.24],
          [0.06, -0.12, 0.44, 0.19],
          [-0.05, 0.36, 0.38, 0.03],
        ],
        { color: '#ff5a3a', blend: 0.02, glow: 0.95 },
      ),
      tube(
        [
          [0, -0.52, 0.58, 0.12],
          [0.02, -0.24, 0.6, 0.09],
          [0, 0.04, 0.55, 0.02],
        ],
        { color: '#fff4c8', blend: 0.02, glow: 1 },
      ),
      [0.78, 2.36, 3.93, 5.5].map((angle) =>
        capsule(
          [Math.cos(angle) * 0.62, -0.8, Math.sin(angle) * 0.62],
          [Math.cos(angle) * 0.52, 0.56, Math.sin(angle) * 0.52],
          0.055,
          0.05,
          { color: darkRed, blend: 0.02 },
        ),
      ),
      torus(0, -0.1, 0, 0.62, 0.035, { color: BRASS, blend: 0.02 }),
      ellipsoid(0, 0.6, 0, 0.78, 0.13, 0.78, { color: red, blend: 0.02 }),
      capsule([0, 0.6, 0], [0, 1.06, 0], 0.36, 0.13, { color: red, blend: 0.16 }),
      torus(0, 0.58, 0, 0.6, 0.06, { color: BRASS, blend: 0.02 }),
      capsule([0, 1.05, 0], [0, 1.22, 0], 0.17, 0.12, { color: BRASS, blend: 0.02 }),
      torus(0, 1.58, 0, 0.33, 0.055, { color: darkRed, blend: 0.02, rotation: [PI / 2, 0, 0] }),
      [0, 1, 2, 3, 4, 5].map((index) => {
        const angle = (index * PI) / 3
        return capsule(
          [Math.cos(angle) * 0.66, 0.6, Math.sin(angle) * 0.66],
          [Math.cos(angle) * 0.86, 0.8, Math.sin(angle) * 0.86],
          0.07,
          0.02,
          { color: BRASS, blend: 0.02 },
        )
      }),
    ],
    [-1.0, -1.85, -1.0, 1.0, 2.05, 1.0],
  ]
}

/** 방해의 문양: 외눈 */
function sculptOneEye() {
  const blue = '#3a62b0'
  const darkBlue = '#1c2f66'
  const lightBlue = '#7aa4e0'
  const parts = []
  parts.push(
    ellipsoid(0, 0.1, 0, 0.92, 0.88, 0.75, { color: blue }),
    ellipsoid(0, 0.1, 0.5, 0.72, 0.52, 0.42, { ...CARVE, color: darkBlue, blend: 0.05 }),
    ellipsoid(0, 0.1, 0.32, 0.62, 0.55, 0.5, { color: '#f4ecd8', blend: 0.01 }),
    ellipsoid(0, 0.1, 0.72, 0.31, 0.31, 0.14, { color: '#4ab4ff', blend: 0.01, glow: 0.7 }),
    ellipsoid(0, 0.1, 0.85, 0.075, 0.24, 0.06, { operation: 'paint', color: '#060a18', blend: 0.01 }),
    ellipsoid(-0.14, 0.27, 0.84, 0.065, 0.065, 0.04, { operation: 'paint', color: '#ffffff', blend: 0.01, glow: 0.9 }),
  )
  for (const side of [-1, 1])
    parts.push(
      tube(
        [
          [-0.8, 0.1, 0.42, 0.11],
          [-0.4, 0.1 + side * 0.44, 0.66, 0.14],
          [0.4, 0.1 + side * 0.44, 0.66, 0.14],
          [0.8, 0.1, 0.42, 0.11],
        ],
        { color: lightBlue, blend: 0.05 },
      ),
    )
  for (let index = 0; index < 12; index++) {
    const angle = (index / 12) * PI * 2 + 0.2
    const reach = index % 2 ? 1 : 0.8
    const sway = ((index % 3) - 1) * 0.3
    parts.push(
      tube(
        [
          [Math.cos(angle) * 0.8, 0.1 + Math.sin(angle) * 0.76, -0.1, 0.2],
          [Math.cos(angle + sway * 0.6) * 1.2 * reach, 0.1 + Math.sin(angle + sway * 0.6) * 1.3 * reach, -0.05, 0.13],
          [Math.cos(angle + sway) * 1.5 * reach, 0.1 + Math.sin(angle + sway) * 1.85 * reach, 0.1, 0.035],
        ],
        { color: index % 2 ? blue : darkBlue, blend: 0.08 },
      ),
    )
  }
  for (let index = 0; index < 7; index++)
    parts.push(
      tube(
        [
          [Math.cos(index * 0.9) * 0.58, 0.1 + Math.sin(index * 0.9) * 0.46, 0.56, 0.016],
          [Math.cos(index * 0.9 + 0.12) * 0.36, 0.1 + Math.sin(index * 0.9 + 0.12) * 0.34, 0.74, 0.01],
        ],
        { operation: 'paint', color: '#c84a5a', blend: 0.012 },
      ),
    )
  return [parts, [-1.65, -1.95, -0.85, 1.65, 2.1, 1.0]]
}

/** 문양마다의 모형, 바탕색, 빛, 놓는 자리 */
export const BEASTS = {
  damage: {
    sculpt: sculptTentacle,
    background: ['#7ad0a8', '#17584a', '#061a1a'],
    key: '#f0ffe4',
    fill: '#2c5468',
    rim: '#8affd0',
    rotation: [0.05, 0.15, 0],
    y: 0.05,
    scale: 1.12,
    glow: [[380, 130, 210, '#5affc0', 0.4]],
  },
  resource: {
    sculpt: sculptTome,
    background: ['#f0c070', '#7a4a1c', '#1e1006'],
    key: '#fff0cc',
    fill: '#5a4868',
    rim: '#ffe08a',
    rotation: [0.2, -0.42, 0.12],
    y: 0.1,
    scale: 1.14,
    glow: [[240, 330, 250, '#ff9a2e', 0.6]],
  },
  heal: {
    sculpt: sculptLantern,
    background: ['#ff9a6a', '#7a2020', '#200808'],
    key: '#ffe8c8',
    fill: '#5a3c58',
    rim: '#ffc08a',
    rotation: [0.14, 0.3, -0.08],
    y: -0.1,
    scale: 1.26,
    glow: [[250, 390, 300, '#ff8a4a', 0.85]],
  },
  disrupt: {
    sculpt: sculptOneEye,
    background: ['#7ab0f0', '#22407e', '#080e26'],
    key: '#eef4ff',
    fill: '#443c80',
    rim: '#a08aff',
    rotation: [0.06, -0.24, 0],
    y: -0.05,
    scale: 1.12,
    glow: [[250, 340, 170, '#4ab8ff', 0.5]],
  },
}

// ── 배경 ──
const drawFog = (context, color, count, top, bottom) => {
  for (let index = 0; index < count; index++) {
    context.globalAlpha = 0.07 + nextRandom() * 0.1
    context.fillStyle = color
    fillEllipse(
      context,
      nextRandom() * WIDTH,
      top + nextRandom() * (bottom - top),
      200 + nextRandom() * 380,
      14 + nextRandom() * 44,
    )
  }
  context.globalAlpha = 1
}

/** 뾰족지붕 집 한 채. 창 몇 개에 불이 켜져 있다 */
function drawHouse(context, x, y, width, height, color) {
  context.fillStyle = color
  context.fillRect(x, y - height, width, height + 60)
  fillPolygon(context, [
    [x - 14, y - height],
    [x + width * (0.4 + nextRandom() * 0.2), y - height - 90 - nextRandom() * 110],
    [x + width + 14, y - height],
  ])
  context.fillRect(x + width * 0.72, y - height - 80, 18, 80)
  for (let step = 0; step < 4; step++) {
    if (nextRandom() >= 0.4) continue

    const windowX = x + 18 + (step % 2) * width * 0.44
    const windowY = y - height + 30 + Math.floor(step / 2) * 60
    drawGlow(context, windowX + 9, windowY + 12, 50, '#ffc84a', 0.6)
    context.fillStyle = '#ffd87a'
    context.fillRect(windowX, windowY, 18, 26)
    context.fillStyle = color
  }
}

/** 안개 낀 항구: 달, 뾰족지붕, 바다 */
function drawHarbor(context, floor, scene) {
  const gradient = context.createLinearGradient(0, 0, 0, floor)
  scene.sky.forEach((color, index) => gradient.addColorStop(index / (scene.sky.length - 1), color))
  context.fillStyle = gradient
  context.fillRect(0, 0, WIDTH, HEIGHT)
  if (scene.moon) {
    const [x, y, radius, color] = scene.moon
    drawGlow(context, x, y, radius * 4.5, color, 0.7)
    context.fillStyle = '#f4f8e4'
    fillCircle(context, x, y, radius)
    context.fillStyle = '#c8d4c0'
    for (const [offsetX, offsetY, size] of [
      [-0.3, -0.2, 0.2],
      [0.25, 0.3, 0.26],
      [0.3, -0.35, 0.13],
    ]) {
      fillCircle(context, x + offsetX * radius, y + offsetY * radius, size * radius)
    }
  }
  drawFog(context, '#d8f0e8', 34, 60, 640)
  for (let layer = 0; layer < 2; layer++) {
    for (let index = 0; index < 15; index++) {
      const x = index * 146 - 40 + nextRandom() * 40
      const width = 110 + nextRandom() * 60
      const height = [320, 220][layer] * (0.6 + nextRandom() * 0.6)
      const y = floor - 200 + layer * 40
      drawHouse(context, x, y, width, height, scene.town[layer])
    }
  }
  context.fillStyle = scene.sea
  context.fillRect(0, floor - 170, WIDTH, HEIGHT)
  for (let index = 0; index < 130; index++) {
    context.globalAlpha = 0.3
    context.fillStyle = index % 2 ? scene.sky[2] : '#0a1a20'
    context.fillRect(
      nextRandom() * WIDTH,
      floor - 165 + nextRandom() * 170,
      40 + nextRandom() * 160,
      4 + nextRandom() * 4,
    )
  }
  context.globalAlpha = 1
  drawFog(context, '#c8e8e0', 22, floor - 260, floor)
}

/** 판자벽 방 */
function drawRoom(context, floor, scene) {
  for (let index = 0; index < 32; index++) {
    context.fillStyle = [scene.wall[0], scene.wall[1], scene.stone][(index * 5) % 3]
    context.fillRect(index * 64, 0, 60, floor)
    context.fillStyle = scene.wall[2]
    context.fillRect(index * 64 + 60, 0, 5, floor)
    context.strokeStyle = scene.wall[2]
    context.globalAlpha = 0.4
    context.lineWidth = 3
    for (let step = 0; step < 4; step++) {
      const y = nextRandom() * floor
      context.beginPath()
      context.moveTo(index * 64 + 14 + nextRandom() * 30, y)
      context.quadraticCurveTo(index * 64 + 34, y + 70, index * 64 + 16 + nextRandom() * 28, y + 170)
      context.stroke()
    }
    context.globalAlpha = 1
  }
  context.fillStyle = scene.wall[2]
  context.fillRect(0, 0, WIDTH, 46)
  context.fillStyle = scene.stone
  context.fillRect(0, 46, WIDTH, 20)
  for (const x of [540, 1508]) {
    context.fillStyle = scene.wall[2]
    context.fillRect(x - 46, 0, 92, floor)
    context.fillStyle = scene.edge
    context.globalAlpha = 0.6
    context.fillRect(x + (x < WIDTH / 2 ? 32 : -44), 0, 12, floor)
    context.globalAlpha = 1
  }
  if (scene.window) {
    const [x, y, width, height] = scene.window
    context.save()
    context.beginPath()
    traceArch(context, x, y + height / 2, width, height, true)
    context.clip()
    drawHarbor(context, y + height / 2 + 120, scene)
    context.restore()
    context.strokeStyle = scene.wall[2]
    context.lineWidth = 34
    context.beginPath()
    traceArch(context, x, y + height / 2, width, height, true)
    context.closePath()
    context.stroke()
    context.strokeStyle = scene.edge
    context.lineWidth = 8
    context.stroke()
    context.strokeStyle = scene.wall[2]
    context.lineWidth = 14
    context.beginPath()
    context.moveTo(x, y - height / 2)
    context.lineTo(x, y + height / 2)
    context.moveTo(x - width / 2, y + height * 0.1)
    context.lineTo(x + width / 2, y + height * 0.1)
    context.stroke()
  }
  context.fillStyle = scene.wall[2]
  context.fillRect(0, floor - 34, WIDTH, 40)
}

/** 물속: 위에서 드는 빛과 흔들리는 해초 */
function drawDeep(context, floor, scene) {
  const gradient = context.createLinearGradient(0, 0, 0, HEIGHT)
  scene.sky.forEach((color, index) => gradient.addColorStop(index / (scene.sky.length - 1), color))
  context.fillStyle = gradient
  context.fillRect(0, 0, WIDTH, HEIGHT)
  context.save()
  context.globalCompositeOperation = 'screen'
  for (let index = 0; index < 9; index++) {
    const x = 500 + index * 130 + nextRandom() * 60
    context.globalAlpha = 0.1 + nextRandom() * 0.1
    context.fillStyle = scene.edge
    fillPolygon(context, [
      [x, 0],
      [x + 70, 0],
      [x + 40 + (x - 1024) * 0.5, floor],
      [x - 110 + (x - 1024) * 0.5, floor],
    ])
  }
  context.restore()
  for (let layer = 0; layer < 3; layer++) {
    context.fillStyle = scene.ruin[layer]
    for (let index = 0; index < 9; index++) {
      const x = index * 250 + nextRandom() * 120 - 60
      const width = 70 + nextRandom() * 80
      const height = [620, 480, 270][layer] * (0.5 + nextRandom() * 0.6)
      const angle = (nextRandom() - 0.5) * 0.24
      context.save()
      context.translate(x, floor)
      context.rotate(angle)
      fillPolygon(context, [
        [-width / 2, 60],
        [-width * 0.36, -height],
        [-width * 0.1, -height - 50 * nextRandom()],
        [width * 0.36, -height + 40 * nextRandom()],
        [width / 2, 60],
      ])
      context.fillRect(-width * 0.58, -height * 0.9, width * 1.16, 24)
      context.restore()
    }
  }
  for (let index = 0; index < 44; index++) {
    const x = nextRandom() * WIDTH
    const height = 90 + nextRandom() * 260
    if (Math.abs(x - 1024) < 230) continue
    context.strokeStyle = [scene.ruin[2], '#2a7a5a', '#1c5a4a'][index % 3]
    context.lineWidth = 10 + nextRandom() * 10
    context.beginPath()
    context.moveTo(x, HEIGHT)
    context.bezierCurveTo(x + 50, floor - height * 0.3, x - 60, floor - height * 0.6, x + 24, floor - height)
    context.stroke()
  }
  for (let index = 0; index < 46; index++) {
    context.globalAlpha = 0.55
    context.strokeStyle = '#d8fff4'
    context.lineWidth = 3
    context.beginPath()
    context.arc(520 + nextRandom() * 1010, nextRandom() * floor, 4 + nextRandom() * nextRandom() * 20, 0, FULL_CIRCLE)
    context.stroke()
  }
  context.globalAlpha = 1
  context.fillStyle = scene.ruin[2]
  context.fillRect(0, floor - 30, WIDTH, 200)
}

/** 밤의 항구에서 함께 쓰는 색 */
const NIGHT = { sky: ['#0e2236', '#24505a', '#7aa898'], town: ['#2c5056', '#142c34'], sea: '#143c46' }
/** 바닷속에서 함께 쓰는 색 */
const SEA = { sky: ['#2a8a90', '#12505e', '#06202e'], ruin: ['#1c6068', '#144650', '#0a2a34'], edge: '#a0fff0' }
/** 고리에 걸린 등 */
const drawLantern = (context, x, y, size, color = '#ffc85a') => {
  drawGlow(context, x, y, size * 5, color, 0.85)
  context.fillStyle = '#1a1410'
  context.fillRect(x - size * 0.5, y - size, size, size * 0.24)
  context.fillRect(x - size * 0.5, y + size * 0.7, size, size * 0.24)
  context.fillStyle = '#fff0c0'
  context.beginPath()
  context.roundRect(x - size * 0.38, y - size * 0.76, size * 0.76, size * 1.46, 9)
  context.fill()
  context.strokeStyle = '#1a1410'
  context.lineWidth = 5
  context.beginPath()
  context.arc(x, y - size * 1.2, size * 0.3, 0, FULL_CIRCLE)
  context.moveTo(x, y - size * 0.76)
  context.lineTo(x, y + size * 0.7)
  context.stroke()
}

/** 굽이치는 굵은 촉수 하나와 빨판. bend는 옆으로 휘는 정도 */
const drawTentacle = (context, startX, startY, endX, endY, bend, thickness, color, suckerColor) => {
  const getPoint = (progress) => [
    (1 - progress) ** 2 * startX +
      2 * (1 - progress) * progress * ((startX + endX) / 2 + bend) +
      progress * progress * endX,
    (1 - progress) ** 2 * startY +
      2 * (1 - progress) * progress * ((startY + endY) / 2) +
      progress * progress * endY +
      Math.sin(progress * 7) * 24,
  ]
  for (let index = 0; index <= 60; index++) {
    const [x, y] = getPoint(index / 60)
    context.fillStyle = color
    fillCircle(context, x, y, thickness * (1 - index / 66))
  }
  for (let index = 1; index < 22; index++) {
    const [x, y] = getPoint(index / 23)
    const radius = thickness * (1 - index / 25)
    context.fillStyle = suckerColor
    fillCircle(context, x + radius * 0.36, y, radius * 0.3)
    context.fillStyle = color
    fillCircle(context, x + radius * 0.36, y, radius * 0.13)
  }
}

/** 단서 종이에 적힌 글줄 */
function drawWriting(context) {
  for (let step = 0; step < 4; step++) context.fillRect(-24, -26 + step * 15, 48 - (step % 2) * 14, 5)
}

/** 단서 사진에 찍힌 사람 */
function drawPersonIcon(context) {
  context.beginPath()
  context.arc(0, -10, 15, 0, FULL_CIRCLE)
  context.roundRect(-20, 6, 40, 26, 9)
  context.fill()
}

/** 묘비 하나: 둥근 비석, 십자가, 뾰족한 기둥 */
function drawTombstone(context, kind) {
  context.beginPath()
  if (kind === 'cross') {
    context.rect(-18, -260, 36, 260)
    context.rect(-80, -200, 160, 34)
  } else if (kind === 'spire') {
    context.moveTo(-50, 0)
    context.lineTo(-30, -280)
    context.lineTo(0, -330)
    context.lineTo(30, -280)
    context.lineTo(50, 0)
  } else {
    context.moveTo(-70, 0)
    context.lineTo(-70, -150)
    context.arc(0, -150, 70, PI, 0)
    context.lineTo(70, 0)
  }
  context.fill()
  context.stroke()
  if (kind === 'round') {
    context.fillStyle = '#2c3050'
    for (let index = 0; index < 3; index++) context.fillRect(-40, -140 + index * 28, 80 - index * 16, 9)
  }
}

/** 상대마다의 배경. frame은 장소의 틀, props는 그 안의 물건 */
export const WALLS = {
  // 썰물 빠진 부두 밑
  coward: {
    ...NIGHT,
    moon: [1190, 250, 72, '#c8ffe8'],
    glow: '#8ae0c8',
    frame: drawHarbor,
    wall: ['#143440', '#1f4c54', '#081820'],
    props(context, floor) {
      for (const x of [600, 760, 1300, 1460]) {
        context.fillStyle = '#20180f'
        fillPolygon(context, [
          [x - 32, floor],
          [x - 24, 60],
          [x + 24, 60],
          [x + 32, floor],
        ])
        context.fillStyle = '#4a7a5a'
        context.fillRect(x - 32, floor - 240, 64, 240)
        context.fillStyle = '#d8d0b0'
        for (let index = 0; index < 12; index++) {
          fillCircle(context, x - 24 + nextRandom() * 48, floor - 30 - nextRandom() * 230, 6 + nextRandom() * 5)
        }
      }
      context.fillStyle = '#2e2216'
      context.fillRect(480, 40, 1090, 60)
      for (let index = 0; index < 15; index++) {
        context.fillStyle = '#160f08'
        context.fillRect(480 + index * 76, 40, 6, 60)
      }
      context.strokeStyle = '#b8a070'
      context.lineWidth = 4
      for (let index = 0; index < 9; index++) {
        context.beginPath()
        context.moveTo(790 + index * 26, 100)
        context.quadraticCurveTo(850 + index * 14, 240, 980 + index * 6, 100 + index * 16)
        context.moveTo(790 + index * 5, 100 + index * 17)
        context.quadraticCurveTo(880, 180 + index * 10, 1000, 100 + index * 5)
        context.stroke()
      }
      for (const [x, scale] of [
        [680, 1],
        [1390, 1.1],
      ]) {
        context.fillStyle = '#5a3a22'
        context.beginPath()
        context.roundRect(x - 60 * scale, floor - 130 * scale, 120 * scale, 130 * scale, 18)
        context.fill()
        context.strokeStyle = '#1a120a'
        context.lineWidth = 6
        context.stroke()
        context.fillStyle = '#8a9aa0'
        context.fillRect(x - 62 * scale, floor - 100 * scale, 124 * scale, 12)
        context.fillRect(x - 62 * scale, floor - 40 * scale, 124 * scale, 12)
        for (let index = 0; index < 5; index++) {
          context.fillStyle = index % 2 ? '#a8c8d0' : '#7aa0b0'
          context.beginPath()
          context.ellipse(
            x - 40 * scale + index * 20 * scale,
            floor - 146 * scale,
            13,
            32,
            0.4 - index * 0.2,
            0,
            FULL_CIRCLE,
          )
          context.fill()
        }
      }
      drawLantern(context, 760, 210, 34)
    },
  },
  // 점성술사의 방
  bluffer: {
    wall: ['#3a1f4e', '#4e2a62', '#150a1e'],
    stone: '#5e3470',
    edge: '#e0a85a',
    ...NIGHT,
    glow: '#ffb070',
    frame: drawRoom,
    props(context, floor) {
      for (const side of [-1, 1]) {
        context.fillStyle = '#8a2a5a'
        context.beginPath()
        context.moveTo(1024 + side * 60, 40)
        context.quadraticCurveTo(1024 + side * 330, 220, 1024 + side * 400, floor)
        context.lineTo(1024 + side * 490, floor)
        context.lineTo(1024 + side * 490, 40)
        context.fill()
        context.strokeStyle = '#5a1640'
        context.lineWidth = 10
        for (let index = 0; index < 4; index++) {
          context.beginPath()
          context.moveTo(1024 + side * (180 + index * 80), 40)
          context.quadraticCurveTo(1024 + side * (380 + index * 24), 300, 1024 + side * (420 + index * 18), floor)
          context.stroke()
        }
        context.fillStyle = GOLD
        for (let index = 0; index < 15; index++) {
          const progress = index / 14
          const x = 1024 + side * (60 + 340 * (1 - (1 - progress) ** 2))
          const y = 60 + (floor - 60) * progress * progress
          fillCircle(context, x, y, 9)
        }
      }
      // 별자리 원반
      drawGlow(context, 1024, 380, 420, '#ffc87a', 0.6)
      context.fillStyle = '#1c1440'
      fillCircle(context, 1024, 380, 250)
      context.strokeStyle = GOLD
      context.lineWidth = 14
      context.stroke()
      context.lineWidth = 5
      for (const radius of [205, 120]) {
        context.beginPath()
        context.arc(1024, 380, radius, 0, FULL_CIRCLE)
        context.stroke()
      }
      for (let index = 0; index < 12; index++) {
        const angle = (index * PI) / 6
        context.beginPath()
        context.moveTo(1024 + Math.cos(angle) * 205, 380 + Math.sin(angle) * 205)
        context.lineTo(1024 + Math.cos(angle) * 248, 380 + Math.sin(angle) * 248)
        context.stroke()
      }
      context.fillStyle = '#ffe49a'
      fillCircle(context, 1024, 380, 58)
      context.fillStyle = '#1c1440'
      fillCircle(context, 1046, 368, 48)
      const points = Array.from({ length: 9 }, (_, index) => [
        1024 + Math.cos(index * 0.72) * (140 + (index % 3) * 22),
        380 + Math.sin(index * 0.72) * (140 + (index % 3) * 22),
      ])
      context.strokeStyle = '#8ad0ff'
      context.lineWidth = 4
      context.beginPath()
      points.forEach((star) => context.lineTo(...star))
      context.stroke()
      for (const star of points) {
        drawGlow(context, ...star, 34, '#c8f0ff', 1)
        context.fillStyle = '#fff'
        fillCircle(context, ...star, 8)
      }
      for (const [x, height] of [
        [660, 120],
        [700, 80],
        [1350, 130],
        [1395, 76],
      ]) {
        context.fillStyle = '#e8dcc0'
        context.fillRect(x - 13, floor - 60 - height, 26, height)
        drawFlame(context, x, floor - 62 - height, 22, '#ffa83a', '#ffe08a')
      }
    },
  },
  // 폭풍 속 갑판
  charger: {
    sky: ['#101c30', '#2c4a62', '#6a8a98'],
    town: ['#2c4a5a', '#182e3c'],
    sea: '#1c4454',
    glow: '#a8d0e0',
    wall: ['#18283c', '#2c4658', '#0a121c'],
    frame(context, floor, scene) {
      const gradient = context.createLinearGradient(0, 0, 0, floor)
      scene.sky.forEach((color, index) => gradient.addColorStop(index / 2, color))
      context.fillStyle = gradient
      context.fillRect(0, 0, WIDTH, HEIGHT)
      for (let index = 0; index < 40; index++) {
        context.globalAlpha = 0.25
        context.fillStyle = index % 2 ? '#0c1626' : '#4a6a80'
        fillEllipse(context, nextRandom() * WIDTH, nextRandom() * 420, 140 + nextRandom() * 260, 40 + nextRandom() * 70)
      }
      context.globalAlpha = 1
      context.lineJoin = 'round'
      for (const [x, alpha] of [
        [780, 1],
        [1290, 0.8],
      ]) {
        const points = [
          [x, 0],
          [x - 40, 130],
          [x + 20, 150],
          [x - 60, 330],
          [x - 10, 340],
          [x - 90, 560],
        ]
        drawGlow(context, x - 30, 260, 420 * alpha, '#c8e8ff', 0.8)
        for (const [lineWidth, strokeColor] of [
          [20, '#a8d8ff'],
          [8, '#ffffff'],
        ]) {
          context.strokeStyle = strokeColor
          context.lineWidth = lineWidth
          context.beginPath()
          points.forEach((point) => context.lineTo(...point))
          context.stroke()
        }
      }
      for (let layer = 0; layer < 4; layer++) {
        context.fillStyle = ['#3a6a7c', '#2a5468', '#1c4052', '#102c3c'][layer]
        context.beginPath()
        context.moveTo(0, HEIGHT)
        for (let index = 0; index <= 10; index++) {
          const x = index * 230 - 120 + layer * 70
          const y = floor - 380 + layer * 90
          context.lineTo(x, y + 60)
          context.quadraticCurveTo(x + 130, y - 90, x + 200, y + 10)
          context.quadraticCurveTo(x + 160, y + 10, x + 170, y + 50)
        }
        context.lineTo(WIDTH, HEIGHT)
        context.fill()
        context.strokeStyle = '#d8f0f4'
        context.lineWidth = 6
        context.globalAlpha = 0.6
        context.stroke()
        context.globalAlpha = 1
      }
    },
    props(context, floor) {
      context.fillStyle = '#2a1a10'
      context.fillRect(990, 0, 68, floor)
      context.fillRect(620, 210, 810, 34)
      context.fillStyle = '#c8bc9a'
      context.beginPath()
      context.moveTo(650, 244)
      context.lineTo(1400, 244)
      context.quadraticCurveTo(1330, 480, 1420, 650)
      context.lineTo(1190, 590)
      context.lineTo(1024, 680)
      context.lineTo(800, 600)
      context.lineTo(630, 690)
      context.quadraticCurveTo(720, 460, 650, 244)
      context.fill()
      context.strokeStyle = '#7a6a4a'
      context.lineWidth = 6
      for (let index = 1; index < 6; index++) {
        context.beginPath()
        context.moveTo(650 + index * 125, 244)
        context.quadraticCurveTo(640 + index * 125 + 20, 440, 640 + index * 126, 620)
        context.stroke()
      }
      context.strokeStyle = '#1a110a'
      context.lineWidth = 7
      for (const side of [-1, 1])
        for (let index = 0; index < 4; index++) {
          context.beginPath()
          context.moveTo(1024, 40)
          context.lineTo(1024 + side * (420 + index * 60), floor)
          context.stroke()
        }
      context.fillStyle = '#4a2e1a'
      context.fillRect(480, floor - 130, 1100, 30)
      for (let index = 0; index < 18; index++) context.fillRect(500 + index * 62, floor - 130, 18, 130)
      drawLantern(context, 660, 340, 38)
      drawLantern(context, 1390, 340, 38)
      context.strokeStyle = '#c8e0ec'
      context.globalAlpha = 0.35
      context.lineWidth = 3
      for (let index = 0; index < 200; index++) {
        const x = nextRandom() * WIDTH
        const y = nextRandom() * floor
        context.beginPath()
        context.moveTo(x, y)
        context.lineTo(x - 26, y + 80)
        context.stroke()
      }
      context.globalAlpha = 1
    },
  },
  // 탐정 사무소
  honest: {
    wall: ['#4a3828', '#5c4632', '#1a120c'],
    stone: '#66503a',
    edge: '#d8a868',
    ...NIGHT,
    moon: [930, 250, 54, '#e8f0c8'],
    window: [900, 380, 420, 560],
    glow: '#ffcf80',
    frame: drawRoom,
    props(context, floor) {
      // 실로 이은 단서 판
      context.fillStyle = '#a87a4a'
      context.fillRect(1160, 170, 330, 400)
      context.strokeStyle = '#3a2414'
      context.lineWidth = 16
      context.strokeRect(1160, 170, 330, 400)
      const points = [
        [1220, 240],
        [1330, 220],
        [1440, 260],
        [1240, 360],
        [1350, 350],
        [1440, 420],
        [1230, 490],
        [1350, 500],
      ]
      points.forEach(([x, y], index) => {
        context.save()
        context.translate(x, y)
        context.rotate((nextRandom() - 0.5) * 0.3)
        context.fillStyle = index % 3 ? '#f0e4c4' : '#c8d0c0'
        context.fillRect(-34, -40, 68, 80)
        context.fillStyle = '#5a4a3a'
        if (index % 2) drawWriting(context)
        else drawPersonIcon(context)
        context.restore()
      })
      context.strokeStyle = '#d8282a'
      context.lineWidth = 5
      context.beginPath()
      for (const letterIndex of [0, 4, 2, 5, 7, 4, 3, 6])
        context.lineTo(points[letterIndex][0], points[letterIndex][1] - 34)
      context.stroke()
      for (const [x, y] of points) {
        context.fillStyle = '#ff4a3a'
        fillCircle(context, x, y - 34, 9)
      }
      context.fillStyle = '#2c1c10'
      context.fillRect(1170, floor - 330, 320, 330)
      for (let row = 0; row < 3; row++)
        for (let index = 0; index < 12; index++) {
          const height = 62 + nextRandom() * 24
          context.fillStyle = ['#8a2a2a', '#2f5a5a', '#8a6a2a', '#3a3a62', '#5a3a22'][(nextRandom() * 5) | 0]
          context.fillRect(1184 + index * 25, floor - 230 + row * 104 - height, 21, height)
          if (!row) continue
        }
      context.fillStyle = '#2f6a4a'
      context.beginPath()
      context.moveTo(610, floor - 210)
      context.quadraticCurveTo(690, floor - 300, 770, floor - 210)
      context.fill()
      context.fillStyle = BRASS
      context.fillRect(684, floor - 210, 13, 130)
      context.fillRect(640, floor - 90, 100, 18)
      drawGlow(context, 690, floor - 170, 260, '#ffe08a', 0.8)
    },
  },
  // 가라앉은 배
  rock: {
    ...SEA,
    glow: '#5af0dc',
    frame: drawDeep,
    wall: ['#12505e', '#1c6a72', '#06202a'],
    props(context, floor) {
      context.save()
      context.translate(1024, floor + 10)
      context.rotate(-0.09)
      context.fillStyle = '#2c2a22'
      context.beginPath()
      context.moveTo(-470, -420)
      context.quadraticCurveTo(-410, 40, -140, 30)
      context.lineTo(300, 30)
      context.quadraticCurveTo(470, -60, 520, -520)
      context.lineTo(430, -420)
      context.quadraticCurveTo(0, -320, -470, -420)
      context.fill()
      context.strokeStyle = '#5a5a44'
      context.lineWidth = 7
      for (let index = 0; index < 5; index++) {
        context.beginPath()
        context.moveTo(-440 + index * 26, -350 + index * 74)
        context.quadraticCurveTo(0, -260 + index * 72, 460 - index * 34, -370 + index * 76)
        context.stroke()
      }
      context.fillStyle = '#071c22'
      fillPolygon(context, [
        [-90, -240],
        [30, -280],
        [130, -200],
        [90, -70],
        [-50, -60],
      ])
      for (const x of [-290, -190, 230, 320]) {
        drawGlow(context, x, -200, 90, '#5affdc', 0.6)
        context.fillStyle = '#8affe8'
        fillCircle(context, x, -200, 22)
        context.strokeStyle = BRASS
        context.lineWidth = 9
        context.stroke()
      }
      context.fillStyle = '#2c2a22'
      context.fillRect(-30, -860, 40, 520)
      context.fillRect(-210, -740, 400, 24)
      context.restore()
      context.strokeStyle = '#8a7a4a'
      context.lineWidth = 22
      context.beginPath()
      context.moveTo(1420, floor)
      context.lineTo(1420, floor - 250)
      context.moveTo(1360, floor - 190)
      context.lineTo(1480, floor - 190)
      context.moveTo(1330, floor - 90)
      context.quadraticCurveTo(1420, floor + 40, 1510, floor - 90)
      context.stroke()
      context.lineWidth = 14
      context.beginPath()
      context.arc(1420, floor - 280, 30, 0, FULL_CIRCLE)
      context.stroke()
    },
  },
  // 빛 없는 해구
  ambusher: {
    sky: ['#1c1440', '#140e34', '#06040f'],
    ruin: ['#2a1f58', '#1e1644', '#110c2a'],
    edge: '#8a7aff',
    glow: '#b05aff',
    frame: drawDeep,
    wall: ['#1c1440', '#2a1c58', '#06040f'],
    props(context, floor) {
      for (let index = 0; index < 26; index++) {
        const x = 540 + nextRandom() * 980
        const y = 90 + nextRandom() * 760
        const color = ['#ffe86a', '#5af0ff', '#ff6ad8'][index % 3]
        const radius = 4 + nextRandom() * 9
        drawGlow(context, x, y, radius * 9, color, 0.8)
        context.fillStyle = '#fff'
        fillCircle(context, x, y, radius)
      }
      // 매달린 등불들과 그 아래의 이빨
      for (const [x, y, scale] of [
        [730, 330, 1],
        [1320, 430, 1.1],
        [1130, 190, 0.7],
      ]) {
        context.strokeStyle = '#4a3478'
        context.lineWidth = 9 * scale
        context.beginPath()
        context.moveTo(x + 130 * scale, y + 210 * scale)
        context.quadraticCurveTo(x + 90 * scale, y - 120 * scale, x, y - 30 * scale)
        context.stroke()
        drawGlow(context, x, y, 260 * scale, '#ffe05a', 0.9)
        context.fillStyle = '#fff6c0'
        fillCircle(context, x, y, 27 * scale)
        context.fillStyle = '#120a28'
        fillEllipse(context, x + 90 * scale, y + 250 * scale, 190 * scale, 120 * scale)
        context.fillStyle = '#f0e8c8'
        for (let index = 0; index < 9; index++) {
          fillPolygon(context, [
            [x - 60 * scale + index * 32 * scale, y + 220 * scale],
            [x - 44 * scale + index * 32 * scale, y + (262 + (index % 2) * 24) * scale],
            [x - 30 * scale + index * 32 * scale, y + 220 * scale],
          ])
        }
        context.fillStyle = '#c8fff0'
        context.beginPath()
        context.arc(x + 30 * scale, y + 180 * scale, 9 * scale, 0, FULL_CIRCLE)
        context.arc(x + 150 * scale, y + 180 * scale, 9 * scale, 0, FULL_CIRCLE)
        context.fill()
      }
    },
  },
  // 벽에 눈이 돋은 지하실
  fickle: {
    wall: ['#2c4a34', '#3c6440', '#0e1a12'],
    stone: '#56784a',
    edge: '#b0d870',
    depth: ['#24402e', '#3a6038', '#7a9a3a'],
    glow: '#c8e85a',
    props(context, floor) {
      for (let index = 0; index < 30; index++) {
        const angle = index * 2.4
        const distance = 200 + nextRandom() * 320
        const x = 1024 + Math.cos(angle) * distance * 1.05
        const y = 500 + Math.sin(angle) * distance * 0.9
        const radius = 22 + nextRandom() * 40
        context.fillStyle = '#4a6a34'
        context.beginPath()
        context.ellipse(x, y, radius * 1.6, radius * 1.3, angle, 0, FULL_CIRCLE)
        context.fill()
        drawGlow(context, x, y, radius * 2.4, '#e8f05a', 0.4)
        context.fillStyle = '#f0e070'
        fillEllipse(context, x, y, radius, radius * 0.72)
        context.fillStyle = '#161c0a'
        fillEllipse(context, x + (1024 - x) * 0.03, y + (700 - y) * 0.03, radius * 0.18, radius * 0.56)
      }
      for (let index = 0; index < 26; index++) {
        const x = 560 + nextRandom() * 930
        context.strokeStyle = ['#6a9a44', '#8ab850', '#4a7a3a'][index % 3]
        context.lineCap = 'round'
        context.lineWidth = 12 + nextRandom() * 18
        context.beginPath()
        context.moveTo(x, 0)
        context.lineTo(x + (nextRandom() - 0.5) * 20, 60 + nextRandom() * 240)
        context.stroke()
      }
      context.fillStyle = '#5a8a3c'
      context.beginPath()
      context.moveTo(460, floor)
      for (let index = 0; index <= 14; index++)
        context.quadraticCurveTo(440 + index * 80, floor - 90 - nextRandom() * 70, 500 + index * 80, floor - 40)
      context.lineTo(1600, floor)
      context.fill()
    },
  },
  // 바닷가 묘지
  avenger: {
    sky: ['#141830', '#343a62', '#8a86a8'],
    town: ['#3a3c5e', '#1e2038'],
    sea: '#262a48',
    moon: [1100, 270, 120, '#c8d8ff'],
    glow: '#b8c0ff',
    frame: drawHarbor,
    wall: ['#1c2038', '#343a5c', '#0a0c18'],
    props(context, floor) {
      context.fillStyle = '#181a2c'
      context.beginPath()
      context.moveTo(400, HEIGHT)
      context.lineTo(400, floor - 90)
      context.quadraticCurveTo(1024, floor - 210, 1650, floor - 80)
      context.lineTo(1650, HEIGHT)
      context.fill()
      for (const [x, scale, angle, kind] of [
        [620, 1, -0.08, 'round'],
        [780, 0.8, 0.06, 'cross'],
        [1290, 0.85, -0.05, 'spire'],
        [1440, 1.05, 0.09, 'round'],
        [920, 0.6, 0.03, 'round'],
        [1160, 0.62, -0.06, 'cross'],
      ]) {
        context.save()
        context.translate(x, floor - 70)
        context.rotate(angle)
        context.scale(scale, scale)
        context.fillStyle = '#5c6288'
        context.strokeStyle = '#14162a'
        context.lineWidth = 8
        drawTombstone(context, kind)
        context.restore()
      }
      for (let index = 0; index < 16; index++) {
        const x = 560 + nextRandom() * 950
        const y = floor - 60 - nextRandom() * 40
        if (Math.abs(x - 1024) < 60) continue
        context.strokeStyle = '#2c4a3a'
        context.lineWidth = 5
        context.beginPath()
        context.moveTo(x, y + 50)
        context.lineTo(x + 6, y)
        context.stroke()
        context.fillStyle = '#c82a44'
        fillCircle(context, x + 6, y - 6, 14)
        context.fillStyle = '#ff6a7a'
        fillCircle(context, x + 3, y - 9, 6)
      }
      drawLantern(context, 700, floor - 150, 34, '#8ad0ff')
      drawLantern(context, 1370, floor - 160, 34, '#8ad0ff')
      drawFog(context, '#c8d0ff', 30, floor - 220, floor)
    },
  },
  // 가면이 걸린 예배당
  mimic: {
    wall: ['#1f3a30', '#2c5040', '#0a1610'],
    stone: '#3e6650',
    edge: '#c8b86a',
    depth: ['#1c3a2e', '#2c5a44', '#5a9a70'],
    isPointed: true,
    glow: '#8affb0',
    props(context, floor) {
      const drawMask = (x, y, scale, angle) => {
        context.save()
        context.translate(x, y)
        context.rotate(angle)
        drawGlow(context, 0, 0, 130 * scale, '#a0ffc0', 0.45)
        context.strokeStyle = '#16241c'
        context.lineWidth = 5
        context.beginPath()
        context.moveTo(0, -80 * scale)
        context.lineTo(0, -160 * scale)
        context.stroke()
        context.fillStyle = '#ece8d8'
        fillEllipse(context, 0, 0, 52 * scale, 76 * scale)
        context.fillStyle = '#b8b8a4'
        fillEllipse(context, 20 * scale, 14 * scale, 26 * scale, 56 * scale)
        context.fillStyle = '#ece8d8'
        fillEllipse(context, -5 * scale, 2 * scale, 38 * scale, 64 * scale)
        context.fillStyle = '#0c1410'
        context.beginPath()
        context.ellipse(-20 * scale, -12 * scale, 13 * scale, 7 * scale, 0.1, 0, FULL_CIRCLE)
        context.ellipse(20 * scale, -12 * scale, 13 * scale, 7 * scale, -0.1, 0, FULL_CIRCLE)
        context.fill()
        context.restore()
      }
      for (const [x, y, scale, angle] of [
        [720, 300, 1, -0.08],
        [1330, 290, 1.05, 0.08],
        [860, 200, 0.75, 0.05],
        [1190, 190, 0.78, -0.05],
        [690, 560, 0.9, 0.08],
        [1360, 570, 0.95, -0.1],
        [840, 450, 0.65, -0.04],
        [1210, 440, 0.65, 0.05],
      ])
        drawMask(x, y, scale, angle)
      drawGlow(context, 1024, 330, 340, '#7affa8', 0.7)
      context.fillStyle = GOLD
      fillEllipse(context, 1024, 330, 132, 78)
      context.fillStyle = '#14281e'
      fillEllipse(context, 1024, 330, 104, 55)
      context.fillStyle = '#8affb0'
      fillCircle(context, 1024, 330, 48)
      context.fillStyle = '#0a1410'
      fillEllipse(context, 1024, 330, 13, 42)
      context.strokeStyle = GOLD
      context.lineWidth = 9
      for (let index = 0; index < 12; index++) {
        const angle = (index * PI) / 6 + 0.26
        context.beginPath()
        context.moveTo(1024 + Math.cos(angle) * 156, 330 + Math.sin(angle) * 104)
        context.lineTo(1024 + Math.cos(angle) * 205, 330 + Math.sin(angle) * 156)
        context.stroke()
      }
      for (const side of [-1, 1])
        for (let index = 0; index < 6; index++) {
          const x = 1024 + side * (230 + index * 42)
          const height = 50 + nextRandom() * 90
          context.fillStyle = '#d8d8c0'
          context.fillRect(x - 9, floor - 20 - height, 18, height)
          drawFlame(context, x, floor - 20 - height, 18, '#4ae88a', '#d0ffd8')
        }
    },
  },
  // 가라앉은 도시의 옥좌
  ruler: {
    sky: ['#1c6a68', '#0e4048', '#041a20'],
    ruin: ['#1f6a60', '#154a48', '#0a2a2e'],
    edge: '#8affc8',
    glow: '#5affa8',
    frame: drawDeep,
    wall: ['#0e4048', '#1c6058', '#041418'],
    props(context, floor) {
      for (const side of [-1, 1]) {
        drawTentacle(
          context,
          1024 + side * 500,
          floor + 40,
          1024 + side * 350,
          130,
          side * 190,
          74,
          '#1f6a50',
          '#b8c890',
        )
        drawTentacle(
          context,
          1024 + side * 330,
          floor + 60,
          1024 + side * 540,
          330,
          -side * 150,
          54,
          '#2c8060',
          '#c8d49a',
        )
      }
      context.fillStyle = '#123c3c'
      context.beginPath()
      context.moveTo(760, floor)
      context.lineTo(820, 330)
      context.lineTo(890, 190)
      context.lineTo(960, 300)
      context.lineTo(1024, 110)
      context.lineTo(1088, 300)
      context.lineTo(1158, 190)
      context.lineTo(1228, 330)
      context.lineTo(1288, floor)
      context.fill()
      context.strokeStyle = GOLD
      context.lineWidth = 10
      context.stroke()
      drawGlow(context, 1024, 350, 300, '#ffd86a', 0.7)
      context.fillStyle = GOLD
      fillEllipse(context, 1024, 350, 82, 50)
      context.fillStyle = '#e83a3a'
      fillEllipse(context, 1024, 350, 17, 45)
      context.strokeStyle = '#4ae0a0'
      context.lineWidth = 6
      for (const side of [-1, 1])
        for (let index = 0; index < 6; index++) {
          const x = 1024 + side * (150 + index * 8)
          const y = 470 + index * 84
          context.beginPath()
          context.arc(x, y, 22, index, index + 4.4)
          context.moveTo(x - 24, y + 30)
          context.lineTo(x + 24, y + 30)
          context.stroke()
        }
      for (let index = 0; index < 46; index++) {
        const x = 620 + nextRandom() * 800
        const y = floor - 6 - nextRandom() * 34
        context.fillStyle = index % 3 ? GOLD : '#a8762a'
        fillEllipse(context, x, y, 19, 9)
      }
    },
  },
}

/** 물때 낀 뱃전 같은 식탁 */
export function drawTable() {
  const SIZE = 1400
  const canvas = createCanvas(SIZE, SIZE)
  const context = canvas.getContext('2d')
  const center = SIZE / 2
  context.fillStyle = '#12262a'
  context.fillRect(0, 0, SIZE, SIZE)
  for (let index = 0; index < 22; index++) {
    const y = (index * SIZE) / 22
    context.fillStyle = ['#254a48', '#1e3e40', '#2c5450', '#22443f'][(index * 7) % 4]
    context.fillRect(0, y, SIZE, SIZE / 22 - 5)
    for (let step = 0; step < 9; step++) {
      context.strokeStyle = step % 2 ? '#132c2e' : '#4a7a6c'
      context.globalAlpha = 0.45
      context.lineWidth = 2 + nextRandom() * 3
      const lineY = y + nextRandom() * 56
      const x = nextRandom() * SIZE
      context.beginPath()
      context.moveTo(x, lineY)
      context.bezierCurveTo(x + 120, lineY + 9, x + 240, lineY - 9, x + 420, lineY)
      context.stroke()
    }
    context.globalAlpha = 1
  }
  // 젖은 자리와 따개비
  for (let index = 0; index < 24; index++) {
    context.globalAlpha = 0.22
    context.fillStyle = index % 2 ? '#7ac8b0' : '#0a1c20'
    context.beginPath()
    context.ellipse(
      nextRandom() * SIZE,
      nextRandom() * SIZE,
      40 + nextRandom() * 90,
      24 + nextRandom() * 50,
      nextRandom() * 3,
      0,
      FULL_CIRCLE,
    )
    context.fill()
  }
  context.globalAlpha = 1
  const drawRing = (radius, lineWidth, color) => {
    context.strokeStyle = color
    context.lineWidth = lineWidth
    context.beginPath()
    context.arc(center, center, radius, 0, FULL_CIRCLE)
    context.stroke()
  }
  drawRing(center - 14, 28, '#6a5428')
  drawRing(center - 30, 6, '#d8b05a')
  drawRing(center - 96, 88, '#0c1e24')
  drawRing(center - 144, 7, '#a88a44')
  for (let index = 0; index < 72; index++) {
    const angle = (index / 72) * PI * 2
    context.save()
    context.translate(center + Math.cos(angle) * (center - 88), center + Math.sin(angle) * (center - 88))
    context.rotate(angle + PI / 2)
    context.strokeStyle = index % 6 === 0 ? '#6affc0' : '#b8964a'
    context.lineWidth = 5
    context.beginPath()
    if (index % 6 === 0) {
      context.ellipse(0, 0, 25, 14, 0, 0, FULL_CIRCLE)
      context.moveTo(0, -11)
      context.lineTo(0, 11)
    } else if (index % 2) {
      context.arc(0, 0, 16, 0.4, 4.6)
      context.moveTo(0, -4)
      context.arc(0, 0, 7, 3, 7)
    } else {
      context.moveTo(-10, -20)
      context.lineTo(10, 0)
      context.lineTo(-10, 20)
    }
    context.stroke()
    context.restore()
  }
  drawGlow(context, center, 260, 620, '#4aa890', 0.42)
  return canvas
}

/** 비늘 바탕에 촉수가 도는 카드 뒷면 */
export function drawCardBack() {
  const width = 500
  const height = 700
  const canvas = createCanvas(width, height)
  const context = canvas.getContext('2d')
  const x = width / 2
  const y = height / 2
  const gradient = context.createRadialGradient(x, y, 30, x, y, 420)
  gradient.addColorStop(0, '#1f6a5a')
  gradient.addColorStop(1, '#071c20')
  context.fillStyle = gradient
  context.fillRect(0, 0, width, height)
  context.strokeStyle = '#2f8470'
  context.lineWidth = 5
  for (let row = 0; row < 15; row++)
    for (let index = -1; index < 9; index++) {
      context.beginPath()
      context.arc(index * 64 + (row % 2) * 32, row * 52, 32, 0, PI)
      context.stroke()
    }
  context.strokeStyle = '#081416'
  context.lineWidth = 44
  context.strokeRect(0, 0, width, height)
  context.strokeStyle = GOLD
  context.lineWidth = 12
  context.strokeRect(34, 34, width - 68, height - 68)
  context.lineWidth = 4
  context.strokeRect(54, 54, width - 108, height - 108)
  context.lineCap = 'round'
  for (let index = 0; index < 8; index++) {
    const angle = (index * PI) / 4 + PI / 8
    for (let step = 0; step <= 26; step++) {
      const progress = step / 26
      const radius = 80 + progress * 130
      const swirl = angle + Math.sin(progress * 4) * 0.36
      context.fillStyle = '#123c36'
      fillCircle(
        context,
        x + Math.cos(swirl) * radius * 0.86,
        y + Math.sin(swirl) * radius * 1.16,
        27 * (1 - progress * 0.86),
      )
    }
  }
  for (let index = 0; index < 8; index++) {
    const angle = (index * PI) / 4 + PI / 8
    for (let step = 1; step <= 7; step++) {
      const progress = step / 8
      const radius = 80 + progress * 130
      const swirl = angle + Math.sin(progress * 4) * 0.36
      context.fillStyle = '#d8c080'
      fillCircle(
        context,
        x + Math.cos(swirl) * radius * 0.86,
        y + Math.sin(swirl) * radius * 1.16,
        9 * (1 - progress * 0.8),
      )
    }
  }
  context.fillStyle = GOLD
  context.beginPath()
  context.moveTo(x - 128, y)
  context.quadraticCurveTo(x, y - 142, x + 128, y)
  context.quadraticCurveTo(x, y + 142, x - 128, y)
  context.fill()
  context.fillStyle = '#081416'
  context.beginPath()
  context.moveTo(x - 104, y)
  context.quadraticCurveTo(x, y - 112, x + 104, y)
  context.quadraticCurveTo(x, y + 112, x - 104, y)
  context.fill()
  drawGlow(context, x, y, 120, '#6affb8', 0.9)
  context.fillStyle = '#8affc4'
  fillCircle(context, x, y, 46)
  context.fillStyle = '#081416'
  fillEllipse(context, x, y, 11, 42)
  return canvas
}
