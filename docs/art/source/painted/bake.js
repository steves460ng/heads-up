/** 카드 문양, 배경, 식탁, 카드 뒷면, 인물의 초상을 굽는다. bake.html이 불러오고, 결과는 bake.mjs가 파일로 저장한다. */
import * as THREE from 'three'
import { createInkMaterial, createPaintMaterial } from '/src/stage/materials.ts'
import { buildMesh } from '/src/stage/mesh.ts'
import { Stage } from '/src/stage/stage.ts'
import {
  createCanvas,
  drawGlow,
  drawStones,
  HEIGHT,
  nextRandom,
  paintWithBrush,
  PI,
  saveImage,
  traceArch,
  WIDTH,
} from './kit.js'

/** 문양을 그리는 크기와 저장하는 크기 */
const SUIT_WIDTH = 500
const SUIT_HEIGHT = 700
const SUIT_SAVED_SIZE = [360, 504]
const SUIT_INK_WIDTH = 0.0065
const SUIT_CELL = 0.026
/** 배경에서 바닥이 시작하는 높이 */
const FLOOR = 1010
/** 초상을 찍는 무대와 저장하는 크기 */
const PORTRAIT_STAGE_SIZE = 900
const PORTRAIT_SIZE = 320
const BACKDROP_LOAD_WAIT = 600

// ?theme=sf. 고르지 않으면 판타지
const query = new URLSearchParams(location.search)
const theme = query.get('theme') ?? 'fantasy'
query.delete('theme')
const art = await import(`./${theme}.js`)
const { painted } = await import(`/src/themes/${theme}/painted/index.ts`)

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })

/** 그림을 다른 크기로 옮겨 그린다 */
function resizeCanvas(source, width, height) {
  const canvas = createCanvas(width, height)
  canvas.getContext('2d').drawImage(source, 0, 0, width, height)
  return canvas
}

/** 빛의 색으로 문양의 재질 값을 만든다. 불꽃과 맞은 표시는 쓰지 않는다 */
function createSuitUniforms({ key, fill, rim }) {
  return {
    key: { value: new THREE.Color(key) },
    fill: { value: new THREE.Color(fill) },
    rim: { value: new THREE.Color(rim) },
    fire: { value: new THREE.Color('#000') },
    heat: { value: 0 },
    hit: { value: 0 },
    fade: { value: 0 },
    time: { value: 0 },
  }
}

/** 문양의 덩어리를 붓 재질과 먹선을 입힌 모형으로 만든다 */
function createSuitModel(beast) {
  const [parts, bounds] = beast.sculpt()
  const mesh = buildMesh(parts, bounds, SUIT_CELL)
  const geometry = new THREE.BufferGeometry()
  const attributes = [
    ['position', 3],
    ['normal', 3],
    ['color', 3],
    ['glowShade', 2],
  ]
  for (const [name, size] of attributes) geometry.setAttribute(name, new THREE.BufferAttribute(mesh[name], size))
  geometry.setIndex(new THREE.BufferAttribute(mesh.index, 1))

  const model = new THREE.Group()
  model.add(
    new THREE.Mesh(geometry, createPaintMaterial(createSuitUniforms(beast))),
    new THREE.Mesh(geometry, createInkMaterial(SUIT_INK_WIDTH)),
  )
  model.rotation.set(...beast.rotation)
  model.scale.setScalar(beast.scale)
  model.position.set(beast.x ?? 0, beast.y, 0)
  return model
}

/** 문양의 모형을 찍는다. 결과는 renderer의 캔버스에 남는다 */
function renderSuitModel(beast) {
  renderer.setSize(SUIT_WIDTH, SUIT_HEIGHT, false)
  renderer.setClearColor(0, 0)
  const camera = new THREE.PerspectiveCamera(28, SUIT_WIDTH / SUIT_HEIGHT, 0.1, 40)
  camera.position.set(0, 0, 9)
  const scene = new THREE.Scene()
  scene.add(createSuitModel(beast))
  renderer.render(scene, camera)
}

