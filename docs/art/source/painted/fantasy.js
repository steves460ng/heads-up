/** 판타지의 문양, 배경, 식탁, 카드 뒷면 */
import {
  PI,
  WIDTH,
  traceArch,
  capsule,
  drawChain,
  ellipsoid,
  drawFlame,
  drawGlow,
  createCanvas,
  nextRandom,
  CARVE,
  tube,
  torus,
  FULL_CIRCLE,
  fillCircle,
  fillEllipse,
  fillPolygon,
} from './kit.js'

/** 피해의 문양: 불을 머금은 용 */
function sculptDragon() {
  const green = '#3f8f3c'
  const darkGreen = '#235a2c'
  const belly = '#c3b25a'
  const horn = '#d9caa0'
  const neck = [
    [0.75, -1.9, -0.6, 0.62],
    [0.95, -1.0, -0.55, 0.52],
    [0.72, -0.2, -0.35, 0.44],
    [0.3, 0.32, -0.1, 0.42],
  ]
  const parts = [
    tube(neck, { color: green, blend: 0.2 }),
    tube(
      neck.map(([x, y, z, radius]) => [x - 0.2, y - 0.06, z + 0.2, radius * 0.72]),
      { color: belly, blend: 0.05 },
    ),
    ellipsoid(0.1, 0.45, 0.1, 0.46, 0.4, 0.42, { color: green, blend: 0.15 }),
    capsule([-0.1, 0.42, 0.25], [-0.98, 0.2, 0.62], 0.3, 0.17, { color: green, blend: 0.15 }),
    ellipsoid(-0.98, 0.3, 0.66, 0.16, 0.11, 0.17, { color: green, blend: 0.08 }),
    capsule([0.05, 0.12, 0.2], [-0.8, -0.32, 0.55], 0.2, 0.1, { color: darkGreen, blend: 0.1 }),
    capsule([-0.15, 0.12, 0.35], [-1.0, -0.1, 0.72], 0.05, 0.12, {
      ...CARVE,
      color: '#a02a16',
      blend: 0.05,
      glow: 0.35,
    }),
    ellipsoid(-1.05, 0.33, 0.8, 0.045, 0.03, 0.05, { ...CARVE, color: '#10240f', blend: 0.03 }),
    capsule([-0.05, 0.62, 0.42], [-0.42, 0.52, 0.6], 0.09, 0.05, { color: darkGreen, blend: 0.05 }),
    ellipsoid(-0.2, 0.47, 0.52, 0.1, 0.075, 0.08, { color: '#ffd23c', blend: 0.01, glow: 0.9 }),
    ellipsoid(-0.23, 0.47, 0.595, 0.02, 0.07, 0.03, { operation: 'paint', color: '#120800', blend: 0.02 }),
    [
      [0.2, 0.36],
      [-0.12, 0.02],
    ].map(([x, z]) =>
      tube(
        [
          [x + 0.1, 0.72, z, 0.13],
          [x + 0.55, 1.08, z - 0.2, 0.1],
          [x + 0.75, 1.55, z - 0.3, 0.02],
        ],
        { color: horn, blend: 0.05 },
      ),
    ),
    [
      [0.42, 0.3, 0.36],
      [0.4, 0.05, 0.36],
    ].map(([x, y, z]) => capsule([x, y, z], [x + 0.5, y - 0.02, z - 0.1], 0.1, 0.01, { color: horn, blend: 0.04 })),
  ]
  for (let index = 0; index < 6; index++)
    parts.push(
      capsule(
        [-0.42 - index * 0.1, 0.12 - index * 0.02, 0.62 + index * 0.035],
        [-0.45 - index * 0.1, -0.03 - index * 0.02 - (index === 4 ? 0.1 : 0), 0.66 + index * 0.035],
        0.036,
        0.006,
        { color: '#f4ecd0', blend: 0.01 },
      ),
    )
  for (let index = 0; index < 9; index++) {
    const progress = index / 8
    const y = 0.75 - progress * 2.3
    const x = 0.52 + Math.sin(progress * 2.4) * 0.75
    parts.push(capsule([x, y, -0.35], [x + 0.36, y + 0.26, -0.45], 0.12, 0.01, { color: darkGreen, blend: 0.05 }))
  }
  return [parts, [-1.35, -2, -1.2, 1.75, 1.7, 1.1]]
}

