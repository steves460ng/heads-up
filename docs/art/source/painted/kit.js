/** 그림 굽기에 함께 쓰는 붓과 도장. 난수를 쓰는 순서가 곧 그림이므로, 순서를 바꾸면 모든 그림이 달라진다. */
export { box, capsule, ellipsoid, torus, tube } from '/src/stage/sculpt.ts'

/** 배경 그림의 크기 */
export const WIDTH = 2048
export const HEIGHT = 1152
export const PI = Math.PI
/** 한 바퀴(2π)를 조금 넘겨 이음매가 보이지 않게 한다 */
export const FULL_CIRCLE = 7
/** 앞의 덩어리에서 파내는 조각 */
export const CARVE = { operation: 'subtract' }

let seed = 7
/** 늘 같은 순서로 나오는 0~1의 난수. 다시 구워도 같은 그림이 나오게 한다 */
export const nextRandom = () => {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}

/** 빈 그림판 */
export const createCanvas = (width, height) => {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas
}

/** 구운 그림을 bake.mjs가 가져갈 곳에 둔다 */
export const saveImage = (canvas, name, quality = 0.86) => {
  window.bakedImages ??= {}
  window.bakedImages[name] = canvas.toDataURL('image/webp', quality)
}

/** 밑그림의 한 점 둘레에서 밝기가 바뀌는 방향과 세기를 재는 함수를 만든다 */
function createSlopeReader(pixels, width, height) {
  const readBrightness = (x, y) => {
    const column = Math.max(0, Math.min(width - 1, x | 0))
    const row = Math.max(0, Math.min(height - 1, y | 0))
    const offset = (row * width + column) * 4
    return pixels[offset] * 0.3 + pixels[offset + 1] * 0.59 + pixels[offset + 2] * 0.11
  }
  return (x, y, reach) => ({
    slopeX: readBrightness(x + reach, y) - readBrightness(x - reach, y),
    slopeY: readBrightness(x, y + reach) - readBrightness(x, y - reach),
  })
}

/** 한 번의 붓질. 밝기가 바뀌는 곳에서는 경계를 따라, 밋밋한 곳에서는 완만한 물결을 따라 긋는다 */
function paintStroke(context, { x, y, size, angle, color }) {
  const shade = (nextRandom() - 0.5) * 20
  const [red, green, blue] = color
  context.strokeStyle = `rgba(${red + shade},${green + shade},${blue + shade * 0.8},${0.62 + nextRandom() * 0.3})`
  context.lineWidth = size * (0.4 + nextRandom() * 0.35)
  const length = size * (0.7 + nextRandom() * 0.9)
  const reachX = Math.cos(angle) * length
  const reachY = Math.sin(angle) * length
  context.beginPath()
  context.moveTo(x - reachX, y - reachY)
  context.quadraticCurveTo(
    x + (nextRandom() - 0.5) * size * 0.5,
    y + (nextRandom() - 0.5) * size * 0.5,
    x + reachX,
    y + reachY,
  )
  context.stroke()
}

/** 이 크기의 붓을 이 세기의 경계에 댈지. 작은 붓은 경계에만, 큰 붓은 경계를 피해 쓴다 */
function canPaint(size, slope) {
  if (size < 10 && slope < 7 && nextRandom() < 0.8) return false
  return !(size > 10 && slope > 46)
}

/** 붓 하나로 그림 전체를 덮는다 */
function paintLayer(context, pixels, size) {
  const { width, height } = context.canvas
  const readSlope = createSlopeReader(pixels, width, height)
  const strokeCount = ((width * height) / (size * size)) * (size < 6 ? 1.1 : 1.7)
  for (let index = 0; index < strokeCount; index++) {
    const x = nextRandom() * width
    const y = nextRandom() * height
    const { slopeX, slopeY } = readSlope(x, y, Math.max(2, size * 0.6))
    const slope = Math.hypot(slopeX, slopeY)
    if (!canPaint(size, slope)) continue

    const flow = 0.7 + Math.sin(x * 0.006 + y * 0.004) * 0.9
    const angle = slope > 5 ? Math.atan2(slopeY, slopeX) + PI / 2 : flow
    const offset = ((y | 0) * width + (x | 0)) * 4
    paintStroke(context, { x, y, size, angle, color: pixels.subarray(offset, offset + 3) })
  }
}