/** 문양 뒤의 바탕: 둥근 빛과 소용돌이치는 빛줄기 */
function drawSuitBackground(context, colors) {
  const centerX = SUIT_WIDTH * 0.42
  const centerY = SUIT_HEIGHT * 0.36
  const gradient = context.createRadialGradient(
    centerX,
    centerY,
    20,
    SUIT_WIDTH * 0.5,
    SUIT_HEIGHT * 0.5,
    SUIT_HEIGHT * 0.68,
  )
  colors.forEach((color, index) => gradient.addColorStop([0, 0.5, 1][index], color))
  context.fillStyle = gradient
  context.fillRect(0, 0, SUIT_WIDTH, SUIT_HEIGHT)

  context.globalAlpha = 0.16
  for (let index = 0; index < 26; index++) {
    const angle = nextRandom() * PI * 2
    const radius = 120 + nextRandom() * 330
    context.strokeStyle = index % 2 ? colors[0] : colors[2]
    context.lineWidth = 10 + nextRandom() * 34
    context.beginPath()
    context.arc(centerX, centerY, radius, angle, angle + 0.5 + nextRandom())
    context.stroke()
  }
  context.globalAlpha = 1
}

/** 카드의 숫자와 문양이 읽히도록 위아래를 어둡게 한다 */
function darkenSuitEnds(context) {
  const gradient = context.createLinearGradient(0, 0, 0, SUIT_HEIGHT)
  gradient.addColorStop(0, 'rgba(8,5,6,.62)')
  gradient.addColorStop(0.3, 'rgba(8,5,6,0)')
  gradient.addColorStop(0.75, 'rgba(8,5,6,0)')
  gradient.addColorStop(1, 'rgba(8,5,6,.5)')
  context.fillStyle = gradient
  context.fillRect(0, 0, SUIT_WIDTH, SUIT_HEIGHT)
}

/** 문양 하나를 구워 저장한다 */
function bakeSuit(suit) {
  const beast = art.BEASTS[suit]
  renderSuitModel(beast)
  const sketch = createCanvas(SUIT_WIDTH, SUIT_HEIGHT)
  const context = sketch.getContext('2d')
  drawSuitBackground(context, beast.background)
  context.drawImage(renderer.domElement, 0, 0)
  for (const light of beast.glow ?? []) drawGlow(context, ...light)

  const painting = paintWithBrush(sketch, [24, 12, 6, 3.4], 0.42)
  darkenSuitEnds(painting.getContext('2d'))
  saveImage(resizeCanvas(painting, ...SUIT_SAVED_SIZE), `suit-${suit}.webp`)
}

/** 배경의 벽: 위에서 아래로 바뀌는 색과, 장소마다의 틀이나 돌 */
function drawWallBase(context, wall) {
  const gradient = context.createLinearGradient(0, 0, 0, HEIGHT)
  gradient.addColorStop(0, wall.wall[0])
  gradient.addColorStop(0.6, wall.wall[1])
  gradient.addColorStop(1, wall.wall[2])
  context.fillStyle = gradient
  context.fillRect(0, 0, WIDTH, HEIGHT)

  if (wall.frame) wall.frame(context, FLOOR, wall)
  else drawStones(context, [wall.wall[0], wall.stone, wall.wall[2]], 1500, 0, FLOOR)
}

/** 뒤로 겹친 아치 세 겹. 멀수록 밝다 */
function drawArches(context, wall) {
  wall.depth.forEach((color, index) => {
    const width = [760, 560, 380][index]
    const height = [900, 720, 560][index]
    const gap = [900, 830, 760][index]
    context.fillStyle = color
    context.beginPath()
    for (const side of [-1, 0, 1]) {
      traceArch(context, WIDTH / 2 + side * gap, FLOOR, width, height, wall.isPointed)
    }
    context.fill()
    context.strokeStyle = wall.edge
    context.globalAlpha = 0.5 - index * 0.12
    context.lineWidth = 14 - index * 4
    context.stroke()
    context.globalAlpha = 1
  })
}

/** 앞에 선 기둥. 가운데의 빛을 받는 안쪽 모서리가 밝다 */
function drawFrontPillar(context, wall, x) {
  const isLeft = x < WIDTH / 2
  const gradient = context.createLinearGradient(x - 62, 0, x + 62, 0)
  gradient.addColorStop(0, wall.wall[2])
  gradient.addColorStop(isLeft ? 0.8 : 0.2, wall.stone)
  gradient.addColorStop(isLeft ? 1 : 0, wall.edge)
  context.fillStyle = gradient
  context.fillRect(x - 58, 0, 116, FLOOR)

  context.fillStyle = wall.wall[2]
  context.globalAlpha = 0.55
  for (let y = 40; y < FLOOR; y += 120) context.fillRect(x - 58, y, 116, 7)
  context.globalAlpha = 1

  context.fillStyle = wall.stone
  context.beginPath()
  context.roundRect(x - 82, FLOOR - 90, 164, 90, 8)
  context.roundRect(x - 80, 250, 160, 46, 8)
  context.fill()
}