/** 자원의 문양: 으르렁대는 범 */
function sculptTiger() {
  const orange = '#e07a1e'
  const white = '#f1e3c4'
  const black = '#1a120e'
  const parts = [
    ellipsoid(0, 0.15, -0.1, 0.8, 0.74, 0.62, { color: orange }),
    ellipsoid(0, -0.95, -0.55, 1.05, 0.95, 0.6, { color: orange, blend: 0.2 }),
    ellipsoid(0.56, 0.78, -0.15, 0.24, 0.26, 0.14, { color: orange, isMirrored: 1, blend: 0.08 }),
    ellipsoid(0.57, 0.78, -0.04, 0.14, 0.16, 0.09, { ...CARVE, color: '#6b3a2a', isMirrored: 1, blend: 0.05 }),
    [0, 1, 2, 3].map((index) =>
      capsule([0.62, 0.0 - index * 0.18, 0.05], [1.05 - index * 0.05, -0.16 - index * 0.24, 0.05], 0.22, 0.04, {
        color: index % 2 ? white : orange,
        isMirrored: 1,
        blend: 0.06,
      }),
    ),
    capsule([0, 0.4, 0.42], [0, 0.0, 0.72], 0.2, 0.17, { color: orange, blend: 0.12 }),
    ellipsoid(0.2, -0.12, 0.62, 0.26, 0.19, 0.22, { color: white, isMirrored: 1, blend: 0.07 }),
    ellipsoid(0, 0.02, 0.86, 0.14, 0.085, 0.08, { color: '#c4574a', blend: 0.03 }),
    ellipsoid(0, -0.52, 0.42, 0.36, 0.22, 0.32, { color: white, blend: 0.08 }),
    ellipsoid(0, -0.33, 0.62, 0.3, 0.2, 0.3, { ...CARVE, color: '#5a1410', blend: 0.05 }),
    ellipsoid(0, -0.42, 0.5, 0.17, 0.07, 0.26, { color: '#c8484a', blend: 0.03 }),
    capsule([0.19, -0.2, 0.74], [0.2, -0.46, 0.78], 0.06, 0.008, { color: '#fff6dc', isMirrored: 1, blend: 0.01 }),
    capsule([0.17, -0.5, 0.66], [0.17, -0.34, 0.72], 0.045, 0.008, { color: '#fff6dc', isMirrored: 1, blend: 0.01 }),
    capsule([0.12, 0.38, 0.5], [0.52, 0.5, 0.3], 0.1, 0.09, { color: orange, isMirrored: 1, blend: 0.07 }),
    ellipsoid(0.31, 0.27, 0.5, 0.13, 0.085, 0.12, { ...CARVE, color: black, isMirrored: 1, blend: 0.03 }),
    ellipsoid(0.31, 0.27, 0.46, 0.1, 0.09, 0.08, { color: '#ffe04a', isMirrored: 1, blend: 0.01, glow: 0.8 }),
    ellipsoid(0.3, 0.27, 0.54, 0.03, 0.05, 0.03, { operation: 'paint', color: '#140a02', isMirrored: 1, blend: 0.02 }),
  ]
  const paintStripe = (start, end, radius) =>
    capsule(start, end, radius, radius * 0.3, { operation: 'paint', color: black, isMirrored: 1, blend: 0.03 })
  parts.push(
    paintStripe([0.0, 0.62, 0.45], [0.0, 0.95, 0.2], 0.06),
    paintStripe([0.14, 0.62, 0.42], [0.24, 0.9, 0.2], 0.06),
    paintStripe([0.0, 0.52, 0.52], [0.2, 0.58, 0.44], 0.045),
    paintStripe([0.5, 0.3, 0.38], [0.82, 0.42, 0.0], 0.06),
    paintStripe([0.52, 0.12, 0.38], [0.86, 0.14, 0.05], 0.065),
    paintStripe([0.5, -0.08, 0.36], [0.9, -0.16, 0.1], 0.06),
    paintStripe([0.52, -0.3, 0.2], [0.9, -0.5, 0.1], 0.065),
    paintStripe([0.4, 0.55, 0.36], [0.55, 0.72, 0.1], 0.05),
    paintStripe([0.25, -0.9, 0.1], [0.8, -0.8, 0.0], 0.08),
    paintStripe([0.3, -1.2, 0.1], [0.9, -1.15, 0.0], 0.09),
    paintStripe([0.1, 0.2, 0.62], [0.13, 0.05, 0.72], 0.03),
  )
  return [parts, [-1.35, -1.8, -1, 1.35, 1.2, 1.1]]
}

/** 회복의 문양: 날개를 편 불새 */
function sculptPhoenix() {
  const red = '#c8261c'
  const orange = '#ef7a1c'
  const yellow = '#ffc93c'
  const parts = []
  parts.push(
    ellipsoid(0, -0.1, 0.1, 0.3, 0.5, 0.3, { color: red }),
    tube(
      [
        [0, 0.25, 0.15, 0.2],
        [0.06, 0.6, 0.24, 0.13],
        [-0.02, 0.88, 0.3, 0.15],
      ],
      { color: red, blend: 0.1 },
    ),
    capsule([-0.08, 0.88, 0.42], [-0.42, 0.78, 0.55], 0.09, 0.01, { color: yellow, blend: 0.03 }),
    ellipsoid(-0.08, 0.95, 0.42, 0.04, 0.04, 0.04, { color: '#fff7c0', blend: 0.01, glow: 1 }),
    ellipsoid(0, 0.0, 0.32, 0.2, 0.32, 0.12, { color: orange, blend: 0.08 }),
  )
  for (let index = 0; index < 4; index++)
    parts.push(
      tube(
        [
          [0.03, 0.98, 0.25, 0.05],
          [0.14 + index * 0.09, 1.2 - index * 0.03, 0.15, 0.05],
          [0.2 + index * 0.16, 1.42 - index * 0.12, 0.1, 0.012],
        ],
        { color: index % 2 ? yellow : orange, blend: 0.03 },
      ),
    )
  for (let index = 0; index < 10; index++) {
    const angle = 1.42 - index * 0.2
    const length = 1.5 - Math.abs(index - 3) * 0.07
    const rootX = 0.32 + Math.cos(angle) * 0.36
    const rootY = 0.35 + Math.sin(angle) * 0.3
    parts.push(
      tube(
        [
          [0.16, 0.2, -0.02, 0.15],
          [rootX, rootY, -0.05, 0.13],
          [
            rootX + Math.cos(angle + 0.12) * length * 0.55,
            rootY + Math.sin(angle + 0.12) * length * 0.62,
            -0.1 - index * 0.02,
            0.1,
          ],
          [rootX + Math.cos(angle + 0.28) * length * 0.82, rootY + Math.sin(angle + 0.28) * length, -0.16, 0.012],
        ],
        { color: [red, orange, red, yellow][index % 4], isMirrored: 1, blend: 0.03 },
      ),
    )
    if (index < 8)
      parts.push(
        capsule([rootX, rootY, 0.05], [rootX + Math.cos(angle) * 0.5, rootY + Math.sin(angle) * 0.5, 0.04], 0.1, 0.03, {
          color: index % 2 ? orange : yellow,
          isMirrored: 1,
          blend: 0.03,
        }),
      )
  }
  for (let index = -3; index <= 3; index++)
    parts.push(
      tube(
        [
          [0, -0.45, 0, 0.12],
          [index * 0.13, -0.95, -0.05, 0.09],
          [index * 0.27 + 0.06, -1.45 + Math.abs(index) * 0.1, -0.05, 0.07],
          [index * 0.34, -1.85 + Math.abs(index) * 0.2, 0, 0.012],
        ],
        { color: index % 2 ? yellow : orange, blend: 0.03 },
      ),
    )
  return [parts, [-1.95, -2, -0.5, 1.95, 2.1, 0.8]]
}