/** 밑그림을 큰 붓에서 작은 붓 순서로 다시 칠한다. keep은 밑그림을 다시 비쳐 보이는 정도 */
export function paintWithBrush(source, brushSizes, keep) {
  const { width, height } = source
  const pixels = source.getContext('2d').getImageData(0, 0, width, height).data
  const canvas = createCanvas(width, height)
  const context = canvas.getContext('2d')
  context.drawImage(source, 0, 0)
  context.lineCap = 'round'
  for (const size of brushSizes) paintLayer(context, pixels, size)

  context.globalAlpha = keep
  context.drawImage(source, 0, 0)
  context.globalAlpha = 1
  return canvas
}

/** 채운 동그라미 */
export const fillCircle = (context, x, y, radius) => {
  context.beginPath()
  context.arc(x, y, radius, 0, FULL_CIRCLE)
  context.fill()
}

/** 채운 타원 */
export const fillEllipse = (context, x, y, radiusX, radiusY) => {
  context.beginPath()
  context.ellipse(x, y, radiusX, radiusY, 0, 0, FULL_CIRCLE)
  context.fill()
}

/** 점을 곧은 선으로 이어 채운 도형 */
export const fillPolygon = (context, [start, ...rest]) => {
  context.beginPath()
  context.moveTo(...start)
  for (const point of rest) context.lineTo(...point)
  context.fill()
}

/** 둥글게 번지는 빛 */
export const drawGlow = (context, x, y, radius, color, alpha = 1) => {
  const gradient = context.createRadialGradient(x, y, 0, x, y, radius)
  gradient.addColorStop(0, color)
  gradient.addColorStop(1, 'transparent')
  context.save()
  context.globalAlpha = alpha
  context.globalCompositeOperation = 'screen'
  context.fillStyle = gradient
  context.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  context.restore()
}

/** 바닥 가운데가 (x, y)인 아치의 선. 칠하기는 부르는 쪽에서 한다 */
export const traceArch = (context, x, y, width, height, isPointed) => {
  const left = x - width / 2
  const right = x + width / 2
  const shoulder = y - height * 0.55
  context.moveTo(left, y)
  context.lineTo(left, shoulder)
  if (isPointed) {
    context.quadraticCurveTo(left, y - height * 0.85, x, y - height)
    context.quadraticCurveTo(right, y - height * 0.85, right, shoulder)
  } else {
    context.bezierCurveTo(left, y - height * 1.14, right, y - height * 1.14, right, shoulder)
  }
  context.lineTo(right, y)
}

/** 벽에 흩어진 돌 */
export const drawStones = (context, colors, count, top, bottom) => {
  const ROW_HEIGHT = 34
  for (let index = 0; index < count; index++) {
    const y = top + Math.floor(nextRandom() * ((bottom - top) / ROW_HEIGHT)) * ROW_HEIGHT
    const x = nextRandom() * WIDTH
    const width = 46 + nextRandom() * 50
    context.globalAlpha = 0.1 + nextRandom() * 0.22
    context.fillStyle = colors[index % colors.length]
    context.beginPath()
    context.roundRect(x, y, width, 30, 6)
    context.fill()
  }
  context.globalAlpha = 1
}

/** 바깥, 안, 심지의 세 겹으로 된 불꽃 */
export function drawFlame(context, x, y, size, outerColor, innerColor) {
  drawGlow(context, x, y - size * 0.4, size * 5.5, outerColor, 0.75)
  const layers = [
    [1, outerColor],
    [0.6, innerColor],
    [0.3, '#fffbe0'],
  ]
  for (const [scale, color] of layers) {
    context.fillStyle = color
    context.beginPath()
    context.moveTo(x - size * 0.42 * scale, y)
    context.bezierCurveTo(
      x - size * 0.75 * scale,
      y - size * 0.6 * scale,
      x - size * 0.05,
      y - size * 0.8 * scale,
      x + size * 0.06,
      y - size * 1.5 * scale,
    )
    context.bezierCurveTo(
      x + size * 0.2 * scale,
      y - size * 0.8 * scale,
      x + size * 0.8 * scale,
      y - size * 0.6 * scale,
      x + size * 0.42 * scale,
      y,
    )
    context.fill()
  }
}

/** 위에서 늘어뜨린 사슬. 앞을 보는 고리와 옆을 보는 고리가 번갈아 나온다 */
export const drawChain = (context, x, top, bottom) => {
  const LINK_HEIGHT = 22
  context.strokeStyle = '#1a1512'
  context.lineWidth = 6
  for (let y = top; y < bottom; y += LINK_HEIGHT) {
    const isFacingFront = (y / LINK_HEIGHT) % 2 < 1
    context.beginPath()
    context.ellipse(x, y + 11, isFacingFront ? 7 : 3, 13, 0, 0, FULL_CIRCLE)
    context.stroke()
  }
}