/** 인물이 돋보이도록 가장자리를 어둡게 한다 */
function darkenWallEdges(context) {
  const centerY = HEIGHT * 0.62
  const gradient = context.createRadialGradient(WIDTH / 2, centerY, 300, WIDTH / 2, centerY, 1150)
  gradient.addColorStop(0, 'transparent')
  gradient.addColorStop(1, 'rgba(5,6,9,.92)')
  context.fillStyle = gradient
  context.fillRect(0, 0, WIDTH, HEIGHT)
}

/** 상대 한 명의 배경을 구워 저장한다 */
function bakeWall(who) {
  const wall = art.WALLS[who]
  const sketch = createCanvas(WIDTH, HEIGHT)
  const context = sketch.getContext('2d')
  drawWallBase(context, wall)
  if (!wall.isOpen && !wall.frame) drawArches(context, wall)
  drawGlow(context, WIDTH / 2, FLOOR - 260, 560, wall.glow, 0.85)
  wall.props(context, FLOOR)
  if (!wall.frame) {
    drawFrontPillar(context, wall, 560)
    drawFrontPillar(context, wall, 1488)
  }
  wall.front?.(context, FLOOR)
  darkenWallEdges(context)
  saveImage(paintWithBrush(sketch, [44, 24, 12, 6], 0.18), `bg-${who}.webp`, 0.8)
}

/** 식탁과 카드 뒷면을 구워 저장한다 */
function bakeTable() {
  const table = paintWithBrush(art.drawTable(), [26, 12, 6], 0.35)
  saveImage(resizeCanvas(table, 1024, 1024), 'table.webp', 0.82)
  const cardBack = paintWithBrush(art.drawCardBack(), [9, 5], 0.5)
  saveImage(resizeCanvas(cardBack, 300, 420), 'back.webp')
}

/** 초상을 굽는다. 3D 인물을 배경 앞에 세워 찍으며, 3D를 쓰지 않는 곳에 쓴다 */
async function bakePortraits(opponents) {
  const size = PORTRAIT_STAGE_SIZE
  const canvas = createCanvas(size, size)
  canvas.style.cssText = `width:${size}px;height:${size}px;position:fixed;left:0;top:0`
  document.body.append(canvas)
  const { kit, close } = await painted.openStage()
  const stage = new Stage(canvas, kit)
  stage.setAwake(false)
  stage.setShot({ top: 0, bottom: 837 })

  for (const who of opponents) {
    await stage.castPuppet(who)
    // 배경 그림을 읽는 동안 기다린다.
    await new Promise((resolve) => setTimeout(resolve, BACKDROP_LOAD_WAIT))
    stage.advanceTime(1.4)
    const portrait = createCanvas(PORTRAIT_SIZE, PORTRAIT_SIZE)
    // 얼굴 둘레만 잘라 낸다.
    portrait.getContext('2d').drawImage(canvas, 200, 110, 500, 500, 0, 0, PORTRAIT_SIZE, PORTRAIT_SIZE)
    saveImage(portrait, `face-${who}.webp`, 0.84)
  }
  stage.dispose()
  close()
}

/** 주소에서 고른 것만 돌려준다. ?suits, ?walls=rock,mimic, ?table, ?faces=rock. 아무것도 고르지 않으면 모두 */
function pickIds(kind, all) {
  if (!query.size) return all
  if (!query.has(kind)) return []
  const picked = query.get(kind).split(',').filter(Boolean)
  return picked.length ? picked : all
}

for (const suit of pickIds('suits', Object.keys(art.BEASTS))) bakeSuit(suit)
for (const who of pickIds('walls', Object.keys(art.WALLS))) bakeWall(who)
if (pickIds('table', ['table']).length) bakeTable()
await bakePortraits(pickIds('faces', Object.keys(art.WALLS)))
window.isDone = true