/** 방해의 문양: 여덟 다리의 바다 괴물 */
function sculptKraken() {
  const blue = '#2f62b8'
  const darkBlue = '#1c3a7c'
  const suckerColor = '#e6b8a6'
  const parts = []
  parts.push(
    ellipsoid(0, 0.75, -0.15, 0.66, 0.88, 0.58, { color: blue }),
    ellipsoid(0, 0.0, 0.05, 0.56, 0.42, 0.5, { color: blue, blend: 0.15 }),
    capsule([0.14, 0.27, 0.46], [0.52, 0.42, 0.3], 0.1, 0.12, { color: darkBlue, isMirrored: 1, blend: 0.08 }),
    ellipsoid(0.32, 0.12, 0.42, 0.17, 0.15, 0.13, { color: '#ffd84a', isMirrored: 1, blend: 0.02, glow: 0.7 }),
    ellipsoid(0.31, 0.12, 0.54, 0.09, 0.035, 0.05, {
      operation: 'paint',
      color: '#0a0a18',
      isMirrored: 1,
      blend: 0.02,
    }),
  )
  for (let index = 0; index < 9; index++)
    parts.push(
      ellipsoid(
        Math.sin(index * 2.4) * 0.45,
        0.75 + Math.cos(index * 1.7) * 0.55,
        0.3,
        0.09 + (index % 3) * 0.03,
        0.09,
        0.09,
        {
          operation: 'paint',
          color: '#5f9be0',
          blend: 0.05,
        },
      ),
    )
  const makeSucker = (start, end, progress) => {
    const [x, y, z, radius] = start.map((value, axis) => value + (end[axis] - value) * progress)
    return ellipsoid(x, y - radius * 0.3, z + radius * 0.85, radius * 0.42, radius * 0.42, radius * 0.3, {
      color: suckerColor,
      blend: 0.02,
    })
  }
  const addArm = (points) => {
    parts.push(tube(points, { color: blue, blend: 0.08 }))
    for (let index = 1; index < points.length; index++) {
      const start = points[index - 1]
      const end = points[index]
      parts.push(makeSucker(start, end, 0.2), makeSucker(start, end, 0.6))
    }
  }
  for (const side of [-1, 1]) {
    addArm([
      [side * 0.3, -0.2, 0.1, 0.24],
      [side * 0.8, -0.55, 0.15, 0.2],
      [side * 1.22, -0.2, 0.2, 0.16],
      [side * 1.2, 0.4, 0.2, 0.12],
      [side * 0.92, 0.7, 0.25, 0.08],
      [side * 0.8, 0.5, 0.3, 0.03],
    ])
    addArm([
      [side * 0.22, -0.3, 0.25, 0.24],
      [side * 0.55, -0.95, 0.35, 0.2],
      [side * 1.05, -1.2, 0.35, 0.15],
      [side * 1.3, -0.9, 0.35, 0.1],
      [side * 1.1, -0.72, 0.4, 0.04],
    ])
    addArm([
      [side * 0.12, -0.3, 0.35, 0.22],
      [side * 0.2, -0.95, 0.5, 0.19],
      [side * -0.02, -1.5, 0.45, 0.15],
      [side * 0.35, -1.85, 0.4, 0.1],
    ])
    addArm([
      [side * 0.3, 0.05, -0.3, 0.2],
      [side * 1.0, 0.35, -0.45, 0.17],
      [side * 1.15, 1.1, -0.4, 0.13],
      [side * 0.85, 1.6, -0.3, 0.08],
      [side * 1.1, 1.8, -0.3, 0.03],
    ])
  }
  return [parts, [-1.55, -2.05, -0.9, 1.55, 2.0, 0.95]]
}

/** 문양마다의 모형, 바탕색, 빛, 놓는 자리 */
export const BEASTS = {
  damage: {
    sculpt: sculptDragon,
    background: ['#7fb04a', '#123a24', '#071812'],
    key: '#fff0b8',
    fill: '#2c5a50',
    rim: '#ffb23c',
    rotation: [0.05, 0.12, 0],
    y: -0.55,
    x: 0.22,
    scale: 1.3,
    glow: [[60, 420, 130, '#ff7a1c', 0.7]],
  },
  resource: {
    sculpt: sculptTiger,
    background: ['#ffd98a', '#a8671c', '#33200e'],
    key: '#fff0cc',
    fill: '#6a5060',
    rim: '#fff3a8',
    rotation: [0.05, -0.32, 0.03],
    y: -0.2,
    scale: 1.62,
  },
  heal: {
    sculpt: sculptPhoenix,
    background: ['#ffb27a', '#8a2030', '#2c0a18'],
    key: '#fff0c0',
    fill: '#8a4058',
    rim: '#ffe25a',
    rotation: [0, 0.18, 0],
    y: -0.1,
    scale: 1.02,
    glow: [[250, 315, 330, '#c8501c', 0.45]],
  },
  disrupt: {
    sculpt: sculptKraken,
    background: ['#86c4dc', '#1f4a8a', '#0a1838'],
    key: '#e8f6ff',
    fill: '#34508c',
    rim: '#8ff0e0',
    rotation: [0.05, -0.15, 0],
    y: -0.25,
    scale: 1.12,
  },
}

/** 관중 한 명. 몇몇은 팔을 들고 있다 */
function drawSpectator(context, x, y, color) {
  context.fillStyle = color
  fillCircle(context, x, y - 34, 13 + nextRandom() * 4)
  context.beginPath()
  context.roundRect(x - 20, y - 24, 40, 70, 14)
  context.fill()
  if (nextRandom() < 0.22) {
    context.lineWidth = 7
    context.strokeStyle = context.fillStyle
    context.beginPath()
    context.moveTo(x + 12, y - 12)
    context.lineTo(x + 20, y - 74)
    context.stroke()
  }
}

/** 선반에 꽂힌 책 두 권 */
function drawBooks(context, x, y, height, color) {
  context.fillStyle = color
  context.fillRect(x - 20, y - height - 14, 16, height + 14)
  context.fillRect(x - 2, y - height, 18, height)
}

/** 마개를 막은 물약 한 병 */
function drawPotion(context, x, y, width, height, color) {
  drawGlow(context, x, y - height / 2, 70, color, 0.4)
  context.fillStyle = color
  fillEllipse(context, x, y - height * 0.36, width, height * 0.38)
  context.fillRect(x - 5, y - height, 10, height * 0.4)
  context.fillStyle = '#c9a36a'
  context.fillRect(x - 7, y - height - 8, 14, 11)
  context.fillStyle = '#ffffffaa'
  context.fillRect(x - width * 0.5, y - height * 0.5, 4, height * 0.22)
}

/** 조금 기운 묘비 하나. 십자가거나 둥근 비석이다 */
function drawGrave(context, x, y, height, color, isCross) {
  context.save()
  context.translate(x, y)
  context.rotate((nextRandom() - 0.5) * 0.24)
  context.fillStyle = color
  context.beginPath()
  if (isCross) {
    context.rect(-9, -height, 18, height)
    context.rect(-34, -height * 0.76, 68, 18)
  } else {
    context.roundRect(-34, -height, 68, height + 20, [34, 34, 0, 0])
  }
  context.fill()
  context.strokeStyle = '#16222c'
  context.lineWidth = 5
  context.stroke()
  context.restore()
}

/** 원점에 그리는 그림을 (x, y)에 기울여 놓는다 */
function drawPlaced(context, x, y, angle, drawShape) {
  context.save()
  context.translate(x, y)
  context.rotate(angle)
  drawShape(context)
  context.restore()
}

/** 거꾸로 꽂힌 칼 */
function drawSword(context) {
  context.fillStyle = '#c8d4dc'
  fillPolygon(context, [
    [-11, 0],
    [-9, -190],
    [0, -214],
    [9, -190],
    [11, 0],
  ])
  context.fillStyle = '#c08428'
  context.fillRect(-38, -8, 76, 14)
  context.fillStyle = '#5a3820'
  context.fillRect(-7, 4, 14, 56)
}

/** 왕관 */
function drawCrown(context) {
  context.fillStyle = '#e0aa3c'
  fillPolygon(context, [
    [-40, 0],
    [-46, -56],
    [-20, -28],
    [0, -66],
    [20, -28],
    [46, -56],
    [40, 0],
  ])
}

/** 투구 */
function drawHelmet(context) {
  context.fillStyle = '#8a96a4'
  context.beginPath()
  context.arc(0, 0, 44, PI, 0)
  context.rect(-44, 0, 88, 18)
  context.fill()
}

/** 상대마다의 배경. props는 뒤쪽, front는 앞쪽의 물건 */
export const WALLS = {
  coward: {
    wall: ['#122a2c', '#1d4040', '#0b1a1b'],
    stone: '#2f5a55',
    edge: '#6f8f74',
    depth: ['#1a3a3a', '#3a6458', '#8a8a4a'],
    glow: '#f2a83c',
    props(context, floor) {
      for (const [x, y] of [
        [770, 420],
        [1290, 350],
        [905, 250],
        [1165, 520],
      ]) {
        drawChain(context, x, 0, y - 60)
        drawGlow(context, x, y, 210, '#ffa632', 0.8)
        context.fillStyle = '#2a1a10'
        fillPolygon(context, [
          [x - 30, y - 42],
          [x, y - 68],
          [x + 30, y - 42],
        ])
        context.fillRect(x - 32, y + 36, 64, 12)
        context.fillStyle = '#ffd268'
        context.beginPath()
        context.roundRect(x - 24, y - 40, 48, 76, 14)
        context.fill()
        context.fillStyle = '#fff6cf'
        fillEllipse(context, x, y + 4, 10, 22)
        context.strokeStyle = '#2a1a10'
        context.lineWidth = 5
        context.beginPath()
        context.moveTo(x, y - 40)
        context.lineTo(x, y + 36)
        context.stroke()
      }
      // 훔친 물건 더미
      const colors = ['#5a3420', '#7b4a28', '#3f2a1c', '#8a5a2c']
      for (let index = 0; index < 22; index++) {
        const x = 640 + nextRandom() * 780
        const size = 70 + nextRandom() * 70
        const y = floor - nextRandom() * 90 - (Math.abs(x - WIDTH / 2) / 3.2 - 40) * nextRandom()
        context.fillStyle = colors[index % 4]
        context.beginPath()
        context.roundRect(x - size / 2, y - size, size, size, index % 3 ? 6 : 30)
        context.fill()
        context.strokeStyle = '#1c110a'
        context.lineWidth = 5
        context.stroke()
        context.fillStyle = '#d09a3a'
        if (index % 3 === 0) context.fillRect(x - size / 2, y - size * 0.6, size, 8)
      }
    },
  },
  charger: {
    wall: ['#2a1518', '#47201f', '#150a0c'],
    stone: '#6b3a34',
    edge: '#b06a48',
    depth: ['#4a2020', '#8a3a24', '#d8742c'],
    glow: '#ff7a2c',
    props(context, floor) {
      for (let row = 0; row < 4; row++)
        for (let index = 0; index < 46; index++) {
          const x = 560 + index * 21 + nextRandom() * 14
          const y = floor - 40 - row * 62 - nextRandom() * 16
          drawSpectator(context, x, y, ['#1c0b0c', '#2d1212', '#451b17', '#6a2a1c'][row])
        }
      for (const x of [700, 1348]) {
        context.fillStyle = '#8f1d1a'
        fillPolygon(context, [
          [x - 84, 90],
          [x + 84, 90],
          [x + 78, 610],
          [x, 540],
          [x - 78, 610],
        ])
        context.fillStyle = '#5a1012'
        fillPolygon(context, [
          [x + 30, 90],
          [x + 84, 90],
          [x + 78, 610],
          [x + 40, 576],
        ])
        context.fillStyle = '#e0b45a'
        fillCircle(context, x, 290, 40)
        context.fillStyle = '#8f1d1a'
        fillCircle(context, x, 270, 34) // 엄니 문장
        context.fillStyle = '#e0b45a'
        fillPolygon(context, [
          [x - 9, 250],
          [x + 9, 250],
          [x, 330],
        ])
      }
    },
    front(context, floor) {
      for (const x of [818, 1230]) {
        context.fillStyle = '#180c0a'
        context.fillRect(x - 9, floor - 210, 18, 210)
        fillPolygon(context, [
          [x - 62, floor - 262],
          [x + 62, floor - 262],
          [x + 32, floor - 200],
          [x - 32, floor - 200],
        ])
        drawFlame(context, x, floor - 256, 74, '#ff5a1c', '#ffb43c')
      }
    },
  },
  ruler: {
    wall: ['#17142e', '#2a2350', '#0c0a1a'],
    stone: '#443c74',
    edge: '#7a74b0',
    depth: ['#28224c', '#2c4a66', '#58a88a'],
    isPointed: true,
    glow: '#5ce0a0',
    props(context, floor) {
      // 왕좌 뒤 창
      for (const [x, width, height] of [
        [WIDTH / 2, 250, 800],
        [770, 130, 560],
        [1278, 130, 560],
      ]) {
        const gradient = context.createLinearGradient(0, floor - height, 0, floor)
        gradient.addColorStop(0, '#c8ffe0')
        gradient.addColorStop(0.5, '#58c898')
        gradient.addColorStop(1, '#1f5a5a')
        context.fillStyle = gradient
        context.beginPath()
        traceArch(context, x, floor - 60, width, height - 60, true)
        context.fill()
        context.strokeStyle = '#17142e'
        context.lineWidth = 13
        context.stroke()
        context.lineWidth = 8
        context.beginPath()
        context.moveTo(x, floor - height)
        context.lineTo(x, floor)
        for (let y = floor - height + 190; y < floor; y += 120) {
          context.moveTo(x - width / 2, y)
          context.lineTo(x + width / 2, y)
        }
        context.stroke()
      }
      drawGlow(context, WIDTH / 2, floor - 520, 460, '#7affc0', 0.5)
      for (const side of [-1, 1])
        for (let index = 0; index < 9; index++) {
          const x = WIDTH / 2 + side * (190 + index * 34 + nextRandom() * 14)
          const height = 40 + nextRandom() * 110
          const y = floor - 20 - index * 9
          context.fillStyle = '#d8d0b0'
          context.fillRect(x - 9, y - height, 18, height)
          drawFlame(context, x, y - height, 17, '#3fe08a', '#c8ffd8')
        }
      for (let index = 0; index < 40; index++) {
        const x = 640 + nextRandom() * 770
        const y = floor - 10 - nextRandom() * 36
        context.fillStyle = ['#8f9688', '#6d7470', '#aab09c'][index % 3]
        fillCircle(context, x, y, 19)
        context.fillStyle = '#12101e'
        context.beginPath()
        context.arc(x - 7, y, 5, 0, FULL_CIRCLE)
        context.arc(x + 7, y, 5, 0, FULL_CIRCLE)
        context.fill()
      }
    },
  },
  bluffer: {
    wall: ['#2a1238', '#4a1c4a', '#160a1e'],
    stone: '#6a3560',
    edge: '#d08a5a',
    depth: ['#3c1648', '#7a2448', '#e0a050'],
    glow: '#ffb060',
    props(context, floor) {
      // 무대 막과 전구
      for (const side of [-1, 1])
        for (let index = 0; index < 7; index++) {
          const x = WIDTH / 2 + side * (250 + index * 44)
          context.fillStyle = index % 2 ? '#a81e34' : '#d8b48a'
          context.beginPath()
          context.moveTo(x - 24, 0)
          context.lineTo(x + 24, 0)
          context.quadraticCurveTo(x + 24 + side * 26, floor * 0.6, x + 30 + side * 34, floor)
          context.lineTo(x - 30 + side * 34, floor)
          context.quadraticCurveTo(x - 24 + side * 26, floor * 0.6, x - 24, 0)
          context.fill()
        }
      for (let index = 0; index < 9; index++) {
        const x = 620 + index * 101
        context.fillStyle = index % 2 ? '#7a2f8a' : '#c02a3a'
        fillPolygon(context, [
          [x - 50, 40],
          [x + 50, 40],
          [x, 190],
        ])
        context.fillStyle = '#e8b84a'
        fillCircle(context, x, 194, 13)
      }
      for (let index = 0; index < 13; index++) {
        const x = 620 + index * 67
        const y = 290 + Math.sin((index / 12) * PI) * 90
        drawGlow(context, x, y, 80, '#ffd070', 0.8)
        context.fillStyle = '#fff2c0'
        fillCircle(context, x, y, 12)
      }
    },
    front(context, floor) {
      for (const [x, radius, color] of [
        [690, 62, '#c02a3a'],
        [1370, 74, '#7a2f8a'],
        [1270, 44, '#e0a83a'],
      ]) {
        context.fillStyle = color
        fillCircle(context, x, floor - radius, radius)
        context.fillStyle = '#f4e2b8'
        context.beginPath()
        context.moveTo(x, floor - radius)
        context.arc(x, floor - radius, radius, -0.5, 0.5)
        context.moveTo(x, floor - radius)
        context.arc(x, floor - radius, radius, 1.6, 2.6)
        context.fill()
      }
    },
  },
  honest: {
    wall: ['#1c2a40', '#34465e', '#0e1624'],
    stone: '#5a6c84',
    edge: '#b8c4c8',
    depth: ['#2a3c56', '#54708c', '#c8d8d0'],
    isPointed: true,
    glow: '#cfe8ff',
    props(context, floor) {
      // 둥근 색유리 창
      const y = 330
      const radius = 190
      drawGlow(context, WIDTH / 2, y, 420, '#a8d8ff', 0.8)
      context.fillStyle = '#16202e'
      fillCircle(context, WIDTH / 2, y, radius + 20)
      for (let index = 0; index < 12; index++)
        for (const [inner, outer, colors] of [
          [70, 125, ['#d8a640', '#c23a34']],
          [130, radius, ['#3f7ad0', '#7ec0e8', '#e8d48a']],
        ]) {
          context.fillStyle = colors[index % colors.length]
          context.beginPath()
          context.arc(WIDTH / 2, y, outer, index * 0.5236 + 0.04, (index + 1) * 0.5236 - 0.04)
          context.arc(WIDTH / 2, y, inner, (index + 1) * 0.5236 - 0.04, index * 0.5236 + 0.04, true)
          context.fill()
        }
      context.fillStyle = '#fff4d0'
      fillCircle(context, WIDTH / 2, y, 60)
      context.globalAlpha = 0.1
      context.fillStyle = '#e8f4ff'
      for (const offset of [-360, -120, 120, 360]) {
        fillPolygon(context, [
          [WIDTH / 2 - 60, y],
          [WIDTH / 2 + 60, y],
          [WIDTH / 2 + offset + 130, floor],
          [WIDTH / 2 + offset - 130, floor],
        ])
      }
      context.globalAlpha = 1
      for (const x of [690, 1358]) {
        context.fillStyle = '#e6dfcc'
        fillPolygon(context, [
          [x - 72, 250],
          [x + 72, 250],
          [x + 72, 700],
          [x, 770],
          [x - 72, 700],
        ])
        context.fillStyle = '#2c55a0'
        context.fillRect(x - 15, 290, 30, 380)
        context.fillRect(x - 56, 400, 112, 30)
        context.fillStyle = '#d8a640'
        context.fillRect(x - 84, 236, 168, 16)
      }
      for (const x of [830, 1218]) {
        context.fillStyle = '#8a6a34'
        context.fillRect(x - 6, floor - 210, 12, 210)
        drawFlame(context, x, floor - 214, 24, '#ffb040', '#ffe9a0')
      }
    },
  },
  rock: {
    isOpen: true,
    wall: ['#121a34', '#2c3c64', '#0a0e1c'],
    stone: '#46546e',
    edge: '#8fa2c0',
    depth: ['#1c2848', '#24345a', '#304470'],
    isPointed: true,
    glow: '#a8bcff',
    props(context, floor) {
      // 달과 지붕 너머의 첨탑
      drawGlow(context, 1230, 270, 480, '#b8ccff', 0.85)
      context.fillStyle = '#f2f0dc'
      fillCircle(context, 1230, 270, 128)
      context.fillStyle = '#d6d6cc'
      for (const [x, y, radius] of [
        [1190, 230, 26],
        [1262, 310, 34],
        [1250, 220, 14],
      ]) {
        fillCircle(context, x, y, radius)
      }
      for (let index = 0; index < 70; index++) {
        context.globalAlpha = 0.3 + nextRandom() * 0.7
        context.fillStyle = '#e8eeff'
        fillCircle(context, nextRandom() * WIDTH, nextRandom() * 520, 1.5 + nextRandom() * 2.5)
      }
      context.globalAlpha = 1
      for (const [x, width, height, color] of [
        [700, 120, 700, '#1a2442'],
        [860, 90, 520, '#22305a'],
        [1120, 70, 430, '#2a3a66'],
        [1400, 150, 610, '#1a2442'],
        [1000, 110, 360, '#22305a'],
      ]) {
        context.fillStyle = color
        context.fillRect(x - width / 2, floor - height, width, height)
        fillPolygon(context, [
          [x - width * 0.62, floor - height],
          [x, floor - height - width * 2.1],
          [x + width * 0.62, floor - height],
        ])
        context.fillStyle = '#ffce6a'
        for (let step = 0; step < 3; step++) context.fillRect(x - 8, floor - height + 50 + step * 120, 16, 36)
      }
      for (let index = 0; index < 9; index++) {
        context.globalAlpha = 0.2
        context.fillStyle = '#9ab0d8'
        fillEllipse(context, nextRandom() * WIDTH, floor - 60 - nextRandom() * 240, 260 + nextRandom() * 160, 26)
      }
      context.globalAlpha = 1
    },
    front(context, floor) {
      context.fillStyle = '#2c3850'
      context.fillRect(500, floor - 90, 1048, 90)
      for (let index = 0; index < 9; index++) {
        context.fillStyle = '#3c4a66'
        context.fillRect(520 + index * 118, floor - 158, 72, 80)
        context.fillStyle = '#5f7d3a'
        if (index % 2) {
          fillEllipse(context, 556 + index * 118, floor - 156, 44, 13)
        }
      }
    },
  },
  ambusher: {
    wall: ['#26101c', '#451828', '#12080e'],
    stone: '#5c2a38',
    edge: '#a8584a',
    depth: ['#34121f', '#5a1c2c', '#8a3038'],
    isPointed: true,
    glow: '#ff6a50',
    props(context, floor) {
      // 달빛 드는 긴 창과 촛대
      for (const x of [780, WIDTH / 2, 1268]) {
        const gradient = context.createLinearGradient(0, 240, 0, floor)
        gradient.addColorStop(0, '#dcd4ff')
        gradient.addColorStop(1, '#4a3a7a')
        context.fillStyle = gradient
        context.beginPath()
        traceArch(context, x, floor - 180, 128, 620, true)
        context.fill()
        context.strokeStyle = '#1a0a14'
        context.lineWidth = 11
        context.stroke()
        context.lineWidth = 6
        context.beginPath()
        context.moveTo(x, 240)
        context.lineTo(x, floor - 180)
        for (let y = 380; y < floor - 180; y += 105) {
          context.moveTo(x - 64, y)
          context.lineTo(x + 64, y)
        }
        context.stroke()
      }
      for (const x of [650, 902, 1146, 1398]) {
        context.fillStyle = '#8a1424'
        context.beginPath()
        context.moveTo(x - 58, 90)
        context.lineTo(x + 58, 90)
        context.quadraticCurveTo(x + 14, 520, x + 40, floor - 60)
        context.lineTo(x - 40, floor - 60)
        context.quadraticCurveTo(x - 14, 520, x - 58, 90)
        context.fill()
        context.fillStyle = '#5a0c18'
        context.fillRect(x - 5, 90, 12, floor - 150)
        context.fillStyle = '#d6a540'
        context.fillRect(x - 26, 555, 52, 14)
      }
      drawChain(context, WIDTH / 2, 0, 150)
      context.strokeStyle = '#d6a540'
      context.lineWidth = 12
      context.beginPath()
      context.ellipse(WIDTH / 2, 196, 210, 40, 0, 0, FULL_CIRCLE)
      context.stroke()
      for (let index = 0; index < 7; index++) {
        const x = WIDTH / 2 - 200 + index * 67
        const y = 196 + Math.sin((index / 6) * PI) * 36
        context.fillStyle = '#efe6e0'
        context.fillRect(x - 7, y - 44, 14, 44)
        drawFlame(context, x, y - 44, 20, '#ff7a3a', '#ffe0a0')
      }
    },
    front(context, floor) {
      for (const x of [740, 1310]) {
        context.fillStyle = '#c8903a'
        context.fillRect(x - 5, floor - 200, 10, 200)
        context.fillRect(x - 54, floor - 200, 108, 9)
        for (const offset of [-50, 0, 50]) {
          context.fillStyle = '#efe6e0'
          context.fillRect(x + offset - 7, floor - 246, 14, 46)
          drawFlame(context, x + offset, floor - 246, 18, '#ff7a3a', '#ffe0a0')
        }
      }
    },
  },
  fickle: {
    wall: ['#20301e', '#3c4a26', '#10180e'],
    stone: '#5c5a30',
    edge: '#a89a50',
    depth: ['#2a3a20', '#4a5a2a', '#8aa040'],
    glow: '#a8e85a',
    props(context, floor) {
      // 물약 선반
      const colors = ['#e8452c', '#49c8e8', '#e8c83a', '#a85ae0', '#5ae07a', '#e87ab0']
      for (const y of [330, 520, 700]) {
        context.fillStyle = '#4a2c18'
        context.fillRect(610, y, 830, 22)
        context.fillStyle = '#22120a'
        context.fillRect(610, y + 22, 830, 8)
        for (let index = 0; index < 15; index++) {
          const x = 645 + index * 55 + nextRandom() * 10
          const height = 46 + nextRandom() * 56
          const width = 15 + nextRandom() * 9
          const color = colors[(nextRandom() * 6) | 0]
          if (nextRandom() < 0.18) drawBooks(context, x, y, height, ['#8a5a30', '#6a2f3a', '#3a4a6a'][index % 3])
          else drawPotion(context, x, y, width, height, color)
        }
      }
      // 말린 풀
      for (let index = 0; index < 12; index++) {
        const x = 640 + index * 70
        context.strokeStyle = index % 2 ? '#7a8a34' : '#a8743a'
        context.lineWidth = 8
        for (let step = -2; step < 3; step++) {
          context.beginPath()
          context.moveTo(x, 60)
          context.quadraticCurveTo(x + step * 6, 110, x + step * 15, 190 + nextRandom() * 30)
          context.stroke()
        }
        context.fillStyle = '#5a3a1c'
        context.fillRect(x - 9, 66, 18, 16)
      }
    },
    front(context, floor) {
      const x = 1330
      drawGlow(context, x, floor - 200, 300, '#8aff5a', 0.9)
      context.fillStyle = '#17140f'
      fillEllipse(context, x, floor - 100, 142, 112)
      context.fillStyle = '#8aff5a'
      fillEllipse(context, x, floor - 190, 112, 26)
      context.fillStyle = '#e0ffc0'
      for (const [offset, rise, radius] of [
        [-50, 200, 17],
        [20, 222, 23],
        [66, 196, 13],
        [-10, 262, 11],
        [40, 290, 8],
      ]) {
        fillCircle(context, x + offset, floor - rise, radius)
      }
    },
  },
  avenger: {
    wall: ['#16222c', '#2c3e48', '#0a1016'],
    stone: '#4a5c64',
    edge: '#8aa0a0',
    depth: ['#1e2e3a', '#34505c', '#7aa0a4'],
    glow: '#9ad8e8',
    props(context, floor) {
      drawGlow(context, WIDTH / 2, 330, 420, '#c8ecf4', 0.7)
      context.fillStyle = '#e4f2ee'
      fillCircle(context, WIDTH / 2, 330, 92)
      // 마른 나무
      const growBranch = (x, y, angle, length, width) => {
        if (width < 2.5) return
        const endX = x + Math.cos(angle) * length
        const endY = y + Math.sin(angle) * length
        context.strokeStyle = '#0e161c'
        context.lineWidth = width
        context.lineCap = 'round'
        context.beginPath()
        context.moveTo(x, y)
        context.lineTo(endX, endY)
        context.stroke()
        growBranch(endX, endY, angle - 0.3 - nextRandom() * 0.35, length * 0.76, width * 0.66)
        growBranch(endX, endY, angle + 0.25 + nextRandom() * 0.4, length * 0.72, width * 0.62)
      }
      growBranch(720, floor, -1.45, 190, 40)
      growBranch(1350, floor, -1.75, 170, 34)
      // 묘비
      for (let row = 0; row < 3; row++)
        for (let index = 0; index < 9; index++) {
          const x = 620 + index * 104 + nextRandom() * 36 - row * 14
          const height = 90 + nextRandom() * 60 + row * 20
          const y = floor - 170 + row * 70
          drawGrave(context, x, y, height, ['#3c545e', '#4e666c', '#677c7c'][row], index % 3 === 1)
        }
      for (let index = 0; index < 14; index++) {
        context.globalAlpha = 0.17
        context.fillStyle = '#b8e0e4'
        fillEllipse(
          context,
          560 + nextRandom() * 940,
          floor - nextRandom() * 230,
          200 + nextRandom() * 140,
          22 + nextRandom() * 16,
        )
      }
      context.globalAlpha = 1
    },
    front(context, floor) {
      for (const x of [830, 1222]) {
        context.fillStyle = '#5a3820'
        context.save()
        context.translate(x, floor - 70)
        context.rotate(x < WIDTH / 2 ? -0.3 : 0.25)
        context.fillRect(-7, -170, 14, 240)
        context.fillStyle = '#8a9298'
        fillPolygon(context, [
          [-34, -240],
          [34, -240],
          [28, -170],
          [-28, -170],
        ])
        context.restore()
      }
    },
  },
  mimic: {
    wall: ['#0e2a34', '#1a4850', '#071820'],
    stone: '#2c5e62',
    edge: '#6ab0a0',
    depth: ['#143840', '#1f5a5e', '#4aa090'],
    glow: '#6affd8',
    props(context, floor) {
      // 종유석
      for (let index = 0; index < 26; index++) {
        const x = 540 + index * 39 + nextRandom() * 20
        const height = 90 + nextRandom() * 280 * (0.35 + Math.abs(index - 13) / 13)
        const width = 22 + nextRandom() * 24
        context.fillStyle = index % 2 ? '#12363e' : '#1f5258'
        fillPolygon(context, [
          [x - width, 0],
          [x + width, 0],
          [x, height],
        ])
      }
      // 삼켰다가 남긴 물건들의 산
      for (let index = 0; index < 520; index++) {
        const x = WIDTH / 2 + (nextRandom() + nextRandom() - 1) * 440
        const top = 210 - Math.abs(x - WIDTH / 2) * 0.32
        const y = floor - nextRandom() * Math.max(30, top)
        context.fillStyle = ['#e0aa3c', '#c08428', '#f4d070', '#9a6420'][index % 4]
        context.beginPath()
        context.ellipse(x, y, 17, 10, nextRandom() * 3, 0, FULL_CIRCLE)
        context.fill()
      }
      for (const [x, y, angle] of [
        [800, floor - 80, -0.35],
        [1190, floor - 150, 0.2],
        [1300, floor - 60, 0.5],
        [900, floor - 160, -0.1],
      ])
        drawPlaced(context, x, y, angle, drawSword)
      for (const [x, y, angle, drawTreasure] of [
        [730, floor - 66, -0.3, drawHelmet],
        [1120, floor - 190, 0.1, drawCrown],
        [960, floor - 200, -0.15, drawCrown],
        [1390, floor - 40, 0.3, drawHelmet],
      ])
        drawPlaced(context, x, y, angle, drawTreasure)
      for (const [x, y, radius] of [
        [660, 560, 60],
        [1400, 480, 46],
        [1330, 640, 34],
        [740, 420, 28],
      ]) {
        drawGlow(context, x, y, radius * 4, '#5affd8', 0.6)
        context.fillStyle = '#5ae0c0'
        fillCircle(context, x, y, radius)
        context.fillStyle = '#d8fff0'
        fillCircle(context, x - radius * 0.3, y - radius * 0.35, radius * 0.22)
      }
    },
  },
}

/** 금테를 두른 나무 식탁 */
export function drawTable() {
  const SIZE = 1400
  const canvas = createCanvas(SIZE, SIZE)
  const context = canvas.getContext('2d')
  const center = SIZE / 2
  context.fillStyle = '#2c1a12'
  context.fillRect(0, 0, SIZE, SIZE)
  for (let index = 0; index < 26; index++) {
    const y = (index * SIZE) / 26
    context.fillStyle = ['#4a2c1b', '#3f2517', '#54331f', '#46291a'][(index * 7) % 4]
    context.fillRect(0, y, SIZE, SIZE / 26 - 4)
    for (let step = 0; step < 9; step++) {
      context.strokeStyle = step % 2 ? '#2f1b10' : '#6b4229'
      context.globalAlpha = 0.45
      context.lineWidth = 2 + nextRandom() * 3
      const lineY = y + nextRandom() * 50
      const x = nextRandom() * SIZE
      context.beginPath()
      context.moveTo(x, lineY)
      context.bezierCurveTo(x + 120, lineY + 8, x + 240, lineY - 8, x + 420, lineY)
      context.stroke()
    }
    context.globalAlpha = 1
  }
  const drawRing = (radius, width, color) => {
    context.strokeStyle = color
    context.lineWidth = width
    context.beginPath()
    context.arc(center, center, radius, 0, FULL_CIRCLE)
    context.stroke()
  }
  drawRing(center - 14, 28, '#7a4f22')
  drawRing(center - 30, 6, '#e0ac54')
  drawRing(center - 96, 86, '#25150e')
  drawRing(center - 142, 7, '#c08a3c')
  for (let index = 0; index < 96; index++) {
    // 테두리 새김
    const angle = (index / 96) * PI * 2
    context.save()
    context.translate(center + Math.cos(angle) * (center - 86), center + Math.sin(angle) * (center - 86))
    context.rotate(angle + PI / 2)
    context.strokeStyle = '#d39c46'
    context.lineWidth = 5
    context.beginPath()
    if (index % 4 === 0) {
      context.moveTo(0, -30)
      context.lineTo(18, 0)
      context.lineTo(0, 30)
      context.lineTo(-18, 0)
      context.closePath()
    } else if (index % 4 === 2) {
      context.moveTo(-12, -22)
      context.lineTo(12, 22)
      context.moveTo(12, -22)
      context.lineTo(-12, 22)
    } else {
      context.moveTo(0, -24)
      context.lineTo(0, 24)
    }
    context.stroke()
    context.restore()
  }
  drawGlow(context, center, 260, 620, '#a8703a', 0.5)
  return canvas
}

/** 붉은 바탕에 금빛 눈이 그려진 카드 뒷면 */
export function drawCardBack() {
  const width = 500
  const height = 700
  const canvas = createCanvas(width, height)
  const context = canvas.getContext('2d')
  const gradient = context.createRadialGradient(width / 2, height / 2, 30, width / 2, height / 2, 420)
  gradient.addColorStop(0, '#8f2a26')
  gradient.addColorStop(1, '#3a0d14')
  context.fillStyle = gradient
  context.fillRect(0, 0, width, height)
  const gold = '#dba64a'
  context.strokeStyle = '#5a1518'
  context.lineWidth = 5
  for (let index = -14; index < 20; index++) {
    context.beginPath()
    context.moveTo(index * 50, 0)
    context.lineTo(index * 50 + 700, height)
    context.moveTo(index * 50, height)
    context.lineTo(index * 50 + 700, 0)
    context.stroke()
  }
  context.strokeStyle = '#1d0a0c'
  context.lineWidth = 44
  context.strokeRect(0, 0, width, height)
  context.strokeStyle = gold
  context.lineWidth = 12
  context.strokeRect(34, 34, width - 68, height - 68)
  context.lineWidth = 4
  context.strokeRect(54, 54, width - 108, height - 108)
  context.fillStyle = '#2a0b10'
  context.strokeStyle = gold
  context.lineWidth = 10
  context.beginPath()
  context.moveTo(width / 2, 150)
  context.lineTo(width - 100, height / 2)
  context.lineTo(width / 2, height - 150)
  context.lineTo(100, height / 2)
  context.closePath()
  context.fill()
  context.stroke()
  context.fillStyle = gold
  context.beginPath()
  context.moveTo(135, height / 2)
  context.quadraticCurveTo(width / 2, height / 2 - 130, width - 135, height / 2)
  context.quadraticCurveTo(width / 2, height / 2 + 130, 135, height / 2)
  context.fill()
  context.fillStyle = '#2a0b10'
  fillCircle(context, width / 2, height / 2, 52)
  context.fillStyle = '#ff9a3c'
  context.beginPath()
  context.moveTo(width / 2 - 24, height / 2 + 30)
  context.bezierCurveTo(width / 2 - 46, height / 2 - 8, width / 2 - 4, height / 2 - 16, width / 2 + 4, height / 2 - 46)
  context.bezierCurveTo(
    width / 2 + 14,
    height / 2 - 14,
    width / 2 + 44,
    height / 2 - 6,
    width / 2 + 24,
    height / 2 + 30,
  )
  context.fill()
  for (const [x, y] of [
    [width / 2, 110],
    [width / 2, height - 110],
  ]) {
    context.fillStyle = gold
    fillCircle(context, x, y, 14)
  }
  return canvas
}
